# Assignment 1: Product CRUD API

This is a simple Express.js API. It can create, get, update, and delete products.

All the code is in `server.js`. Each product has an `id`, a `name`, and a `price`.

## Run the API

Use Node.js 22 or newer. From the repository root, run:

```sh
cd Assignment-1
npm install
npm start
```

On Windows PowerShell, use `npm.cmd` if `npm` is blocked, for example `npm.cmd start`.

The server runs on `http://localhost:3000` by default.

## Try the API in Postman or Insomnia

For POST and PUT, select a JSON request body and send:

```json
{
  "name": "Notebook",
  "price": 1500
}
```

| Method | URL | What it does |
| --- | --- | --- |
| POST | `http://localhost:3000/api/products` | Create a product |
| GET | `http://localhost:3000/api/products` | Get all products |
| GET | `http://localhost:3000/api/products/1` | Get product 1 |
| PUT | `http://localhost:3000/api/products/1` | Update product 1 |
| DELETE | `http://localhost:3000/api/products/1` | Delete product 1 |

Start by creating a product, then try both GET requests. To update it, send a PUT request with a new name and price. Finally, delete it and try getting it again: you should receive a `404` response.

Both POST and PUT need a name and a price. The name cannot be empty, and the price must be a number that is zero or more. Invalid input returns `400`. Creating a product returns `201`, and deleting one returns `204` with no response body.

## How the code works

- `express.json()` lets the API read JSON request bodies.
- `products` is the array that stores the products.
- `nextId` gives each new product a different ID, even after a deletion.
- `push()` adds a product to the array.
- `find()` searches for a product by its ID.
- Updating a product changes its name and price in the array.
- `findIndex()` finds a product's position, and `splice()` removes it.

There is no database. Restarting the server clears all products.
