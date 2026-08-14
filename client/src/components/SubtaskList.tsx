import { useState, type FormEvent } from "react";
// Import the Subtask type
import type { Subtask } from "../types/todo";
// Props received by the SubtaskList component
interface SubtaskListProps {
  todoId: string;    // ID of the parent Todo
  // List of subtasks belonging to the Todo
  subtasks: Subtask[];
   // Function to add a new subtask
  onAdd: (todoId: string, title: string) => void;
   // Function to mark a subtask as completed or not completed
  onToggle: (todoId: string, subtaskId: string) => void;
   // Function to delete a subtask
  onDelete: (todoId: string, subtaskId: string) => void;
}
// Component for displaying and managing subtasks
export function SubtaskList({ todoId, subtasks, onAdd, onToggle, onDelete }: SubtaskListProps) {
  const [title, setTitle] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd(todoId, trimmed);
    setTitle("");
  };

  return (
    <div className="flex flex-col gap-1.5">
      {subtasks.length === 0 ? (
        <p className="text-xs text-slate-400">No subtasks yet.</p>
      ) : (
        <ul className="flex flex-col gap-1">
          {subtasks.map((subtask) => (
            <li key={subtask.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={subtask.completed}
                onChange={() => onToggle(todoId, subtask.id)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
                aria-label={`Mark subtask "${subtask.title}" as ${subtask.completed ? "not completed" : "completed"}`}
              />
              <span
                className={`flex-1 text-xs ${subtask.completed ? "line-through text-slate-400" : "text-slate-600"}`}
              >
                {subtask.title}
              </span>
              <button
                type="button"
                onClick={() => onDelete(todoId, subtask.id)}
                className="text-slate-300 hover:text-rose-500 text-xs px-1"
                aria-label={`Delete subtask "${subtask.title}"`}
                title="Delete subtask"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2 mt-1">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a subtask…"
          className="flex-1 rounded-md border border-slate-200 px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Add
        </button>
      </form>
    </div>
  );
}
