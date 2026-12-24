from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_healthz():
    assert client.get("/healthz").json() == {"ok": True}


def test_products():
    assert len(client.get("/products").json()) == 3


def test_login_and_receipt():
    token = client.post("/login", data={"username": "<ada>"}).json()["token"]
    resp = client.get("/receipt", params={"token": token, "product_id": 3})
    assert resp.status_code == 200
    assert "Thanks, &lt;ada&gt;!" in resp.text
    assert "$14.00" in resp.text


def test_receipt_rejects_bad_token():
    resp = client.get("/receipt", params={"token": "nope", "product_id": 1})
    assert resp.status_code == 401
