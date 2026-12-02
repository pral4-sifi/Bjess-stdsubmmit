 #!/usr/bin/env python3
"""
Baljagriti Youths — Zero-Dependency Python 3 Backend Server
Run directly with:
    python app.py
Then open: http://localhost:3000
"""

import json
import os
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("PORT", 3000))
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
SITE_DATA_FILE = os.path.join(DATA_DIR, "site-data.json")
MESSAGES_FILE = os.path.join(DATA_DIR, "messages.json")

os.makedirs(DATA_DIR, exist_ok=True)
if not os.path.exists(SITE_DATA_FILE):
    with open(SITE_DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(
            {
                "photos": {},
                "fields": {
                    "mentor-name-1": "Devraj Dhunel",
                    "mentor-name-2": "Sunita Subedi",
                },
            },
            f,
            indent=2,
        )
if not os.path.exists(MESSAGES_FILE):
    with open(MESSAGES_FILE, "w", encoding="utf-8") as f:
        json.dump([], f, indent=2)


class BaljagritiHandler(SimpleHTTPRequestHandler):
    def _send_json(self, data, status=200):
        raw = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self):
        if self.path.startswith("/api/site-data"):
            with open(SITE_DATA_FILE, "r", encoding="utf-8") as f:
                self._send_json(json.load(f))
            return
        if self.path.startswith("/api/contact"):
            with open(MESSAGES_FILE, "r", encoding="utf-8") as f:
                self._send_json(json.load(f))
            return
        return super().do_GET()

    def do_POST(self):
        length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
        payload = json.loads(body)

        if self.path.startswith("/api/site-data"):
            with open(SITE_DATA_FILE, "r", encoding="utf-8") as f:
                current = json.load(f)
            updated = {
                "photos": payload.get("photos", current.get("photos", {})),
                "fields": payload.get("fields", current.get("fields", {})),
                "updatedAt": datetime.utcnow().isoformat() + "Z",
            }
            with open(SITE_DATA_FILE, "w", encoding="utf-8") as f:
                json.dump(updated, f, indent=2, ensure_ascii=False)
            self._send_json({"status": "ok", "updatedAt": updated["updatedAt"]})
            return

        if self.path.startswith("/api/contact"):
            with open(MESSAGES_FILE, "r", encoding="utf-8") as f:
                messages = json.load(f)
            entry = {
                "id": int(datetime.utcnow().timestamp() * 1000),
                "name": payload.get("name", ""),
                "topic": payload.get("topic", "General Feedback"),
                "message": payload.get("message", ""),
                "createdAt": datetime.utcnow().isoformat() + "Z",
            }
            messages.append(entry)
            with open(MESSAGES_FILE, "w", encoding="utf-8") as f:
                json.dump(messages, f, indent=2, ensure_ascii=False)
            self._send_json({"status": "ok", "entry": entry}, status=201)
            return

        self._send_json({"error": "Not found"}, status=404)


if __name__ == "__main__":
    os.chdir(BASE_DIR)
    server = ThreadingHTTPServer(("0.0.0.0", PORT), BaljagritiHandler)
    print(f"Baljagriti Youths backend server running at http://localhost:{PORT}")
    server.serve_forever()
