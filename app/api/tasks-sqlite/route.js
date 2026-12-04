import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const FILE = path.join(process.cwd(), "data", "tasks.db");

fs.mkdirSync(path.dirname(FILE), { recursive: true });

const db = new Database(FILE);

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    text TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0
  )
`);

function readTasks() {
  return db
    .prepare("SELECT id, text, done FROM tasks ORDER BY id")
    .all()
    .map((row) => ({
      id: row.id,
      text: row.text,
      done: row.done === 1,
    }));
}

const insertTask = db.transaction((text) => {
  db.prepare("INSERT INTO tasks (text, done) VALUES (?, 0)").run(text);
  return readTasks();
});

const flipDone = db.prepare("UPDATE tasks SET done = NOT done WHERE id = ?");

export async function GET() {
  return Response.json(readTasks());
}

export async function POST(request) {
  const { text } = await request.json();
  if (!text || !text.trim()) {
    return Response.json({ error: "text required" }, { status: 400 });
  }
  return Response.json(insertTask(text.trim()));
}

export async function PATCH(request) {
  const { id } = await request.json();
  flipDone.run(id);
  return Response.json(readTasks());
}
