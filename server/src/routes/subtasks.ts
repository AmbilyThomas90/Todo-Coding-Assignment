import { Router, type Request, type Response } from "express";
import type { Subtask } from "@prisma/client";
import { prisma } from "../db";
import { asyncHandler } from "../asyncHandler";

// Mounted at /api/todos/:todoId/subtasks (see index.ts), so `:todoId` is
// always present on req.params here.
export const subtasksRouter = Router({ mergeParams: true });

const withSubtasks = { subtasks: { orderBy: { order: "asc" as const } } };

// After a subtask's `completed` flag changes, re-derive the parent todo's
// completed state from its subtasks:

// parent's own checkbox is handled entirely by the /api/todos/:id route and
// intentionally does not cascade back down to subtasks.
async function syncParentCompletion(todoId: string) {
  const subtasks = await prisma.subtask.findMany({ where: { todoId } });
  if (subtasks.length === 0) return;

  const allCompleted = subtasks.every((s: Subtask) => s.completed);
  const todo = await prisma.todo.findUnique({ where: { id: todoId } });
  if (!todo) return;

  if (allCompleted && !todo.completed) {
    await prisma.todo.update({ where: { id: todoId }, data: { completed: true } });
  } else if (!allCompleted && todo.completed) {
    await prisma.todo.update({ where: { id: todoId }, data: { completed: false } });
  }
}

// POST /api/todos/:todoId/subtasks — create a subtask, appended to the end.
subtasksRouter.post(
  "/",
  asyncHandler(async (req: Request, res: Response) => {
    const { todoId } = req.params;
    const { title } = req.body ?? {};

    if (typeof title !== "string" || title.trim().length === 0) {
      return res.status(400).json({ error: "title is required" });
    }

    const todo = await prisma.todo.findUnique({ where: { id: todoId } });
    if (!todo) {
      return res.status(404).json({ error: "todo not found" });
    }

    const last = await prisma.subtask.findFirst({ where: { todoId }, orderBy: { order: "desc" } });
    const nextOrder = last ? last.order + 1 : 0;

    await prisma.subtask.create({
      data: { title: title.trim(), order: nextOrder, todoId },
    });

    // Adding a new (incomplete) subtask to a previously "fully done" parent
    // should reopen it, same as un-checking any other subtask would.
    await syncParentCompletion(todoId);

    const updatedTodo = await prisma.todo.findUnique({ where: { id: todoId }, include: withSubtasks });
    res.status(201).json(updatedTodo);
  })
);

// PATCH /api/todos/:todoId/subtasks/:subtaskId — rename and/or toggle.
subtasksRouter.patch(
  "/:subtaskId",
  asyncHandler(async (req: Request, res: Response) => {
    const { todoId, subtaskId } = req.params;
    const { title, completed } = req.body ?? {};

    const existing = await prisma.subtask.findUnique({ where: { id: subtaskId } });
    if (!existing || existing.todoId !== todoId) {
      return res.status(404).json({ error: "subtask not found" });
    }

    await prisma.subtask.update({
      where: { id: subtaskId },
      data: {
        ...(title !== undefined ? { title } : {}),
        ...(completed !== undefined ? { completed } : {}),
      },
    });

    if (completed !== undefined) {
      await syncParentCompletion(todoId);
    }

    const updatedTodo = await prisma.todo.findUnique({ where: { id: todoId }, include: withSubtasks });
    res.json(updatedTodo);
  })
);

// DELETE /api/todos/:todoId/subtasks/:subtaskId
subtasksRouter.delete(
  "/:subtaskId",
  asyncHandler(async (req: Request, res: Response) => {
    const { todoId, subtaskId } = req.params;

    const existing = await prisma.subtask.findUnique({ where: { id: subtaskId } });
    if (!existing || existing.todoId !== todoId) {
      return res.status(404).json({ error: "subtask not found" });
    }

    await prisma.subtask.delete({ where: { id: subtaskId } });
    await syncParentCompletion(todoId);

    const updatedTodo = await prisma.todo.findUnique({ where: { id: todoId }, include: withSubtasks });
    res.json(updatedTodo);
  })
);
