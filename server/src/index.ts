import express from "express";
import cors from "cors";
import { todosRouter } from "./routes/todos";// Import Todo routes
import { subtasksRouter } from "./routes/subtasks";// Import Subtask routes

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/todos/:todoId/subtasks", subtasksRouter);// Use Subtask routes
app.use("/api/todos", todosRouter);// Use Todo routes
// Handle server errors
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
