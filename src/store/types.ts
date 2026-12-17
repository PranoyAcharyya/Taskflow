export type TaskStatus = "todo" | "in_progress" | "on_hold" | "completed";
export type Priority = "low" | "medium" | "high";

export interface User {
  name: string;
  company: string;
  department: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  status: TaskStatus;
  /** Expected time goal in minutes. null means no goal. */
  targetMinutes: number | null;
  /** Time already banked from earlier runs, in ms. */
  elapsedMs: number;
  /** Timestamp of the current run, null when the timer is not running. */
  startedAt: number | null;
  createdAt: number;
  completedAt: number | null;
  /** True once the overdue alert has fired for the current target. */
  overdueNotified: boolean;
}

export interface AppNotification {
  id: string;
  taskId: string;
  taskTitle: string;
  message: string;
  createdAt: number;
  /** Whether the popup toast is still on screen. */
  toastVisible: boolean;
  read: boolean;
}

export const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: "todo", label: "To Do" },
  { id: "in_progress", label: "In Progress" },
  { id: "on_hold", label: "On Hold" },
  { id: "completed", label: "Completed" },
];

export function elapsedOf(task: Task, now: number) {
  return task.elapsedMs + (task.startedAt ? Math.max(0, now - task.startedAt) : 0);
}
