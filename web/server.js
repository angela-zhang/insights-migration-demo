const path = require("path");
const express = require("express");
const axios = require("axios");
const _ = require("lodash");
const { v4: uuidv4 } = require("uuid");

const API_URL = process.env.API_URL || "http://localhost:8000";

function createApp(http = axios) {
  const app = express();
  app.use(express.static(path.join(__dirname, "public")));

  app.get("/healthz", (_req, res) => res.json({ ok: true }));

  app.post("/api/orders", express.json(), (req, res) => {
    const { productId } = req.body || {};
    if (!Number.isInteger(productId)) {
      return res.status(400).json({ error: "productId must be an integer" });
    }
    res.status(201).json({ orderId: uuidv4(), productId });
  });

  // Cheapest first, names title-cased, for the storefront grid.
  app.get("/api/products", async (_req, res) => {
    try {
      const { data } = await http.get(`${API_URL}/products`, { timeout: 5000 });
      const products = _.sortBy(data, "price").map((p) => ({
        ...p,
        name: _.startCase(p.name),
      }));
      res.json(products);
    } catch (err) {
      res.status(502).json({ error: "api unavailable" });
    }
  });

  return app;
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  createApp().listen(port, () => console.log(`storefront-web on :${port}`));
}

module.exports = { createApp };
