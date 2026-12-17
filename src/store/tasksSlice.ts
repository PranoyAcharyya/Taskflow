import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import type { Priority, Task, TaskStatus } from "./types";

interface TasksState {
  items: Task[];
}

const initialState: TasksState = { items: [] };

function applyStatus(task: Task, status: TaskStatus, now: number) {
  if (task.status === status) return;
  if (task.status === "in_progress" && task.startedAt) {
    task.elapsedMs += Math.max(0, now - task.startedAt);
    task.startedAt = null;
  }
  if (status === "in_progress") task.startedAt = now;
  task.completedAt = status === "completed" ? now : null;
  task.status = status;
}

interface NewTask {
  title: string;
  description: string;
  priority: Priority;
  targetMinutes: number | null;
}

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    hydrateTasks(state, action: PayloadAction<Task[]>) {
      state.items = action.payload;
    },
    addTask: {
      reducer(state, action: PayloadAction<Task>) {
        state.items.unshift(action.payload);
      },
      prepare(input: NewTask) {
        const now = Date.now();
        const task: Task = {
          id: nanoid(),
          ...input,
          status: "todo",
          elapsedMs: 0,
          startedAt: null,
          createdAt: now,
          completedAt: null,
          overdueNotified: false,
        };
        return { payload: task };
      },
    },
    updateTask(
      state,
      action: PayloadAction<{ id: string; changes: Partial<NewTask> }>,
    ) {
      const task = state.items.find((t) => t.id === action.payload.id);
      if (!task) return;
      const { changes } = action.payload;
      // A changed goal re-arms the overdue alert.
      if (
        "targetMinutes" in changes &&
        changes.targetMinutes !== task.targetMinutes
      ) {
        task.overdueNotified = false;
      }
      Object.assign(task, changes);
    },
    moveTask: {
      reducer(
        state,
        action: PayloadAction<{ id: string; status: TaskStatus; now: number }>,
      ) {
        const { id, status, now } = action.payload;
        const task = state.items.find((t) => t.id === id);
        if (!task) return;
        // Only one task can run at a time, so pause whatever else is running.
        if (status === "in_progress") {
          for (const other of state.items) {
            if (other.id !== id && other.status === "in_progress") {
              applyStatus(other, "on_hold", now);
            }
          }
        }
        applyStatus(task, status, now);
      },
      prepare(id: string, status: TaskStatus) {
        return { payload: { id, status, now: Date.now() } };
      },
    },
    extendTarget(state, action: PayloadAction<{ id: string; minutes: number }>) {
      const task = state.items.find((t) => t.id === action.payload.id);
      if (!task) return;
      task.targetMinutes = (task.targetMinutes ?? 0) + action.payload.minutes;
      task.overdueNotified = false;
    },
    markOverdue(state, action: PayloadAction<string>) {
      const task = state.items.find((t) => t.id === action.payload);
      if (task) task.overdueNotified = true;
    },
    deleteTask(state, action: PayloadAction<string>) {
      state.items = state.items.filter((t) => t.id !== action.payload);
    },
  },
});

export const {
  hydrateTasks,
  addTask,
  updateTask,
  moveTask,
  extendTarget,
  markOverdue,
  deleteTask,
} = tasksSlice.actions;
export default tasksSlice.reducer;
