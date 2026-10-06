// TaskItem component: displays ONE task.
// It receives data and a function through props from TaskList.
export default function TaskItem({ task, onToggle}){
    return (
        <li className={task.done ? "task done" : "task"}>
            <span>{task.text}</span>
            {/* Clicking calls the function that TaskList passed down */}
            <button onClick={() => onToggle(task.id)}>
                {task.done ? "Undo" : "Done"}
            </button>
        </li>
    );
}