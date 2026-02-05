const express = require("express");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(bodyParser.json());

// Connect to SQLite Database
const db = new sqlite3.Database("./notes.db");

// Create table if it doesn't exist
db.run(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL
  )
`);

/*
-----------------------------------
STATUS CODES USED (RFC 2616)
-----------------------------------
200 OK
201 Created
400 Bad Request
404 Not Found
500 Internal Server Error
*/

// ✅ GET all notes (200 OK)
app.get("/notes", (req, res) => {
  db.all("SELECT * FROM notes", [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(200).json(rows);
  });
});

// ✅ POST create new note (201 Created)
app.post("/notes", (req, res) => {
  const { content } = req.body;

  if (!content) {
    return res.status(400).json({ error: "Content is required" });
  }

  db.run("INSERT INTO notes (content) VALUES (?)", [content], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({
      message: "Note created",
      noteId: this.lastID,
    });
  });
});

// ✅ PUT update a note (200 OK)
app.put("/notes/:id", (req, res) => {
  const { content } = req.body;
  const id = req.params.id;

  db.run(
    "UPDATE notes SET content = ? WHERE id = ?",
    [content, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: "Note not found" });
      }

      res.status(200).json({ message: "Note updated" });
    }
  );
});

// ✅ DELETE a note (200 OK)
app.delete("/notes/:id", (req, res) => {
  const id = req.params.id;

  db.run("DELETE FROM notes WHERE id = ?", id, function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: "Note not found" });
    }

    res.status(200).json({ message: "Note deleted" });
  });
});

// Start server
app.listen(3000, () => {
  console.log("API running at http://localhost:3000");
});
