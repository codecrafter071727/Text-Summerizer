from fastapi.testclient import TestClient

from app.main import app

SAMPLE = (
    "The James Webb Space Telescope has revealed a stunning new image of a distant "
    "galaxy cluster, offering scientists unprecedented insight into the early universe. "
    "Launched in December 2021, the telescope uses infrared imaging to peer through "
    "cosmic dust and observe objects that formed shortly after the Big Bang. "
    "Astronomers say the data could help refine theories about galaxy formation."
)


def test_health_reports_ready_and_engine():
    with TestClient(app) as client:
        response = client.get("/api/health")
        assert response.status_code == 200
        body = response.json()
        assert body["status"] == "ok"
        assert "textrank" in body["engine"]


def test_ready_endpoint():
    with TestClient(app) as client:
        response = client.get("/api/ready")
        assert response.status_code == 200
        assert response.json()["ready"] is True


def test_summarize_success_has_security_and_tracing_headers():
    with TestClient(app) as client:
        response = client.post(
            "/api/summarize",
            json={"text": SAMPLE, "maxWords": 30, "maxKeywords": 5, "useDiversity": True},
        )
        assert response.status_code == 200
        body = response.json()
        assert body["summary"]
        assert body["summaryWordCount"] <= 30
        assert 1 <= len(body["keywords"]) <= 5
        assert response.headers.get("x-request-id")
        assert response.headers.get("x-content-type-options") == "nosniff"


def test_summarize_rejects_short_text():
    with TestClient(app) as client:
        response = client.post("/api/summarize", json={"text": "short"})
        assert response.status_code == 400
        assert "error" in response.json()


def test_summarize_rejects_empty_text():
    with TestClient(app) as client:
        response = client.post("/api/summarize", json={"text": "   "})
        assert response.status_code == 400


def test_summarize_rejects_missing_field():
    with TestClient(app) as client:
        response = client.post("/api/summarize", json={})
        assert response.status_code == 422


def test_oversized_request_body_rejected():
    with TestClient(app) as client:
        huge_text = "word " * 1_000_000  # ~5MB, over the 2MB default guard
        response = client.post("/api/summarize", json={"text": huge_text})
        assert response.status_code == 413
