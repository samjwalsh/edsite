"""Emails the website's enquiry form to the business, over SMTP or Microsoft Graph. Standard library only."""

import glob
import http.client
import json
import os
import re
import secrets
import smtplib
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlencode, urlsplit, urlunsplit

HOST = os.environ.get("SMTP_HOST", "smtp0101.titan.email")
# 587 with STARTTLS: Hetzner blocks outgoing 25 and 465.
PORT = int(os.environ.get("SMTP_PORT", "587"))
STARTTLS = os.environ.get("SMTP_STARTTLS", "1") == "1"
USER = os.environ.get("SMTP_USER", "")
PASSWORD = os.environ.get("SMTP_PASSWORD", "")
# Microsoft Graph: used instead of SMTP when any GRAPH_ setting is present (README, "Sending through Microsoft 365").
# An app registration with the Mail.Send application permission, limited to the one mailbox it sends as.
GRAPH_TENANT_ID = os.environ.get("GRAPH_TENANT_ID", "")
GRAPH_CLIENT_ID = os.environ.get("GRAPH_CLIENT_ID", "")
GRAPH_CLIENT_SECRET = os.environ.get("GRAPH_CLIENT_SECRET", "")
GRAPH_SENDER = os.environ.get("GRAPH_SENDER", "")
GRAPH = any((GRAPH_TENANT_ID, GRAPH_CLIENT_ID, GRAPH_CLIENT_SECRET, GRAPH_SENDER))
# Overridable for testing against a fake server only.
GRAPH_LOGIN_URL = os.environ.get("GRAPH_LOGIN_URL", "https://login.microsoftonline.com").rstrip("/")
GRAPH_API_URL = os.environ.get("GRAPH_API_URL", "https://graph.microsoft.com").rstrip("/")
TOKEN_MARGIN_SECONDS = 300  # get a new token this long before the old one expires
TO = os.environ.get("ENQUIRY_TO", GRAPH_SENDER if GRAPH else USER)
# An Uptime Kuma "push" monitor's address. When set, this service reports to it (see report() below). Unset: nothing is sent.
KUMA_PUSH_URL = os.environ.get("KUMA_PUSH_URL", "")
# A second push monitor, down while an enquiry is stuck. Kuma only alerts on a change, so this can't share the first one,
# which is usually down already by the time someone's message fails.
KUMA_WAITING_PUSH_URL = os.environ.get("KUMA_WAITING_PUSH_URL", "")
CHECK_EVERY_SECONDS = 300
# Enquiries that couldn't be emailed wait here (a Docker volume) and are retried. See save_pending().
QUEUE_DIR = os.environ.get("QUEUE_DIR", "/queue")
KEEP_DAYS = 7
MAX_WAITING = 200
queue_lock = threading.Lock()

# Form field name -> label in the email. Keep in step with src/components/EnquiryForm.astro.
FIELDS = {
    "name": "Name",
    "phone": "Phone",
    "message": "Details",
}
REQUIRED = ("name", "phone", "message")
MAX_BODY = 16_000

# The page's script always sends these, so a program posting straight to the address usually misses them.
MIN_MILLISECONDS_ON_PAGE = 2000
PHONE = re.compile(r"(\+|0)\d{6,14}")  # Irish numbers start with 0, international ones with + or 00
LINK = re.compile(r"https?:|://|www\.", re.I)


def spam_reason(form, values):
    """Why this looks automated, or None. Names the rule only: the log must not hold what people typed."""
    try:
        if int(form.get("took", [""])[0]) < MIN_MILLISECONDS_ON_PAGE:
            return "too quick"
    except ValueError:
        return "not sent from the page"
    if not PHONE.fullmatch(re.sub(r"[\s().-]", "", values["phone"])):
        return "phone number"
    if any(LINK.search(values[key]) for key in ("name", "message")):
        return "web link"
    return None


def body_of(values):
    return "\n".join(f"{label}: {values[key]}" for key, label in FIELDS.items() if values[key]) + "\n"


class GraphError(Exception):
    """Microsoft's sign-in or Graph answered, but not as expected. The message is a short fixed reason, never addresses."""


def error_name(error):
    """What the log and Kuma may show: the error's type, and the HTTP status if there is one. Never its text."""
    if isinstance(error, GraphError):
        return f"GraphError ({error})"
    status = getattr(error, "code", None)
    return f"{type(error).__name__} {status}" if isinstance(status, int) else type(error).__name__


# Every way a send or a mailbox check can fail. urllib's HTTPError and URLError are OSErrors; a reply cut short is an
# http.client.HTTPException.
SEND_ERRORS = (OSError, smtplib.SMTPException, http.client.HTTPException, GraphError)

token_lock = threading.Lock()
token_cache = {"token": "", "expires": 0.0}


def graph_token(fresh=False):
    """An app-only access token for Graph (client credentials), kept until shortly before it expires."""
    with token_lock:
        if not fresh and token_cache["token"] and time.time() < token_cache["expires"]:
            return token_cache["token"]
        data = urlencode(
            {
                "grant_type": "client_credentials",
                "client_id": GRAPH_CLIENT_ID,
                "client_secret": GRAPH_CLIENT_SECRET,
                "scope": "https://graph.microsoft.com/.default",
            }
        ).encode()
        url = f"{GRAPH_LOGIN_URL}/{GRAPH_TENANT_ID}/oauth2/v2.0/token"
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data), timeout=20) as response:
                answer = json.load(response)
            token, lifetime = answer["access_token"], int(answer["expires_in"])
        except urllib.error.HTTPError as error:
            # 400 or 401: a wrong tenant, app or secret, or the secret has expired.
            raise GraphError(f"sign-in refused, HTTP {error.code}") from None
        except (ValueError, KeyError, TypeError):
            raise GraphError("sign-in answer unreadable") from None
        token_cache["token"] = token
        token_cache["expires"] = time.time() + lifetime - TOKEN_MARGIN_SECONDS
        return token


def graph_send(text, subject):
    message = {
        "message": {
            "subject": subject,
            "body": {"contentType": "Text", "content": text},
            "toRecipients": [{"emailAddress": {"address": TO}}],
        },
        "saveToSentItems": False,
    }
    request = urllib.request.Request(
        f"{GRAPH_API_URL}/v1.0/users/{urllib.parse.quote(GRAPH_SENDER, safe='@')}/sendMail",
        data=json.dumps(message).encode(),
        headers={"Authorization": f"Bearer {graph_token()}", "Content-Type": "application/json"},
    )
    try:
        response = urllib.request.urlopen(request, timeout=20)
    except urllib.error.HTTPError as error:
        if error.code == 401:  # the token was refused: get a new one next time
            with token_lock:
                token_cache["token"] = ""
        raise
    with response:
        if response.status != 202:
            raise GraphError(f"sendMail answered {response.status}")


def configured():
    """Whether there is enough in the environment to try sending."""
    if GRAPH:
        return all((GRAPH_TENANT_ID, GRAPH_CLIENT_ID, GRAPH_CLIENT_SECRET, GRAPH_SENDER, TO))
    return bool(USER) and not (STARTTLS and not PASSWORD)


def send_text(text, subject="Website enquiry"):
    if GRAPH:
        return graph_send(text, subject)
    mail = EmailMessage()
    mail["Subject"] = subject
    mail["From"] = USER
    mail["To"] = TO
    mail.set_content(text)
    with smtplib.SMTP(HOST, PORT, timeout=20) as smtp:
        if STARTTLS:
            smtp.starttls()
        if PASSWORD:
            smtp.login(USER, PASSWORD)
        smtp.send_message(mail)


def waiting_files():
    return sorted(glob.glob(os.path.join(QUEUE_DIR, "*.txt")))


def save_pending(values):
    """Keeps an enquiry that couldn't be emailed, readable by this service only, so it isn't lost. Returns whether it was kept."""
    received = datetime.now(timezone.utc)
    text = f"Received: {received:%Y-%m-%d %H:%M} UTC\n" + body_of(values)
    try:
        with queue_lock:
            if len(waiting_files()) >= MAX_WAITING:
                return False
            path = os.path.join(QUEUE_DIR, f"{received:%Y%m%d-%H%M%S}-{secrets.token_hex(3)}.txt")
            fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
            with os.fdopen(fd, "w", encoding="utf-8") as file:
                file.write(text)
        return True
    except OSError as error:
        print(f"couldn't keep the enquiry: {type(error).__name__}", file=sys.stderr, flush=True)
        return False


def deliver_pending():
    """Emails the waiting enquiries, oldest first, and deletes each once sent. Drops any older than KEEP_DAYS."""
    with queue_lock:
        for path in waiting_files():
            if time.time() - os.path.getmtime(path) > KEEP_DAYS * 86400:
                os.remove(path)
                continue
            with open(path, encoding="utf-8") as file:
                send_text(file.read(), "Website enquiry (delayed)")
            os.remove(path)


def check_mailbox():
    """Connects and logs in to the mailbox, without sending anything. Catches a wrong password or a blocked port.

    Graph: gets a new token (not the cached one), which catches a wrong tenant or app, or a secret that is wrong,
    expired or deleted. It goes no further: Mail.Send allows no read-only call on the mailbox, and a read permission
    added just for this check would let the app read the mail. A send refused for the mailbox shows up as a failed send."""
    if GRAPH:
        if not configured():
            raise GraphError("Graph settings incomplete")
        graph_token(fresh=True)
        return
    with smtplib.SMTP(HOST, PORT, timeout=20) as smtp:
        if STARTTLS:
            smtp.starttls()
        if PASSWORD:
            smtp.login(USER, PASSWORD)


def report(push_url, ok, message):
    """Tells an Uptime Kuma push monitor that things are fine (or not). Never raises: monitoring must not break the form."""
    if not push_url:
        return
    parts = urlsplit(push_url)
    url = urlunsplit(parts._replace(query=urlencode({"status": "up" if ok else "down", "msg": message})))
    try:
        urllib.request.urlopen(url, timeout=10).close()
    except (OSError, urllib.error.URLError) as error:
        print(f"monitor report failed: {type(error).__name__}", file=sys.stderr, flush=True)


def waiting_count():
    count = len(waiting_files())
    return f"{count} enquir{'y' if count == 1 else 'ies'} waiting" if count else ""


def waiting_note():
    return f", {waiting_count()}" if waiting_count() else ""


def report_waiting():
    """Tells the second monitor whether any enquiry is stuck."""
    report(KUMA_WAITING_PUSH_URL, not waiting_files(), waiting_count() or "none waiting")


def watch_mailbox():
    """Every few minutes: log in to the mailbox, send anything that was waiting, and report to whichever monitors are set up."""
    while True:
        if KUMA_PUSH_URL or KUMA_WAITING_PUSH_URL or waiting_files():
            try:
                check_mailbox()
                deliver_pending()
                report(KUMA_PUSH_URL, True, "OK" + waiting_note())
            except SEND_ERRORS as error:
                # The type only: error text can contain addresses.
                print(f"mailbox check failed: {error_name(error)}", file=sys.stderr, flush=True)
                report(KUMA_PUSH_URL, False, f"mailbox login failed: {error_name(error)}" + waiting_note())
            report_waiting()
        time.sleep(CHECK_EVERY_SECONDS)


class Handler(BaseHTTPRequestHandler):
    timeout = 30

    def reply(self, status, text):
        body = (
            '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">'
            f'<title>Enquiry</title><p>{text}</p><p><a href="/">Back to the site</a></p>'
        ).encode()
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self.reply(200 if self.path == "/health" else 404, "OK" if self.path == "/health" else "Not found")

    def do_POST(self):
        if self.path != "/api/enquiry":
            return self.reply(404, "Not found")
        length = int(self.headers.get("Content-Length") or 0)
        if not 0 < length <= MAX_BODY:
            return self.reply(413, "That message is too long. Please call or email us.")
        form = parse_qs(self.rfile.read(length).decode("utf-8", "replace"))
        # Hidden field that people never see, so only bots fill it in. Pretend it worked.
        if form.get("website"):
            return self.reply(200, "Thanks, that's sent.")
        values = {key: form.get(key, [""])[0].strip()[:3000] for key in FIELDS}
        if not all(values[key] for key in REQUIRED):
            return self.reply(400, "Please give your name, phone number and what happened.")
        reason = spam_reason(form, values)
        if reason:
            print(f"rejected: {reason}", file=sys.stderr, flush=True)
            return self.reply(400, "That couldn't be sent. Please call or email us.")
        if not configured():
            return self.reply(503, "The form isn't set up yet. Please call or email us.")
        try:
            send_text(body_of(values))
        except SEND_ERRORS as error:
            # The type only: error text can contain addresses.
            print(f"send failed: {error_name(error)}", file=sys.stderr, flush=True)
            kept = save_pending(values)
            report(KUMA_PUSH_URL, False, f"send failed: {error_name(error)}" + waiting_note() + ("" if kept else ", NOT KEPT"))
            if kept:
                report_waiting()
            else:
                report(KUMA_WAITING_PUSH_URL, False, "an enquiry could not be sent or kept")
            return self.reply(502, "That didn't send. Please call or email us.")
        self.reply(200, "Thanks, that's sent.")

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    print(f"sending through {'Microsoft Graph' if GRAPH else 'SMTP'}", file=sys.stderr, flush=True)
    threading.Thread(target=watch_mailbox, daemon=True).start()
    ThreadingHTTPServer(("0.0.0.0", int(os.environ.get("LISTEN_PORT", "8000"))), Handler).serve_forever()
