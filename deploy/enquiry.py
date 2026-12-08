"""Emails the website's enquiry form to the business. Standard library only; nothing is saved to disk."""

import os
import smtplib
import sys
from email.message import EmailMessage
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs

HOST = os.environ.get("SMTP_HOST", "smtp0101.titan.email")
# 587 with STARTTLS: Hetzner blocks outgoing 25 and 465.
PORT = int(os.environ.get("SMTP_PORT", "587"))
STARTTLS = os.environ.get("SMTP_STARTTLS", "1") == "1"
USER = os.environ.get("SMTP_USER", "")
PASSWORD = os.environ.get("SMTP_PASSWORD", "")
TO = os.environ.get("ENQUIRY_TO", USER)

# Form field name -> label in the email. Keep in step with src/components/EnquiryForm.astro.
FIELDS = {
    "name": "Name",
    "phone": "Phone",
    "claim": "What happened",
    "location": "Property",
    "stage": "Claim stands",
    "message": "Anything else",
}
REQUIRED = ("name", "phone", "location")
MAX_BODY = 16_000


def send(values):
    mail = EmailMessage()
    mail["Subject"] = "Website enquiry"
    mail["From"] = USER
    mail["To"] = TO
    mail.set_content("\n".join(f"{label}: {values[key]}" for key, label in FIELDS.items() if values[key]) + "\n")
    with smtplib.SMTP(HOST, PORT, timeout=20) as smtp:
        if STARTTLS:
            smtp.starttls()
        if PASSWORD:
            smtp.login(USER, PASSWORD)
        smtp.send_message(mail)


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
            return self.reply(400, "Please give your name, phone number and where the property is.")
        if not USER or (STARTTLS and not PASSWORD):
            return self.reply(503, "The form isn't set up yet. Please call or email us.")
        try:
            send(values)
        except (OSError, smtplib.SMTPException) as error:
            # The type only: error text can contain addresses.
            print(f"send failed: {type(error).__name__}", file=sys.stderr, flush=True)
            return self.reply(502, "That didn't send. Please call or email us.")
        self.reply(200, "Thanks, that's sent.")

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", int(os.environ.get("LISTEN_PORT", "8000"))), Handler).serve_forever()
