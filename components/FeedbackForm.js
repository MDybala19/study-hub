"use client"; // uses state and form events

import { useState } from "react";

// FeedbackForm component: a form with validation.
// The "heading" prop is passed in from the page.
export default function FeedbackForm({ heading }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Form submission event: validate, then show success or error
  function handleSubmit(e) {
    e.preventDefault();

    if (name.trim().length < 3) {
      setError("Name must be at least 3 characters.");
      setSubmitted(false);
    } else if (message.trim().length < 10) {
      setError("Message must be at least 10 characters.");
      setSubmitted(false);
    } else {
      setError("");
      setSubmitted(true);
    }
  }

  // Clear the form and go back to the start
  function handleReset() {
    setName("");
    setMessage("");
    setError("");
    setSubmitted(false);
  }

  // Conditional rendering: show a thank-you screen after success
  if (submitted) {
    return (
      <div className="card">
        <h2>Thank you, {name.trim()}!</h2>
        <p className="positive">Your feedback was submitted.</p>
        <button onClick={handleReset}>Send another</button>
      </div>
    );
  }

  return (
    <div className="card">
      <h2>{heading}</h2>
      <form onSubmit={handleSubmit} className="feedback-form">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
        />
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Your feedback"
          rows={4}
        />
        <button type="submit">Submit</button>
      </form>

      {/* Conditional rendering: error message */}
      {error && <p className="negative">{error}</p>}
    </div>
  );
}