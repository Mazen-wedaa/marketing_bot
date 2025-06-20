
const express = require("express");
const bodyParser = require("body-parser");
const db = require("../db/database");
const { sendOffer } = require("../whatsapp-bot/index");

const app = express();
app.use(bodyParser.json());

// API endpoint for Telegram to trigger WhatsApp messages
app.post("/send", async (req, res) => {
  const { number, type = "offer" } = req.body;
  
  if (!number) {
    return res.status(400).json({ error: "Number is required" });
  }
  
  try {
    await sendOffer(number, type);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to send message" });
  }
});

// Track link clicks
app.get("/track", (req, res) => {
  const { url } = req.query;
  if (url) {
    db.logClick(decodeURIComponent(url));
    res.redirect(decodeURIComponent(url));
  } else {
    res.status(400).send("Invalid URL");
  }
});

app.listen(3000, () => console.log("API running on port 3000"));

