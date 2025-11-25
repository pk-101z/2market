import express from "express";
import bcrypt from "bcrypt";
import { createUser, getUserByUsername } from "#db/queries/users";
import { createToken } from "#utils/jwt";
import requireBody from "#middleware/requireBody";

const router = express.Router();

router.post("/register", requireBody(["username", "password"]), async (req, res) => {
  try {
    const { username, password } = req.body;

    // Check if user already exists
    const existingUser = await getUserByUsername(username);
    if (existingUser) {
      return res.status(400).send("Username already exists");
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the user
    const user = await createUser(username, hashedPassword);

    // Create and send token
    const token = createToken({ id: user.id });
    res.status(201).send(token);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

router.post("/login", requireBody(["username", "password"]), async (req, res) => {
  try {
    const { username, password } = req.body;

    // Find the user
    const user = await getUserByUsername(username);
    if (!user) {
      return res.status(401).send("Invalid credentials");
    }

    // Check the password
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).send("Invalid credentials");
    }

    // Create and send token
    const token = createToken({ id: user.id });
    res.status(200).send(token);
  } catch (error) {
    console.error(error);
    res.status(500).send("Server error");
  }
});

export default router;
