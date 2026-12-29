// Router groups related addresses together
import { Router } from "express";
// bcrypt scrambles passwords, jwt creates login tokens
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export default function authRoutes(db) {
  const router = Router();

  // Signup
  router.post("/signup", async (req, res) => {
    const { name, email, phone, password, role, college, shopName, address } = req.body || {};
    // Check the required details (nobody can sign up as admin)
    if (!name || !email || !phone || !password || !["student", "shop"].includes(role)) {
      return res.status(400).json({ error: "Fill in all required details" });
    }
    const strong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,16}$/;
    if (!/^\d{10}$/.test(phone) || !strong.test(password)) {
      return res.status(400).json({ error: "Check your phone number and password rules" });
    }
    // Never store the real password
    const hash = await bcrypt.hash(password, 10);
    // $1, $2... keep user input separate from the SQL
    const result = await db.query(
      `insert into users (name, email, phone, password_hash, role, college, shop_name, address)
       values ($1,$2,$3,$4,$5,$6,$7,$8) on conflict (email) do nothing returning id`,
      [name, email.toLowerCase(), phone, hash, role, college, shopName, address]
    );
    // No row added means the email already exists
    if (result.rowCount === 0) return res.status(409).json({ error: "Email already registered" });
    res.status(201).json({ message: "Account created" });
  });

  // Login
  router.post("/login", async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: "Enter email and password" });
    const result = await db.query("select * from users where email = $1", [email.toLowerCase()]);
    const user = result.rows[0];
    // Compare the typed password with the scrambled one
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: "Wrong email or password" });
    }
    // The token proves who is logged in, for one day
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.json({ token, role: user.role, name: user.name });
  });

  return router;
}