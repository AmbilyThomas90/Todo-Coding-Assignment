import type { Priority, Todo, Subtask } from "../types/todo";
// Base URL of the API.
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";
// T means the type of data we expect back from the server.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  // Check if the request failed
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
 // DELETE requests may return status 204.
  // 204 means "success, but no data to return".
  if (res.status === 204) {
    return undefined as T;
  }
  // Convert the server response from JSON to JavaScript data
  return res.json() as Promise<T>;
}
// Get all todos from the backend
export function fetchTodos(): Promise<Todo[]> {
  return request<Todo[]>("/todos");
}
// Create a new todo
export function createTodo(title: string, priority?: Priority): Promise<Todo> {
  return request<Todo>("/todos", {
    method: "POST",
    body: JSON.stringify({ title, priority }),
  });
}
// Update an existing todo
export function updateTodo(
  id: string,
  patch: Partial<Pick<Todo, "title" | "completed" | "priority">>
): Promise<Todo> {
    // PATCH /todos/:id
  return request<Todo>(`/todos/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),   // Send only the fields that need to be changed
  });
}
// Delete a todo
export function deleteTodo(id: string): Promise<void> {
    // DELETE /todos/:id
  return request<void>(`/todos/${id}`, { method: "DELETE" });
}
  // DELETE /todos/:id
export function reorderTodos(items: { id: string; order: number }[]): Promise<Todo[]> {
  return request<Todo[]>("/todos/reorder", {
    method: "PATCH",
    body: JSON.stringify({ items }),
  });
}

/*
 * SUBTASK FUNCTIONS
 * These functions are used to create, update and delete subtasks.
 on.
 */
// Create a new subtask inside a todo
export function createSubtask(todoId: string, title: string): Promise<Todo> {
    // POST /todos/:todoId/subtasks
  return request<Todo>(`/todos/${todoId}/subtasks`, {
    method: "POST",
    body: JSON.stringify({ title }),   // Send the subtask title to the backend
  });
}
// Update an existing subtask
export function updateSubtask(
  todoId: string,
  subtaskId: string,
  patch: Partial<Pick<Subtask, "title" | "completed">>
): Promise<Todo> {
  
  return request<Todo>(`/todos/${todoId}/subtasks/${subtaskId}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}
// Delete a subtask
export function deleteSubtask(todoId: string, subtaskId: string): Promise<Todo> {
    // DELETE /todos/:todoId/subtasks/:subtaskId
  return request<Todo>(`/todos/${todoId}/subtasks/${subtaskId}`, {
    method: "DELETE",
  });
}
