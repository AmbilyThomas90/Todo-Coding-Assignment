# Submission notes

## 1. Bugs — root causes and fixes

All three were fixed in `server/src/routes/todos.ts`.

1. **Rapid-add sometimes fails.** `POST /api/todos` built the new row's `id` from
   `String(Math.floor(Date.now() / 1000))` — second-level resolution. Two todos
   created within the same second got the *same* id, and since `id` is the
   primary key, the second `prisma.todo.create()` failed with a unique-constraint
   violation (visible to the client as a 500). Fix: stop generating the id by
   hand and let the schema's existing `id String @id @default(uuid())` default
   generate a guaranteed-unique one.

2. **Delete removes the wrong todo.** `DELETE /api/todos/:id` correctly found the
   clicked todo's position (`index`) in the ordered list, but then deleted
   `ordered[index + 1]` instead of `ordered[index]` — an off-by-one. This is why
   it wasn't "random": deleting any todo except the last one in the list deleted
   its neighbor below it instead, and deleting the last todo did nothing (404,
   since there's no `index + 1`). Fix: delete `ordered[index]`.

3. **Checkbox / priority changes don't stick.** `PATCH /api/todos/:id` had two
   compounding bugs: the `prisma.todo.update()` call wasn't `await`ed (so the
   response didn't wait for the write, and the write became a stray, unchecked
   promise), and the response returned `existing` — the record fetched *before*
   the update — instead of the updated one. The client trusts whatever the
   server returns and writes it straight into state, so the UI reflected the
   pre-update value. Fix: `await` the update and return its result.

## 2. Drag-and-drop

Implemented with **`@dnd-kit`** (`@dnd-kit/core`, `@dnd-kit/sortable`,
`@dnd-kit/utilities`). See the attached presentation
(`dnd-library-comparison.pptx`) for the full comparison against `react-dnd`,
`react-beautiful-dnd`, native HTML5 drag-and-drop, and `react-sortablejs`, and
the reasoning behind the choice.

- `TodoList` owns `DndContext` + `SortableContext`
  (`verticalListSortingStrategy`), with a `PointerSensor` (4px activation
  distance, so ordinary clicks don't start a drag) and a `KeyboardSensor`
  (arrow-key reordering when a handle has focus).
- `TodoItem` calls `useSortable(id)` and spreads the drag `listeners` only onto
  a small grip handle (`⠿`), not the whole row — so dragging never competes
  with clicking the checkbox, the priority select, or the delete button.
- On drop, `arrayMove()` computes the new local order; `App.tsx` applies it to
  state immediately (optimistic), reindexes `order` to `0..n-1`, and persists
  it via the existing `PATCH /api/todos/reorder` endpoint. If the request
  fails, state rolls back to what it was before the drag.
- Order is stored in SQLite via Prisma, so it survives a full page refresh.

## 3. Subtasks — design and assumptions

**Data model.** A new `Subtask` model in `server/prisma/schema.prisma`:
`id`, `title`, `completed`, `order`, and a `todoId` foreign key to `Todo`
(`onDelete: Cascade`, so deleting a todo deletes its subtasks). Kept as a
separate table rather than, e.g., a JSON column on `Todo`, so subtasks get
their own ids, can be queried/ordered independently, and cascade-delete
correctly.

**API.** Nested under `/api/todos/:todoId/subtasks`:
- `POST /` — create a subtask (`{ title }`)
- `PATCH /:subtaskId` — rename and/or toggle (`{ title?, completed? }`)
- `DELETE /:subtaskId`

Every one of these returns the **parent todo** (with its fresh `subtasks`
array attached), not just the subtask — so the client can drop the response
straight into state the same way it already does for the todo endpoints,
without a second round trip. `GET /api/todos` and the existing todo endpoints
were extended to always `include` `subtasks` (ordered by their own `order`
field) so the client never has to fetch them separately.

**Parent/child completion relationship** *(the one genuinely open design call
in the brief — noting the assumption explicitly, as invited)*: completing the
last remaining subtask automatically marks the parent todo completed;
un-completing any subtask on an auto-completed parent reopens it. This is
**one-directional** — manually toggling the parent's own checkbox does *not*
cascade down and complete/reopen its subtasks. I chose this because the
reverse (checking the parent bulk-completes every subtask) felt like it could
silently discard subtask-level progress the user didn't ask to discard,
whereas subtasks driving the parent is the direction most todo apps use and
matches the "checklist-within-a-checklist" framing in the brief.

**UI.** Subtasks are collapsed by default under each todo; clicking the
todo's title expands/collapses them. A `done/total` counter is always visible
next to the title, even collapsed, so progress is visible without expanding.
Inside the expanded panel: a simple checklist with per-subtask checkbox +
delete, and a small inline form to add another.

## 4. Running locally

```bash
npm run setup   # installs both workspaces, runs the Prisma migration
                 # (includes the hand-written add_subtasks migration)
npm run dev      # server on :4000, client on :5173
```

**Note on how this was built:** I worked through this with AI assistance
(explicitly permitted by the brief). `tsc --noEmit` passes clean on the
client. Before submitting, verify locally with `npm run setup && npm run dev`
and click through: both bug-fix repro steps from the brief, drag-and-drop
persisting across a page refresh, and the subtask flow (add / toggle /
delete / cascade delete on parent deletion / parent auto-complete and
reopen).
