// Import useSortable to make the Todo draggable and sortable
import { useSortable } from "@dnd-kit/sortable";
// Import CSS helper for applying drag-and-drop movement
import { CSS } from "@dnd-kit/utilities";
import { useState } from "react";
// Import Todo and Priority types
import type { Todo, Priority } from "../types/todo";
import { PrioritySelect } from "./PrioritySelect";
import { SubtaskList } from "./SubtaskList";

// Props required by the TodoItem component
interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;  // Function to mark the Todo as completed/uncompleted
  onDelete: (id: string) => void;  // Function to delete the Todo
  onPriorityChange: (id: string, priority: Priority) => void; // Function to change Todo priority
  onAddSubtask: (todoId: string, title: string) => void;   // Function to add a new subtask
  onToggleSubtask: (todoId: string, subtaskId: string) => void; // Function to complete/uncomplete a subtask
  onDeleteSubtask: (todoId: string, subtaskId: string) => void; // Function to delete a subtask
}

export function TodoItem({
  todo,
  onToggle,
  onDelete,
  onPriorityChange,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
}: TodoItemProps) {
  const [expanded, setExpanded] = useState(false);

  // useSortable wires this element up as a draggable + droppable sortable
 
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: todo.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const subtaskCount = todo.subtasks?.length ?? 0;
  const doneCount = todo.subtasks?.filter((s) => s.completed).length ?? 0;

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border border-slate-200 bg-white shadow-sm ${isDragging ? "opacity-50" : ""}`}
    >
      <div className="flex items-center gap-3 px-3 py-2">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-slate-300 hover:text-slate-500 touch-none px-0.5"
          aria-label={`Reorder "${todo.title}"`}
          title="Drag to reorder"
        >
          ⠿
        </button>

        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-400"
          aria-label={`Mark "${todo.title}" as ${todo.completed ? "not completed" : "completed"}`}
        />

        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="flex-1 flex items-center gap-2 text-left"
          aria-expanded={expanded}
        >
          <span className={`text-sm ${todo.completed ? "line-through text-slate-400" : "text-slate-800"}`}>
            {todo.title}
          </span>
          {subtaskCount > 0 && (
            <span className="text-xs text-slate-400">
              {doneCount}/{subtaskCount}
            </span>
          )}
            {/* Show arrow when subtasks exist */}
          {subtaskCount > 0 && (
            <span className="text-xs text-slate-500">{expanded ? "▲" : "▼"}</span>
          )}
        </button>

        <PrioritySelect value={todo.priority} onChange={(priority) => onPriorityChange(todo.id, priority)} />

        <button
          type="button"
          onClick={() => onDelete(todo.id)}
          className="text-slate-400 hover:text-rose-600 text-sm px-1"
          aria-label={`Delete "${todo.title}"`}
          title="Delete"
        >
          ✕
        </button>
      </div>
{/* Show subtasks only when the Todo is expanded */}
      {expanded && (
        <div className="border-t border-slate-100 px-3 py-2 pl-11">
          <SubtaskList
            todoId={todo.id}
            subtasks={todo.subtasks ?? []}
            onAdd={onAddSubtask}
            onToggle={onToggleSubtask}
            onDelete={onDeleteSubtask}
          />
        </div>
      )}
    </li>
  );
}
