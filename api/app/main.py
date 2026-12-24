import os
from datetime import datetime, timedelta, timezone

import jwt
import requests
from fastapi import FastAPI, Form, HTTPException
from fastapi.responses import HTMLResponse
from jinja2 import Environment, select_autoescape

SECRET = os.environ.get("JWT_SECRET", "dev-secret")
CATALOG_URL = os.environ.get("CATALOG_URL", "")

app = FastAPI(title="storefront-api")
templates = Environment(autoescape=select_autoescape())

PRODUCTS = [
    {"id": 1, "name": "Hoodie", "price": 55.0},
    {"id": 2, "name": "Sticker pack", "price": 6.0},
    {"id": 3, "name": "Mug", "price": 14.0},
]

RECEIPT = templates.from_string(
    "<h1>Thanks, {{ name }}!</h1><p>Order total: ${{ '%.2f' % total }}</p>"
)


@app.get("/healthz")
def healthz():
    return {"ok": True}


@app.get("/products")
def products():
    if CATALOG_URL:
        resp = requests.get(CATALOG_URL, timeout=5)
        resp.raise_for_status()
        return resp.json()
    return PRODUCTS


@app.post("/login")
def login(username: str = Form(...)):
    exp = datetime.now(timezone.utc) + timedelta(hours=1)
    return {"token": jwt.encode({"sub": username, "exp": exp}, SECRET, algorithm="HS256")}


@app.get("/receipt", response_class=HTMLResponse)
def receipt(token: str, product_id: int):
    try:
        claims = jwt.decode(token, SECRET, algorithms=["HS256"])
    except jwt.InvalidTokenError as exc:
        raise HTTPException(status_code=401, detail="invalid token") from exc
    product = next((p for p in PRODUCTS if p["id"] == product_id), None)
    if product is None:
        raise HTTPException(status_code=404, detail="no such product")
    return RECEIPT.render(name=claims["sub"], total=product["price"])
