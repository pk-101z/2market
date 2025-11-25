import express from "express";
import { getAllProducts, getProductById } from "#db/queries/products";
import { getOrdersByUserAndProduct } from "#db/queries/orders";
import requireUser from "#middleware/requireUser";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const products = await getAllProducts();
    res.status(200).json(products);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const product = await getProductById(id);

    if (!product) {
      return res.status(404).send("Product not found");
    }

    res.status(200).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

router.get("/:id/orders", requireUser, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if product exists first
    const product = await getProductById(id);
    if (!product) {
      return res.status(404).send("Product not found");
    }

    // Get orders for this user that include this product
    const orders = await getOrdersByUserAndProduct(userId, id);
    res.status(200).json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

export default router;
