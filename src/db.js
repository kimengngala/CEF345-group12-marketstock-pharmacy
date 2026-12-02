const { DatabaseSync } = require("node:sqlite");
const fs = require("node:fs");
const path = require("node:path");

function openDatabase(file = process.env.DB_FILE || "data/marketstock.db") {
  if (file !== ":memory:") {
    fs.mkdirSync(path.dirname(file), { recursive: true });
  }
  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys = ON;");
  const schema = fs.readFileSync(
    path.join(__dirname, "..", "schema.sql"),
    "utf8",
  );
  db.exec(schema); // schema.sql uses CREATE TABLE IF NOT EXISTS

  const columns = db.prepare("PRAGMA table_info(sale_items)").all();
  if (!columns.some((column) => column.name === "unit_cost")) {
    db.exec(
      "ALTER TABLE sale_items ADD COLUMN unit_cost INTEGER NOT NULL DEFAULT 0 CHECK (unit_cost >= 0)",
    );
  }
  return db;
}

module.exports = { openDatabase };
