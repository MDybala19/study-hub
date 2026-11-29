"use client";

import { useEffect, useState } from "react";
import TaskItem from "./TaskItem";

export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/tasks")
      .then((res) => res.json())
      .then(setTasks);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (text.trim() === "") {
      setError("Please type a task first.");
      return;
    }
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    setTasks(await res.json());
    setText("");
    setError("");
  }

  async function toggleTask(id) {
    const res = await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setTasks(await res.json());
  }

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <div className="card">
      <form onSubmit={handleSubmit} className="task-form">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a task..."
        />
         <button type="submit">Add</button>
      </form>

      {error && <p className="negative">{error}</p>}

      {tasks.length === 0 ? (
        <p>No tasks yet. Add your first one above.</p>
      ) : (
        <>
          <p>
            {doneCount} of {tasks.length} done
            {doneCount === tasks.length && " - all finished!"}
          </p>
          <ul className="task-list">
            {tasks.map((t) => (
              <TaskItem key={t.id} task={t} onToggle={toggleTask} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}