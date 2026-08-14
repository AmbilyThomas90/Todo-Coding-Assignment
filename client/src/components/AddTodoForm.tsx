import { useState, type FormEvent } from "react";
import type { Priority } from "../types/todo";
// Props received by the AddTodoForm component
interface AddTodoFormProps {
  onAdd: (title: string, priority: Priority) => void | Promise<void>;
}
// Component for adding a new Todo
export function AddTodoForm({ onAdd }: AddTodoFormProps) {
  const [title, setTitle] = useState("");
    // Store the selected priority
  const [priority, setPriority] = useState<Priority>("medium");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed || isSubmitting) return;

    setIsSubmitting(true);
    await onAdd(trimmed, priority); // Send the Todo title and priority to the parent component
    setTitle("");
    setPriority("medium");
    setIsSubmitting(false);
  };

  return (
       // Form used to add a new Todo
    <form onSubmit={handleSubmit} className="flex gap-2 mb-6">
      <input
        type="text"
        value={title}
          // Update the title whenever the user types
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs doing?"
        className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
      />
      <select
        value={priority}
          // Update the priority when the user selects an option
        onChange={(e) => setPriority(e.target.value as Priority)}
        className="rounded-lg border border-slate-300 px-2 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        aria-label="New todo priority"
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>
      <button
        type="submit"
        disabled={!title.trim() || isSubmitting}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Add
      </button>
    </form>
  );
}
