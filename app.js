import express from "express";
import getUserFromToken from "#middleware/getUserFromToken";
import usersRouter from "#routers/users";
import productsRouter from "#routers/products";
import ordersRouter from "#routers/orders";

const app = express();

// Middleware
app.use(express.json());
app.use(getUserFromToken);

// Routes
app.use("/users", usersRouter);
app.use("/products", productsRouter);
app.use("/orders", ordersRouter);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Server error");
});

export default app;
