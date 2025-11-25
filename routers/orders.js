import express from "express";
import {
  getOrderById,
  getOrdersByUserId,
  createOrder,
  getProductsInOrder,
  addProductToOrder,
} from "#db/queries/orders";
import { getProductById } from "#db/queries/products";
import requireUser from "#middleware/requireUser";
import requireBody from "#middleware/requireBody";

const router = express.Router();

router.post("/", requireUser, requireBody(["date"]), async (req, res) => {
  try {
    const { date, note } = req.body;
    const userId = req.user.id;

    const order = await createOrder(userId, date, note);
    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

router.get("/", requireUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await getOrdersByUserId(userId);
    res.status(200).json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

router.get("/:id", requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const order = await getOrderById(id);

    if (!order) {
      return res.status(404).send("Order not found");
    }

    if (order.user_id !== req.user.id) {
      return res.status(403).send("Forbidden");
    }

    res.status(200).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

router.post("/:id/products", requireUser, requireBody(["productId", "quantity"]), async (req, res) => {
  try {
    const { id } = req.params;
    const { productId, quantity } = req.body;

    const order = await getOrderById(id);
    if (!order) {
      return res.status(404).send("Order not found");
    }

    if (order.user_id !== req.user.id) {
      return res.status(403).send("Forbidden");
    }

    const product = await getProductById(productId);
    if (!product) {
      return res.status(400).send("Product not found");
    }

    const orderProduct = await addProductToOrder(id, productId, quantity);
    res.status(201).json(orderProduct);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

router.get("/:id/products", requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const order = await getOrderById(id);

    if (!order) {
      return res.status(404).send("Order not found");
    }

    if (order.user_id !== req.user.id) {
      return res.status(403).send("Forbidden");
    }

    const products = await getProductsInOrder(id);
    res.status(200).json(products);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

export default router;
