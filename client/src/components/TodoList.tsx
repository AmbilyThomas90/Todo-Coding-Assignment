// Import components and tools needed for drag-and-drop
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
// Import sorting-related tools from dnd-kit
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
// Import Todo and Priority types
import type { Priority, Todo } from "../types/todo";
import { TodoItem } from "./TodoItem";
// Props received by the TodoList component
interface TodoListProps {
  todos: Todo[];
  onToggle: (id: string) => void; // Function to complete/uncomplete a Todo
  onDelete: (id: string) => void; // Function to delete a Todo
  onPriorityChange: (id: string, priority: Priority) => void; // Function to change Todo priority
  onReorder: (orderedTodos: Todo[]) => void;// Function to update the Todo order
  onAddSubtask: (todoId: string, title: string) => void; // Function to add a subtask
  onToggleSubtask: (todoId: string, subtaskId: string) => void;// Function to complete/uncomplete a subtask
  onDeleteSubtask: (todoId: string, subtaskId: string) => void;// Function to delete a subtask
}

export function TodoList({
  todos,
  onToggle,
  onDelete,
  onPriorityChange,
  onReorder,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
}: TodoListProps) {
  // PointerSensor with a small activation distance means a plain click
  // (checkbox, priority select, delete button) doesn't accidentally start a
  // drag — the pointer has to move a few pixels first. KeyboardSensor makes
  // the list reorderable with arrow keys when a drag handle has focus.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (todos.length === 0) {
    return <p className="text-sm text-slate-400 text-center py-8">No todos yet — add one above.</p>;
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = todos.findIndex((t) => t.id === active.id);
    const newIndex = todos.findIndex((t) => t.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    onReorder(arrayMove(todos, oldIndex, newIndex));
  };

  return (
     // DndContext provides drag-and-drop functionality
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={todos.map((t) => t.id)} strategy={verticalListSortingStrategy}>
        <ul className="flex flex-col gap-2">
          {todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={onToggle}
              onDelete={onDelete}
              onPriorityChange={onPriorityChange}
              onAddSubtask={onAddSubtask}
              onToggleSubtask={onToggleSubtask}
              onDeleteSubtask={onDeleteSubtask}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
