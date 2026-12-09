"""AutoOps health and status web application."""

import os
import platform
import socket
from datetime import datetime, timezone
from flask import Flask, jsonify, render_template, request


def _get_config() -> dict:
    """Load runtime configuration from environment variables."""
    return {
        "APP_NAME": os.environ.get("APP_NAME", "AutoOps"),
        "APP_VERSION": os.environ.get("APP_VERSION", "1.0.0"),
        "APP_ENV": os.environ.get("APP_ENV", os.environ.get("FLASK_ENV", "production")),
        "APP_STATUS": os.environ.get("APP_STATUS", "healthy"),
    }


def _wants_json_error() -> bool:
    """Return True when the request targets an API/health endpoint or prefers JSON."""
    if request.path.startswith("/api/") or request.path == "/health":
        return True
    best = request.accept_mimetypes.best_match(["application/json", "text/html"])
    return (
        best == "application/json"
        and request.accept_mimetypes[best] > request.accept_mimetypes["text/html"]
    )


def create_app(test_config: dict | None = None) -> Flask:
    """Application factory for the AutoOps Flask service."""
    app = Flask(__name__)
    app.config.update(_get_config())
    if test_config:
        app.config.update(test_config)

    @app.get("/")
    def index():
        return render_template(
            "index.html",
            app_name=app.config["APP_NAME"],
            app_version=app.config["APP_VERSION"],
            environment=app.config["APP_ENV"],
            status=app.config["APP_STATUS"],
            hostname=socket.gethostname(),
            python_version=platform.python_version(),
            timestamp=datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
        )

    @app.get("/health")
    def health():
        status_value = app.config["APP_STATUS"]
        http_code = 200 if status_value == "healthy" else 503
        return (
            jsonify(
                {
                    "status": status_value,
                    "application": app.config["APP_NAME"],
                    "environment": app.config["APP_ENV"],
                }
            ),
            http_code,
        )

    @app.get("/api/status")
    def api_status():
        return jsonify(
            {
                "application": app.config["APP_NAME"],
                "version": app.config["APP_VERSION"],
                "environment": app.config["APP_ENV"],
                "hostname": socket.gethostname(),
                "python_version": platform.python_version(),
                "status": app.config["APP_STATUS"],
            }
        )

    @app.errorhandler(404)
    def handle_not_found(error):
        if _wants_json_error():
            return jsonify({"error": "Not Found", "status_code": 404}), 404
        return (
            render_template(
                "index.html",
                app_name=app.config["APP_NAME"],
                app_version=app.config["APP_VERSION"],
                environment=app.config["APP_ENV"],
                status="404 - Page Not Found",
                hostname=socket.gethostname(),
                python_version=platform.python_version(),
                timestamp=datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
                error_message="The requested resource was not found.",
            ),
            404,
        )

    @app.errorhandler(405)
    def handle_method_not_allowed(error):
        return jsonify({"error": "Method Not Allowed", "status_code": 405}), 405

    @app.errorhandler(500)
    def handle_internal_error(error):
        if _wants_json_error():
            return jsonify({"error": "Internal Server Error", "status_code": 500}), 500
        return "Internal Server Error", 500

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000, debug=False)
