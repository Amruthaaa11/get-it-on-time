// Load secrets from .env
import "dotenv/config";
// Server, access rules and database tools
import express from "express";
import cors from "cors";
import pg from "pg";
// Our signup and login routes
import authRoutes from "./auth.js";
import orderRoutes from "./orders.js";

// Create the server
const app = express();
app.use(cors());
app.use(express.json());

// Database connection
const db = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// Switch on /auth/signup and /auth/login (must come after db)
app.use("/auth", authRoutes(db));
app.use("/api",orderRoutes(db));

// Test address
app.get("/", (req, res) => res.send("Get it on Time server is running"));

// Check the database, then start
await db.query("select 1");
console.log("Database connected");
app.listen(5000, () => console.log("Server at http://localhost:5000"));