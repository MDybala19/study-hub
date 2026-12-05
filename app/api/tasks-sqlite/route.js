import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const DB_PATH = path.join(process.cwd(), "data", "tasks.db");

let db;

function getDb() {
  if (db) return db;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0
    )
  `);
  return db;
}

function listTasks(database) {
  return database
    .prepare("SELECT id, text, done FROM tasks ORDER BY id")
    .all()
    .map((row) => ({ id: row.id, text: row.text, done: !!row.done }));
}

export async function GET() {
  return Response.json(listTasks(getDb()));
}

export async function POST(request) {
  const { text } = await request.json();
  if (!text || !text.trim()) {
    return Response.json({ error: "text required" }, { status: 400 });
  }
  const database = getDb();
  const tasks = database.transaction((trimmed) => {
    database.prepare("INSERT INTO tasks (text) VALUES (?)").run(trimmed);
    return listTasks(database);
  })(text.trim());
  return Response.json(tasks);
}

export async function PATCH(request) {
  const { id } = await request.json();
  const database = getDb();
  database.prepare("UPDATE tasks SET done = NOT done WHERE id = ?").run(id);
  return Response.json(listTasks(database));
}
