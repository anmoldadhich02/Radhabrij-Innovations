"""Serve only the company's published assets on localhost."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = {"index.html", "styles.css", "main.js", "assets", "fonts", "app.js", "radhabrij-logo.svg", "crm", "erp", "about"}

class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_head(self):
        target = Path(self.translate_path(self.path)).resolve()
        if target != ROOT and (not target.is_relative_to(ROOT) or
                                target.relative_to(ROOT).parts[0] not in PUBLIC):
            return self.send_error(404)
        return super().send_head()

    def list_directory(self, path):
        return self.send_error(404)

if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 8473), Preview) as server:
        print("RadhaBrij demo at http://localhost:8473", flush=True)
        server.serve_forever()
