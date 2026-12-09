"""Automated tests for the AutoOps Flask application."""

import os
import platform
import socket
import sys
import unittest
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent.parent / "app"
sys.path.insert(0, str(APP_DIR))

from app import create_app  # noqa: E402


class AutoOpsFlaskTestCase(unittest.TestCase):
    """Verify endpoints, response schemas, configuration, and error handling."""

    def setUp(self):
        self.app = create_app(
            {
                "TESTING": True,
                "APP_NAME": "AutoOps",
                "APP_VERSION": "1.0.0",
                "APP_ENV": "production",
                "APP_STATUS": "healthy",
            }
        )
        self.client = self.app.test_client()

    def test_root_dashboard_returns_html(self):
        resp = self.client.get("/")
        self.assertEqual(resp.status_code, 200)
        self.assertIn("text/html", resp.content_type)
        body = resp.get_data(as_text=True)
        self.assertIn("AutoOps Status Dashboard", body)
        self.assertIn("production", body)
        self.assertIn(socket.gethostname(), body)
        self.assertIn(platform.python_version(), body)

    def test_health_endpoint_returns_expected_json(self):
        resp = self.client.get("/health")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.mimetype, "application/json")
        data = resp.get_json()
        self.assertEqual(
            data,
            {
                "status": "healthy",
                "application": "AutoOps",
                "environment": "production",
            },
        )

    def test_api_status_endpoint_returns_expected_structure(self):
        resp = self.client.get("/api/status")
        self.assertEqual(resp.status_code, 200)
        self.assertEqual(resp.mimetype, "application/json")
        data = resp.get_json()
        self.assertEqual(
            set(data.keys()),
            {
                "application",
                "version",
                "environment",
                "hostname",
                "python_version",
                "status",
            },
        )
        self.assertEqual(data["application"], "AutoOps")
        self.assertEqual(data["version"], "1.0.0")
        self.assertEqual(data["environment"], "production")
        self.assertEqual(data["hostname"], socket.gethostname())
        self.assertEqual(data["python_version"], platform.python_version())
        self.assertEqual(data["status"], "healthy")

    def test_environment_variable_configuration(self):
        old_env = {
            k: os.environ.get(k)
            for k in ("APP_NAME", "APP_VERSION", "APP_ENV", "APP_STATUS")
        }
        try:
            os.environ["APP_NAME"] = "AutoOps-Custom"
            os.environ["APP_VERSION"] = "2.1.0"
            os.environ["APP_ENV"] = "staging"
            os.environ["APP_STATUS"] = "healthy"
            custom_app = create_app({"TESTING": True})
            client = custom_app.test_client()
            data = client.get("/api/status").get_json()
            self.assertEqual(data["application"], "AutoOps-Custom")
            self.assertEqual(data["version"], "2.1.0")
            self.assertEqual(data["environment"], "staging")
        finally:
            for k, v in old_env.items():
                if v is None:
                    os.environ.pop(k, None)
                else:
                    os.environ[k] = v

    def test_invalid_html_route_returns_404(self):
        resp = self.client.get("/does-not-exist")
        self.assertEqual(resp.status_code, 404)
        self.assertIn("text/html", resp.content_type)

    def test_invalid_api_route_returns_404_json(self):
        resp = self.client.get("/api/does-not-exist")
        self.assertEqual(resp.status_code, 404)
        self.assertEqual(resp.mimetype, "application/json")
        self.assertEqual(
            resp.get_json(),
            {"error": "Not Found", "status_code": 404},
        )

    def test_method_not_allowed_returns_405_json(self):
        resp = self.client.post("/health")
        self.assertEqual(resp.status_code, 405)
        self.assertEqual(resp.mimetype, "application/json")
        self.assertEqual(
            resp.get_json(),
            {"error": "Method Not Allowed", "status_code": 405},
        )


if __name__ == "__main__":
    unittest.main()
