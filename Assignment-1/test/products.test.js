const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const createApp = require("../app");

async function startApi(t) {
  const server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));

  const baseUrl = `http://127.0.0.1:${server.address().port}/api/products`;
  return (path = "", method = "GET", body) => fetch(baseUrl + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

test("create, list, get, update, and delete a product", async (t) => {
  const request = await startApi(t);
  assert.deepEqual(await (await request()).json(), { products: [] });

  const created = await request("", "POST", { name: " Shirt ", price: 2500, quantity: 4 });
  assert.equal(created.status, 201);
  const { product } = await created.json();
  assert.equal(created.headers.get("location"), `/api/products/${product.id}`);
  assert.equal(product.name, "Shirt");
  assert.equal(product.price, 2500);
  assert.equal(product.quantity, 4);

  const fetched = await request(`/${product.id}`);
  assert.equal(fetched.status, 200);
  assert.deepEqual(await fetched.json(), { product });
  assert.deepEqual(await (await request()).json(), { products: [product] });

  const updated = await request(`/${product.id}`, "PUT", {
    name: "Blue Shirt", price: 3000, color: "blue", size: "M", description: "Cotton", quantity: 2, id: 999,
  });
  assert.equal(updated.status, 200);
  const expected = {
    id: product.id, name: "Blue Shirt", price: 3000, color: "blue", size: "M", description: "Cotton", quantity: 2,
  };
  assert.deepEqual(await updated.json(), { product: expected });
  assert.deepEqual(await (await request(`/${product.id}`)).json(), { product: expected });

  const deleted = await request(`/${product.id}`, "DELETE");
  assert.equal(deleted.status, 204);
  assert.equal(await deleted.text(), "");
  assert.equal((await request(`/${product.id}`)).status, 404);
  assert.deepEqual(await (await request()).json(), { products: [] });
});

test("IDs stay unique after deletion and price can be zero", async (t) => {
  const request = await startApi(t);
  const create = async () => (await (await request("", "POST", { name: "Sample", price: 0, id: 99 })).json()).product;
  const first = await create();
  const second = await create();
  await request(`/${first.id}`, "DELETE");
  const third = await create();
  assert.equal(first.price, 0);
  assert.notEqual(first.id, 99);
  assert.ok(third.id > second.id);
  assert.equal(new Set([first.id, second.id, third.id]).size, 3);
});

test("invalid product bodies are rejected without changing stored products", async (t) => {
  const request = await startApi(t);
  const original = (await (await request("", "POST", { name: "Book", price: 10 })).json()).product;
  const invalidBodies = [
    undefined, {}, [], { name: "  ", price: 10 }, { name: 12, price: 10 },
    { name: "Book" }, { name: "Book", price: "10" }, { name: "Book", price: -1 },
    { name: "Book", price: null }, { name: "Book", price: 10, quantity: -1 },
    { name: "Book", price: 10, quantity: 1.5 }, { name: "Book", price: 10, description: 123 },
    { name: "Book", price: 10, size: [] }, { name: "Book", price: 10, color: false },
  ];
  for (const body of invalidBodies) {
    for (const [path, method] of [["", "POST"], [`/${original.id}`, "PUT"]]) {
      const response = await request(path, method, body);
      assert.equal(response.status, 400);
      assert.equal(typeof (await response.json()).error, "string");
    }
  }
  assert.deepEqual(await (await request()).json(), { products: [original] });
});

test("invalid IDs and missing products return useful errors", async (t) => {
  const request = await startApi(t);
  for (const method of ["GET", "PUT", "DELETE"]) {
    for (const id of ["abc", "0", "-1", "1.5", "1abc", "9007199254740992"]) {
      assert.equal((await request(`/${id}`, method)).status, 400);
    }
    const response = await request("/999", method);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { error: "Product not found." });
  }
});

test("PUT replaces omitted optional fields with defaults", async (t) => {
  const request = await startApi(t);
  const created = (await (await request("", "POST", { name: "Shirt", price: 10, color: "red", quantity: 5 })).json()).product;
  const updated = await request(`/${created.id}`, "PUT", { name: "Shirt", price: 12 });
  assert.deepEqual(await updated.json(), {
    product: { id: created.id, name: "Shirt", price: 12, description: "", size: "", color: "", quantity: 0 },
  });
});

test("malformed JSON and unknown routes return JSON errors", async (t) => {
  const server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;
  const response = await fetch(`${baseUrl}/api/products`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: '{"name":',
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: "Request body must be valid JSON." });
  const missing = await fetch(`${baseUrl}/missing`);
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: "Route not found." });
});

test("a new app instance starts with empty in-memory storage", async (t) => {
  const first = await startApi(t);
  await first("", "POST", { name: "Temporary", price: 5 });
  const second = await startApi(t);
  assert.deepEqual(await (await second()).json(), { products: [] });
  assert.equal((await (await first()).json()).products.length, 1);
});
