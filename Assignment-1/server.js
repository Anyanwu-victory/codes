const express = require("express");
const app = express();
const port = process.env.PORT || 3000;

// This allows the API to read JSON sent in a request.
app.use(express.json());

// Products are stored here and will be lost when the server restarts.
const products = [];
let nextId = 1;

// 1. Create a product
app.post("/api/products", (req, res) => {
  const { name, price } = req.body || {};

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({ error: "Enter a product name." });
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return res.status(400).json({ error: "Price must be a number that is 0 or more." });
  }

  const product = {
    id: nextId,
    name: name.trim(),
    price: price,
  };

  products.push(product);
  nextId = nextId + 1;

  res.status(201).json({ product: product });
});

// 2. Get all products
app.get("/api/products", (req, res) => {
  res.json({ products: products });
});

// 3. Get a product by ID
app.get("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((product) => product.id === id);

  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }

  res.json({ product: product });
});

// 4. Update a product
app.put("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((product) => product.id === id);

  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }

  const { name, price } = req.body || {};

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({ error: "Enter a product name." });
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    return res.status(400).json({ error: "Price must be a number that is 0 or more." });
  }

  product.name = name.trim();
  product.price = price;

  res.json({ product: product });
});

// 5. Delete a product
app.delete("/api/products/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = products.findIndex((product) => product.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Product not found." });
  }

  // Remove one product at this position in the array.
  products.splice(index, 1);
  res.status(204).end();
});

app.listen(port, () => {
  console.log(`Product API is running at http://localhost:${port}/api/products`);
});
