import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const DB_PATH = path.join(process.cwd(), "data", "tasks.db");

function openDb() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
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

function getDb() {
  if (!globalThis.__tasksSqliteDb) {
    globalThis.__tasksSqliteDb = openDb();
  }
  return globalThis.__tasksSqliteDb;
}

function toTask(row) {
  return { id: row.id, text: row.text, done: !!row.done };
}

function listTasks(db) {
  return db
    .prepare("SELECT id, text, done FROM tasks ORDER BY id")
    .all()
    .map(toTask);
}

export async function GET() {
  return Response.json(listTasks(getDb()));
}

export async function POST(request) {
  const { text } = await request.json();
  if (!text || !text.trim()) {
    return Response.json({ error: "text required" }, { status: 400 });
  }
  const db = getDb();
  const insert = db.transaction((trimmed) => {
    db.prepare("INSERT INTO tasks (text) VALUES (?)").run(trimmed);
    return listTasks(db);
  });
  return Response.json(insert(text.trim()));
}

export async function PATCH(request) {
  const { id } = await request.json();
  const db = getDb();
  db.prepare("UPDATE tasks SET done = NOT done WHERE id = ?").run(id);
  return Response.json(listTasks(db));
}
