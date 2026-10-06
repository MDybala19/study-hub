"use client"; // needed because this component uses state and click events

import { useState } from "react";

// Counter component: manages its own count with useState.
// The "title" prop is passed in from the page that uses it.
export default function Counter({ title }) {
  const [count, setCount] = useState(0);

  return (
    <div className="card">
      <h2>{title}</h2>
      <p className="count">{count}</p>

      <div className="buttons">
        {/* Each onClick handler updates the state */}
        <button onClick={() => setCount(count - 1)}>-</button>
        <button onClick={() => setCount(0)}>Reset</button>
        <button onClick={() => setCount(count + 1)}>+</button>
      </div>

      {/* Conditional rendering: the message depends on the count */}
      {count > 0 && <p className="positive">Positive number</p>}
      {count < 0 && <p className="negative">Negative number</p>}
      {count === 0 && <p>Press + or - to start.</p>}
    </div>
  );
}