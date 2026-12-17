const express = require('express')
const cors = require('cors')
require('dotenv').config()
const pool = require("./db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const requireAuth = require("./middleware/requireAuth");

const app = express()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ message: 'Event Booking API is running' })
})

app.get("/api/events", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM events ORDER BY event_date");

    res.json(result.rows);
  } catch (error) {
    console.error("Failed to fetch events:", error.message);
    res.status(500).json({ message: "Failed to fetch events" });
  }
});

app.get("/api/events/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query("SELECT * FROM events WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Failed to fetch event:", error.message);
    res.status(500).json({ message: "Failed to fetch event" });
  }
});

app.post("/api/auth/signup", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Name, email, and password are required",
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      message: "Password must contain at least 6 characters",
    });
  }

  try {
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email.toLowerCase()],
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name.trim(), email.toLowerCase(), passwordHash],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Signup failed:", error.message);
    res.status(500).json({ message: "Signup failed" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email.trim().toLowerCase(),
    ]);

    const user = result.rows[0];

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login failed:", error.message);
    res.status(500).json({ message: "Login failed" });
  }
});

app.post("/api/bookings", requireAuth, async (req, res) => {
  const eventId = Number(req.body.eventId);
  const ticketCount = Number(req.body.ticketCount);

  if (
    !Number.isInteger(eventId) ||
    !Number.isInteger(ticketCount) ||
    ticketCount < 1
  ) {
    return res.status(400).json({
      message: "Valid event ID and ticket count are required",
    });
  }

  try {
    const eventResult = await pool.query(
      "SELECT id, capacity FROM events WHERE id = $1",
      [eventId],
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    const bookedResult = await pool.query(
      `SELECT COALESCE(SUM(ticket_count), 0)::INTEGER AS booked
       FROM bookings
       WHERE event_id = $1`,
      [eventId],
    );

    const remainingTickets =
      eventResult.rows[0].capacity - bookedResult.rows[0].booked;

    if (ticketCount > remainingTickets) {
      return res.status(400).json({
        message: `Only ${remainingTickets} tickets are available`,
      });
    }

    const result = await pool.query(
      `INSERT INTO bookings (user_id, event_id, ticket_count)
       VALUES ($1, $2, $3)
       RETURNING id, user_id, event_id, ticket_count, booked_at`,
      [req.user.id, eventId, ticketCount],
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        message: "You have already booked this event",
      });
    }

    console.error("Booking failed:", error.message);
    res.status(500).json({ message: "Booking failed" });
  }
});

app.get("/api/bookings/me", requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         b.id,
         b.ticket_count,
         b.booked_at,
         e.id AS event_id,
         e.title,
         e.location,
         e.event_date
       FROM bookings b
       JOIN events e ON e.id = b.event_id
       WHERE b.user_id = $1
       ORDER BY e.event_date`,
      [req.user.id],
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Failed to fetch bookings:", error.message);
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`)
})
