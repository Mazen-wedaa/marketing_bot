
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "messages.db");
const db = new sqlite3.Database(dbPath);

// Initialize database
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    type TEXT NOT NULL,
    content TEXT,
    segment TEXT
  )`);
  
  db.run(`CREATE TABLE IF NOT EXISTS link_clicks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// Add message to database
exports.addMessage = (data) => {
  const { phone, type, content = "", segment = "new" } = data;
  db.run(
    `INSERT INTO messages (phone, type, content, segment) VALUES (?, ?, ?, ?)`,
    [phone, type, content, segment]
  );
};

// Log link click
exports.logClick = (url) => {
  db.run(`INSERT INTO link_clicks (url) VALUES (?)`, [url]);
};

// Get dashboard data
exports.getDashboardData = () => {
  return new Promise((resolve, reject) => {
    db.all(`
      SELECT type, segment, COUNT(*) as count 
      FROM messages 
      GROUP BY type, segment
    `, (err, counts) => {
      if (err) return reject(err);
      
      db.all(`
        SELECT * 
        FROM messages 
        ORDER BY timestamp DESC 
        LIMIT 10
      `, (err, logs) => {
        if (err) return reject(err);
        resolve({ counts, logs });
      });
    });
  });
};

