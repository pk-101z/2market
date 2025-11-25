import db from "#db/client";

export async function getOrderById(id) {
  const { rows } = await db.query("SELECT * FROM orders WHERE id = $1", [id]);
  return rows[0];
}

export async function getOrdersByUserId(userId) {
  const { rows } = await db.query(
    "SELECT * FROM orders WHERE user_id = $1 ORDER BY id ASC",
    [userId],
  );
  return rows;
}

export async function createOrder(userId, date, note = null) {
  const { rows } = await db.query(
    "INSERT INTO orders (user_id, date, note) VALUES ($1, $2, $3) RETURNING *",
    [userId, date, note],
  );
  return rows[0];
}

export async function getProductsInOrder(orderId) {
  const { rows } = await db.query(
    `SELECT p.* FROM products p
     JOIN orders_products op ON p.id = op.product_id
     WHERE op.order_id = $1
     ORDER BY p.id ASC`,
    [orderId],
  );
  return rows;
}

export async function addProductToOrder(orderId, productId, quantity) {
  const { rows } = await db.query(
    `INSERT INTO orders_products (order_id, product_id, quantity)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [orderId, productId, quantity],
  );
  return rows[0];
}

export async function getOrdersByUserAndProduct(userId, productId) {
  const { rows } = await db.query(
    `SELECT DISTINCT o.* FROM orders o
     JOIN orders_products op ON o.id = op.order_id
     WHERE o.user_id = $1 AND op.product_id = $2
     ORDER BY o.id ASC`,
    [userId, productId],
  );
  return rows;
}
