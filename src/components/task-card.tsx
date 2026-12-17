"use client";

import { useDraggable } from "@dnd-kit/core";
import {
  CheckCircle2,
  Clock,
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Target,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppDispatch } from "@/store/hooks";
import { deleteTask, moveTask } from "@/store/tasksSlice";
import { elapsedOf, type Priority, type Task } from "@/store/types";
import { cn, formatClock, formatMinutes } from "@/lib/utils";

const PRIORITY: Record<Priority, { label: string; variant: "dark" | "default" | "muted" }> = {
  high: { label: "High", variant: "dark" },
  medium: { label: "Medium", variant: "default" },
  low: { label: "Low", variant: "muted" },
};

export function TaskCard({
  task,
  now,
  onEdit,
}: {
  task: Task;
  now: number;
  onEdit: (task: Task) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
  });
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={cn("touch-none outline-none", isDragging && "opacity-30")}
    >
      <TaskCardView task={task} now={now} onEdit={onEdit} />
    </div>
  );
}

export function TaskCardView({
  task,
  now,
  onEdit,
  overlay,
}: {
  task: Task;
  now: number;
  onEdit?: (task: Task) => void;
  overlay?: boolean;
}) {
  const dispatch = useAppDispatch();
  const elapsed = elapsedOf(task, now);
  const targetMs = task.targetMinutes ? task.targetMinutes * 60_000 : null;
  const ratio = targetMs ? elapsed / targetMs : 0;
  const running = task.status === "in_progress";
  const overdue = !!targetMs && task.status !== "completed" && ratio > 1;
  const diffMs = targetMs ? Math.abs(elapsed - targetMs) : 0;
  const move = (s: Task["status"]) => dispatch(moveTask(task.id, s));

  const barColor =
    ratio > 1 ? "bg-red-500" : ratio > 0.8 ? "bg-foreground" : "bg-primary";

  return (
    <article
      className={cn(
        "group cursor-grab rounded-2xl border bg-card p-4 shadow-sm transition-all hover:shadow-md active:cursor-grabbing",
        overdue ? "border-red-400/60 overdue-pulse" : "border-border",
        overlay && "rotate-2 cursor-grabbing shadow-2xl",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Badge variant={PRIORITY[task.priority].variant}>
            {PRIORITY[task.priority].label}
          </Badge>
          <h3 className="mt-2 text-sm leading-snug font-semibold break-words">
            {task.title}
          </h3>
        </div>
        {!overlay && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="-mt-1 -mr-2 size-8 shrink-0 text-muted-foreground"
                aria-label="Task actions"
                onPointerDown={(e) => e.stopPropagation()}
              >
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => onEdit?.(task)}>
                <Pencil /> Edit task
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => dispatch(deleteTask(task.id))}
              >
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {task.description && (
        <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">
          {task.description}
        </p>
      )}

      <div className="mt-4 rounded-xl bg-muted/70 p-3">
        <p className="mb-1 text-[10px] font-medium tracking-wider text-muted-foreground uppercase">
          {task.status === "completed" ? "Total time taken" : "Time taken"}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock
              className={cn(
                "size-4",
                running ? "text-primary" : "text-muted-foreground",
              )}
            />
            <span
              className={cn(
                "tabular text-lg font-semibold tracking-tight",
                overdue && "text-red-600",
              )}
            >
              {formatClock(elapsed)}
            </span>
          </div>
          {running && (
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-primary">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-primary" />
              </span>
              Live
            </span>
          )}
        </div>

        {targetMs ? (
          <>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-border">
              <div
                className={cn("h-full rounded-full transition-all", barColor)}
                style={{ width: `${Math.min(100, ratio * 100)}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <Target className="size-3" /> Goal {formatMinutes(task.targetMinutes!)}
              </span>
              {task.status === "completed" ? (
                <span className={ratio > 1 ? "font-medium text-red-600" : "font-medium text-primary"}>
                  {ratio > 1 ? `${formatClock(diffMs).replace(/^00:/, "")} late` : `${formatClock(diffMs).replace(/^00:/, "")} early`}
                </span>
              ) : overdue ? (
                <span className="font-medium text-red-600">
                  Over by {formatClock(diffMs).replace(/^00:/, "")}
                </span>
              ) : (
                <span>{formatClock(diffMs).replace(/^00:/, "")} left</span>
              )}
            </div>
          </>
        ) : (
          <p className="mt-1.5 text-[11px] text-muted-foreground">No target set</p>
        )}
      </div>

      {!overlay && (
        <div
          className="mt-3 flex gap-2"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {task.status === "todo" && (
            <Button size="sm" className="flex-1" onClick={() => move("in_progress")}>
              <Play /> Start
            </Button>
          )}
          {task.status === "in_progress" && (
            <>
              <Button size="sm" variant="outline" className="flex-1" onClick={() => move("on_hold")}>
                <Pause /> Hold
              </Button>
              <Button size="sm" className="flex-1" onClick={() => move("completed")}>
                <CheckCircle2 /> Done
              </Button>
            </>
          )}
          {task.status === "on_hold" && (
            <>
              <Button size="sm" variant="soft" className="flex-1" onClick={() => move("in_progress")}>
                <Play /> Resume
              </Button>
              <Button size="sm" className="flex-1" onClick={() => move("completed")}>
                <CheckCircle2 /> Done
              </Button>
            </>
          )}
          {task.status === "completed" && (
            <Button size="sm" variant="outline" className="flex-1" onClick={() => move("todo")}>
              <RotateCcw /> Reopen
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
