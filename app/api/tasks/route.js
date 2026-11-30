import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const dir = path.join(process.cwd(), "data");
fs.mkdirSync(dir, { recursive: true });
const db = new Database(path.join(dir, "tasks.db"));
db.pragma("journal_mode = WAL");
db.exec(`CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0
)`);

const all = () =>
  db
    .prepare("SELECT id, text, done FROM tasks ORDER BY id")
    .all()
    .map((t) => ({ ...t, done: Boolean(t.done) }));

export async function GET() {
  return Response.json(all());
}

export async function POST(request) {
  const { text } = await request.json();
  if (!text || !text.trim()) {
    return Response.json({ error: "text required" }, { status: 400 });
  }
  db.transaction(() => {
    db.prepare("INSERT INTO tasks (text) VALUES (?)").run(text.trim());
  })();
  return Response.json(all());
}

export async function PATCH(request) {
  const { id } = await request.json();
  db.prepare("UPDATE tasks SET done = 1 - done WHERE id = ?").run(id);
  return Response.json(all());
}