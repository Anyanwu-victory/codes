const express = reuire("express");
const app = express();



app.use(express.json());


app.listen(3000, () => {
  console.log("Server is running on port 3000");
});

app.post("/users", (req, res) => {
  const { name, email } = req.body;
  res.json({ message: "Create a new user", user: { name, email } });
});

app.get("/users/:id", (req, res) => {
  const userId = req.params.id;
  res.json({ message: `Get user with ID: ${userId}` });
});

app.get("/users", (req, res) => {
  res.json({ message: "Get all users" });
});

app.put("/users/:id", (req, res) => {
  const userId = req.params.id;
  res.json({ message: `Update user with ID: ${userId}` });
});

app.delete("/users/:id", (req, res) => {
  const userId = req.params.id;
  res.json({ message: `Delete user with ID: ${userId}` });
});


//insomia.rest  is a tool that allows you to test apis locally and  on the cloud.
// Postman is a tool that allows you to test apis locally and on the cloud.
// Nodemon is a tool that allows you to run your node.js application and automatically restart the server when changes are made to the code.
