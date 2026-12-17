"use client";

import { AlarmClockOff, BellRing, CheckCheck, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { dismissToast } from "@/store/notificationsSlice";
import { extendTarget, moveTask } from "@/store/tasksSlice";

/** Floating alerts that appear when a task goes over its target time. */
export function NotificationCenter() {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector((s) =>
    s.notifications.items.filter((n) => n.toastVisible),
  );
  const tasks = useAppSelector((s) => s.tasks.items);

  return (
    <div
      aria-live="assertive"
      className="pointer-events-none fixed top-4 right-4 z-[70] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3"
    >
      {toasts.map((n) => {
        const task = tasks.find((t) => t.id === n.taskId);
        return (
          <div
            key={n.id}
            role="alert"
            className="pointer-events-auto overflow-hidden rounded-2xl border border-red-500/40 bg-card shadow-2xl shadow-red-500/10 animate-in slide-in-from-right-8 fade-in duration-300"
          >
            <div className="h-1 bg-red-500" />
            <div className="p-4">
              <div className="flex items-start gap-3">
                <span className="overdue-pulse grid size-10 shrink-0 place-items-center rounded-xl bg-red-500/10 text-red-600">
                  <BellRing className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-red-600">Time is up</p>
                  <p className="mt-0.5 truncate text-sm font-medium">{n.taskTitle}</p>
                  <p className="text-xs text-muted-foreground">{n.message}</p>
                </div>
                <button
                  onClick={() => dispatch(dismissToast(n.id))}
                  className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-muted cursor-pointer"
                  aria-label="Dismiss notification"
                >
                  <X className="size-4" />
                </button>
              </div>
              {task && task.status !== "completed" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="soft"
                    onClick={() => {
                      dispatch(extendTarget({ id: task.id, minutes: 15 }));
                      dispatch(dismissToast(n.id));
                    }}
                  >
                    <Plus /> 15 min
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      dispatch(moveTask(task.id, "on_hold"));
                      dispatch(dismissToast(n.id));
                    }}
                  >
                    <AlarmClockOff /> Hold
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      dispatch(moveTask(task.id, "completed"));
                      dispatch(dismissToast(n.id));
                    }}
                  >
                    <CheckCheck /> Complete
                  </Button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
