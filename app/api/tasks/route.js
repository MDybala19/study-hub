import { promises as fs } from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const FILE = path.join(process.cwd(), "data", "tasks.json");

async function readTasks() {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

async function writeTasks(tasks) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(tasks, null, 2));
}

export async function GET() {
  return Response.json(await readTasks());
}

export async function POST(request) {
  const { text } = await request.json();
  if (!text || !text.trim()) {
    return Response.json({ error: "text required" }, { status: 400 });
  }
  const tasks = await readTasks();
  tasks.push({ id: Date.now(), text: text.trim(), done: false });
  await writeTasks(tasks);
  return Response.json(tasks);
}

export async function PATCH(request) {
  const { id } = await request.json();
  const tasks = await readTasks();
  const next = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  await writeTasks(next);
  return Response.json(next);
}