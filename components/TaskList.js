"use client"; 

import { useState } from "react";
import TaskItem from "./TaskItem";

// TaskList component: owns the list of tasks and the input text.
export default function TaskList(){
    const [tasks, setTasks] = useState([]);
    const [text, setText] = useState("");
    const [error, setError] = useState("");

    // Form submission event: add a new task
    function handleSubmit(e){
        e.preventDefault(); // stop the page from reloading

        if(text.trim()=== ""){
            setError("Please type a task first.");
            return;
        }
        setTasks([...tasks, { id: Date.now(), text: text.trim(), done: false}]);
        setText("");
        setError("");
    }
    // Flip the "done" value of one task
    function toggleTask(id){
      setTasks(
        tasks.map((t) => (t.id === id ? {...t, done: !t.done } : t))

      ); 
    }
    const doneCount = tasks.filter((t) => t.done).length;

    return (
    <div className="card">
        <form onSubmit={handleSubmit} className="task-form">
          {/* onChange keeps the input text in state */} 
          <input
          type="text" 
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add a task..."
          />
          <button type="submit">Add</button>
        </form>
            

        {/* Conditional rendering: error message */}
        {error && <p className="negative">{error}</p>}

        {/* Conditional rendering: empty list vs. the list */}


        {/* Conditional rendering: empty list vs. the list */}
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