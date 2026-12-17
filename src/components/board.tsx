"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CheckCircle2, CircleDashed, Inbox, PauseCircle, PlayCircle } from "lucide-react";
import { TaskCard, TaskCardView } from "@/components/task-card";
import { useAppDispatch } from "@/store/hooks";
import { moveTask } from "@/store/tasksSlice";
import { COLUMNS, type Task, type TaskStatus } from "@/store/types";
import { useNow } from "@/hooks/use-now";
import { cn } from "@/lib/utils";

const COLUMN_STYLE: Record<
  TaskStatus,
  { icon: React.ComponentType<{ className?: string }>; dot: string; tint: string; empty: string }
> = {
  todo: { icon: CircleDashed, dot: "text-foreground bg-foreground/10", tint: "ring-foreground/30 bg-foreground/5", empty: "Nothing queued. Add a task to get going." },
  in_progress: { icon: PlayCircle, dot: "text-primary bg-primary/10", tint: "ring-primary/50 bg-primary/5", empty: "Drop a card here to start its timer." },
  on_hold: { icon: PauseCircle, dot: "text-foreground bg-foreground/10", tint: "ring-foreground/30 bg-foreground/5", empty: "Paused work waits here." },
  completed: { icon: CheckCircle2, dot: "text-primary bg-primary/10", tint: "ring-primary/50 bg-primary/5", empty: "Finished tasks land here." },
};

export function Board({
  tasks,
  onEdit,
}: {
  tasks: Task[];
  onEdit: (task: Task) => void;
}) {
  const dispatch = useAppDispatch();
  const now = useNow(1000);
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }),
  );

  const active = tasks.find((t) => t.id === activeId) ?? null;

  function onDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
  }
  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    if (!e.over) return;
    const status = e.over.id as TaskStatus;
    const task = tasks.find((t) => t.id === e.active.id);
    if (task && task.status !== status) dispatch(moveTask(task.id, status));
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => (
          <Column
            key={col.id}
            id={col.id}
            label={col.label}
            tasks={tasks
              .filter((t) => t.status === col.id)
              .sort((a, b) =>
                col.id === "completed"
                  ? (b.completedAt ?? 0) - (a.completedAt ?? 0)
                  : b.createdAt - a.createdAt,
              )}
            now={now}
            onEdit={onEdit}
          />
        ))}
      </div>
      <DragOverlay dropAnimation={{ duration: 200 }}>
        {active ? <TaskCardView task={active} now={now} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}

function Column({
  id,
  label,
  tasks,
  now,
  onEdit,
}: {
  id: TaskStatus;
  label: string;
  tasks: Task[];
  now: number;
  onEdit: (task: Task) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const style = COLUMN_STYLE[id];
  const Icon = style.icon;

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "flex min-h-72 flex-col rounded-3xl border border-border/70 bg-card/50 p-3 ring-2 ring-transparent backdrop-blur transition-all",
        isOver && style.tint,
        isOver && "ring-2",
      )}
    >
      <header className="flex items-center justify-between px-2 pt-1 pb-3">
        <div className="flex items-center gap-2.5">
          <span className={cn("grid size-8 place-items-center rounded-xl", style.dot)}>
            <Icon className="size-4" />
          </span>
          <h2 className="text-sm font-semibold">{label}</h2>
        </div>
        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
          {tasks.length}
        </span>
      </header>
      <div className="flex flex-1 flex-col gap-3">
        {tasks.map((t) => (
          <TaskCard key={t.id} task={t} now={now} onEdit={onEdit} />
        ))}
        {tasks.length === 0 && (
          <div className="grid flex-1 place-items-center rounded-2xl border border-dashed border-border px-4 py-10 text-center">
            <div>
              <Inbox className="mx-auto mb-2 size-5 text-muted-foreground/60" />
              <p className="text-xs text-muted-foreground">{style.empty}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
