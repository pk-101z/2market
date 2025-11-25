import db from "#db/client";

export async function getAllProducts() {
  const { rows } = await db.query("SELECT * FROM products ORDER BY id ASC");
  return rows;
}

export async function getProductById(id) {
  const { rows } = await db.query("SELECT * FROM products WHERE id = $1", [
    id,
  ]);
  return rows[0];
}

export async function createProduct(title, description, price) {
  const { rows } = await db.query(
    "INSERT INTO products (title, description, price) VALUES ($1, $2, $3) RETURNING *",
    [title, description, price],
  );
  return rows[0];
}
