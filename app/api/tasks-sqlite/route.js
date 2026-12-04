import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const FILE = path.join(process.cwd(), "data", "tasks.db");

function openDb() {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const db = new Database(FILE);
  db.pragma("journal_mode = WAL");
  db.pragma("busy_timeout = 5000");
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0
    )
  `);
  return db;
}

const db = openDb();

const selectTasks = db.prepare(
  "SELECT id, text, done FROM tasks ORDER BY id",
);
const insertTask = db.prepare(
  "INSERT INTO tasks (text, done) VALUES (?, 0)",
);
const toggleTask = db.prepare(
  "UPDATE tasks SET done = NOT done WHERE id = ?",
);

function toJson(rows) {
  return rows.map((row) => ({
    id: row.id,
    text: row.text,
    done: Boolean(row.done),
  }));
}

const addTask = db.transaction((text) => {
  insertTask.run(text);
  return toJson(selectTasks.all());
});

export async function GET() {
  return Response.json(toJson(selectTasks.all()));
}

export async function POST(request) {
  const { text } = await request.json();
  if (!text || !text.trim()) {
    return Response.json({ error: "text required" }, { status: 400 });
  }
  return Response.json(addTask(text.trim()));
}

export async function PATCH(request) {
  const { id } = await request.json();
  toggleTask.run(id);
  return Response.json(toJson(selectTasks.all()));
}
