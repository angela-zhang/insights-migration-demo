const test = require("node:test");
const assert = require("node:assert");
const { createApp } = require("./server");

function listen(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, () => resolve(server));
  });
}

test("sorts products by price and title-cases names", async () => {
  const fakeHttp = {
    get: async () => ({
      data: [
        { id: 1, name: "hoodie", price: 55 },
        { id: 2, name: "sticker pack", price: 6 },
      ],
    }),
  };
  const server = await listen(createApp(fakeHttp));
  const { port } = server.address();
  const body = await (await fetch(`http://127.0.0.1:${port}/api/products`)).json();
  server.close();
  assert.deepStrictEqual(body.map((p) => p.name), ["Sticker Pack", "Hoodie"]);
});

test("creates an order with a UUID", async () => {
  const server = await listen(createApp({ get: async () => ({ data: [] }) }));
  const { port } = server.address();
  const resp = await fetch(`http://127.0.0.1:${port}/api/orders`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ productId: 2 }),
  });
  const body = await resp.json();
  server.close();
  assert.strictEqual(resp.status, 201);
  assert.match(body.orderId, /^[0-9a-f-]{36}$/);
  assert.strictEqual(body.productId, 2);
});

test("returns 502 when the API is down", async () => {
  const fakeHttp = { get: async () => { throw new Error("down"); } };
  const server = await listen(createApp(fakeHttp));
  const { port } = server.address();
  const resp = await fetch(`http://127.0.0.1:${port}/api/products`);
  server.close();
  assert.strictEqual(resp.status, 502);
});
