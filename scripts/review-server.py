"""Serves the built site on the home network and saves review notes to docs/. Temporary: for sign-off only."""

import json
import pathlib
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = pathlib.Path(__file__).resolve().parent.parent
STORE = ROOT / "docs" / "review-notes"
SUMMARY = ROOT / "docs" / "review-notes.md"
PORT = 4400


def write_summary():
    out = ["# Review notes", ""]
    for file in sorted(STORE.glob("*.json")):
        notes = json.loads(file.read_text())
        if not notes:
            continue
        out += [f"## From device {file.stem}", ""]
        for note in sorted(notes, key=lambda n: n["page"]):
            on = f'"{note["quote"]}"' if note["quote"] else "the whole page"
            out += [f"### {note['page']}", "", f"On: {on}", "", note["text"], ""]
    SUMMARY.write_text("\n".join(out))


class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers.get("Content-Length") or 0)
        if self.path != "/notes" or not 0 < length <= 500_000:
            return self.send_error(404)
        try:
            data = json.loads(self.rfile.read(length))
            device = data["device"]
            notes = [{key: str(note[key]) for key in ("page", "quote", "text")} for note in data["notes"]]
            if not re.fullmatch(r"[a-z0-9]{1,16}", device):
                raise ValueError
        except (ValueError, KeyError, TypeError):
            return self.send_error(400)
        # One file per device, so two people reviewing don't overwrite each other.
        STORE.mkdir(parents=True, exist_ok=True)
        (STORE / f"{device}.json").write_text(json.dumps(notes, indent=2))
        write_summary()
        print(f"saved {len(notes)} note(s) from device {device}", flush=True)
        body = b'{"saved": true}'
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def end_headers(self):
        # So a rebuilt site shows up on the next refresh.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    print(f"Review site on port {PORT}. Notes go to {SUMMARY}. Ctrl+C to stop.", flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), partial(Handler, directory=str(ROOT / "dist"))).serve_forever()
