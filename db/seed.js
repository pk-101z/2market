import db from "#db/client";
import bcrypt from "bcrypt";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  // Clear existing data
  await db.query("DELETE FROM orders_products");
  await db.query("DELETE FROM orders");
  await db.query("DELETE FROM users");
  await db.query("DELETE FROM products");

  // Create products
  const products = [
    { title: "Laptop", description: "High-performance laptop", price: "999.99" },
    { title: "Mouse", description: "Wireless mouse", price: "29.99" },
    { title: "Keyboard", description: "Mechanical keyboard", price: "79.99" },
    { title: "Monitor", description: "4K monitor", price: "399.99" },
    { title: "Headphones", description: "Noise-canceling headphones", price: "199.99" },
    { title: "Webcam", description: "1080p webcam", price: "59.99" },
    { title: "USB Hub", description: "7-port USB hub", price: "39.99" },
    { title: "External SSD", description: "1TB external SSD", price: "89.99" },
    { title: "Phone Stand", description: "Adjustable phone stand", price: "14.99" },
    { title: "Screen Protector", description: "Glass screen protector", price: "9.99" },
  ];

  for (const product of products) {
    await db.query(
      "INSERT INTO products (title, description, price) VALUES ($1, $2, $3)",
      [product.title, product.description, product.price],
    );
  }

  // Create a user
  const hashedPassword = await bcrypt.hash("password123", 10);
  const userResult = await db.query(
    "INSERT INTO users (username, password) VALUES ($1, $2) RETURNING *",
    ["testuser", hashedPassword],
  );
  const userId = userResult.rows[0].id;

  // Create an order
  const orderResult = await db.query(
    "INSERT INTO orders (user_id, date, note) VALUES ($1, $2, $3) RETURNING *",
    [userId, "2024-01-15", "First test order"],
  );
  const orderId = orderResult.rows[0].id;

  // Add 5 distinct products to the order
  const productIds = [1, 2, 3, 4, 5];
  for (let i = 0; i < productIds.length; i++) {
    await db.query(
      "INSERT INTO orders_products (order_id, product_id, quantity) VALUES ($1, $2, $3)",
      [orderId, productIds[i], i + 1],
    );
  }
}
