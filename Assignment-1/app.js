const express = require("express");

function validateProduct(req, res, next) {
  const body = req.body;

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Provide a JSON product object." });
  }

  if (typeof body.name !== "string" || !body.name.trim()) {
    return res.status(400).json({ error: "Name must be a non-empty string." });
  }

  if (typeof body.price !== "number" || !Number.isFinite(body.price) || body.price < 0) {
    return res.status(400).json({ error: "Price must be a non-negative number." });
  }

  for (const field of ["description", "size", "color"]) {
    if (body[field] !== undefined && typeof body[field] !== "string") {
      return res.status(400).json({ error: `${field} must be a string.` });
    }
  }

  if (body.quantity !== undefined && (!Number.isSafeInteger(body.quantity) || body.quantity < 0)) {
    return res.status(400).json({ error: "Quantity must be a non-negative integer." });
  }

  // Only accept product fields; clients cannot choose or overwrite the ID.
  req.productData = {
    name: body.name.trim(),
    price: body.price,
    description: body.description ?? "",
    size: body.size ?? "",
    color: body.color ?? "",
    quantity: body.quantity ?? 0,
  };
  next();
}

function createApp() {
  const app = express();

  // This array belongs to this app instance and is cleared on restart.
  const products = [];
  let nextId = 1;

  app.use(express.json());

  app.param("id", (req, res, next, value) => {
    const id = Number(value);
    if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(id)) {
      return res.status(400).json({ error: "Product ID must be a positive integer." });
    }

    req.product = products.find((product) => product.id === id);
    if (!req.product) {
      return res.status(404).json({ error: "Product not found." });
    }
    next();
  });

  // Create a product. The counter avoids reusing IDs after deletion.
  app.post("/api/products", validateProduct, (req, res) => {
    const product = { id: nextId++, ...req.productData };
    products.push(product);
    res.location(`/api/products/${product.id}`).status(201).json({ product });
  });

  app.get("/api/products", (req, res) => {
    res.json({ products });
  });

  app.get("/api/products/:id", (req, res) => {
    res.json({ product: req.product });
  });

  // PUT replaces the product's fields while preserving its ID.
  app.put("/api/products/:id", validateProduct, (req, res) => {
    const product = { id: req.product.id, ...req.productData };
    products[products.indexOf(req.product)] = product;
    res.json({ product });
  });

  app.delete("/api/products/:id", (req, res) => {
    products.splice(products.indexOf(req.product), 1);
    res.status(204).end();
  });

  app.use((req, res) => {
    res.status(404).json({ error: "Route not found." });
  });

  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Request body must be valid JSON." });
    }
    if (err.type === "entity.too.large") {
      return res.status(413).json({ error: "Request body is too large." });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error." });
  });

  return app;
}

module.exports = createApp;
