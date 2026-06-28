import argparse
import http.server
import mimetypes
import socketserver
from pathlib import Path
from urllib.parse import unquote


PROJECT_ROOT = Path(__file__).resolve().parents[1]
APP_DIR = PROJECT_ROOT / "app"
DEFAULT_METRICS_DIR = PROJECT_ROOT / "pgcd-metrics"


class PgcdRequestHandler(http.server.SimpleHTTPRequestHandler):
    app_dir: Path = APP_DIR
    metrics_dir: Path = DEFAULT_METRICS_DIR

    def translate_path(self, path):
        clean_path = unquote(path.split("?", 1)[0].split("#", 1)[0])

        if clean_path.startswith("/pgcd-metrics/"):
            relative = clean_path.removeprefix("/pgcd-metrics/").lstrip("/")
            return str((self.metrics_dir / relative).resolve())

        if clean_path in ("", "/"):
            return str((self.app_dir / "index.html").resolve())

        relative = clean_path.lstrip("/")
        target = (self.app_dir / relative).resolve()
        try:
            target.relative_to(self.app_dir.resolve())
        except ValueError:
            return str((self.app_dir / "index.html").resolve())
        return str(target)

    def do_GET(self):
        translated = Path(self.translate_path(self.path))
        if not translated.exists() and not self.path.startswith("/pgcd-metrics/"):
            self.path = "/index.html"
        return super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def main():
    parser = argparse.ArgumentParser(description="Serve PGCD metrics static UI.")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8080)
    parser.add_argument("--metrics-dir", default=str(DEFAULT_METRICS_DIR))
    args = parser.parse_args()

    metrics_dir = Path(args.metrics_dir).expanduser().resolve()
    PgcdRequestHandler.metrics_dir = metrics_dir
    PgcdRequestHandler.app_dir = APP_DIR.resolve()

    mimetypes.add_type("text/javascript", ".js")
    mimetypes.add_type("text/css", ".css")
    mimetypes.add_type("application/json", ".json")

    with socketserver.ThreadingTCPServer((args.host, args.port), PgcdRequestHandler) as httpd:
        httpd.daemon_threads = True
        print(f"Serving PGCD Metrics UI at http://{args.host}:{args.port}")
        print(f"App directory: {PgcdRequestHandler.app_dir}")
        print(f"Metrics directory: {PgcdRequestHandler.metrics_dir}")
        httpd.serve_forever()


if __name__ == "__main__":
    main()
