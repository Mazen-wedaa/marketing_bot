
const express = require("express");
const db = require("../db/database");
const app = express();

app.set("view engine", "ejs");
app.use(express.static("public"));

app.get("/dashboard", async (req, res) => {
  try {
    const data = await db.getDashboardData();
    res.render("dashboard", data);
  } catch (error) {
    res.status(500).send("Error loading dashboard");
  }
});

module.exports = app;

