"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAppDispatch } from "@/store/hooks";
import { addTask, updateTask } from "@/store/tasksSlice";
import type { Priority, Task } from "@/store/types";
import { cn, formatMinutes } from "@/lib/utils";

const PRESETS = [15, 30, 45, 60, 90, 120];

export function TaskDialog({
  open,
  task,
  onOpenChange,
}: {
  open: boolean;
  task: Task | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {/* Mounted fresh on every open so the form always starts clean */}
        <TaskForm task={task} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function TaskForm({ task, onDone }: { task: Task | null; onDone: () => void }) {
  const dispatch = useAppDispatch();
  const [title, setTitle] = useState(task?.title ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [priority, setPriority] = useState<Priority>(task?.priority ?? "medium");
  const [hours, setHours] = useState(
    task?.targetMinutes ? String(Math.floor(task.targetMinutes / 60)) : "",
  );
  const [minutes, setMinutes] = useState(
    task?.targetMinutes ? String(task.targetMinutes % 60) : "",
  );
  const [error, setError] = useState("");

  const total = (Number(hours) || 0) * 60 + (Number(minutes) || 0);

  function setTotal(t: number) {
    setHours(t >= 60 ? String(Math.floor(t / 60)) : "");
    setMinutes(t % 60 ? String(t % 60) : "");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Please give the task a title");
      return;
    }
    const payload = {
      title: title.trim(),
      description: description.trim(),
      priority,
      targetMinutes: total > 0 ? total : null,
    };
    if (task) dispatch(updateTask({ id: task.id, changes: payload }));
    else dispatch(addTask(payload));
    onDone();
  }

  return (
    <form onSubmit={submit} className="grid gap-5" noValidate>
      <DialogHeader>
        <DialogTitle>{task ? "Edit task" : "New task"}</DialogTitle>
        <DialogDescription>
          {task
            ? "Update the details or move the target time."
            : "Add a task and set how long you expect it to take."}
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          autoFocus
          placeholder="Write the Q4 campaign brief"
          onChange={(e) => {
            setTitle(e.target.value);
            setError("");
          }}
        />
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Notes</Label>
        <Textarea
          id="description"
          value={description}
          placeholder="Anything worth remembering about this task"
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label>Priority</Label>
        <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Target time</Label>
          <span className="text-xs text-muted-foreground">
            {total > 0 ? `Alert after ${formatMinutes(total)}` : "No alert"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <Input
              type="number"
              min={0}
              max={99}
              inputMode="numeric"
              value={hours}
              placeholder="0"
              aria-label="Hours"
              className="pr-12"
              onChange={(e) => setHours(e.target.value)}
            />
            <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-muted-foreground">
              hours
            </span>
          </div>
          <div className="relative">
            <Input
              type="number"
              min={0}
              max={59}
              inputMode="numeric"
              value={minutes}
              placeholder="0"
              aria-label="Minutes"
              className="pr-12"
              onChange={(e) => setMinutes(e.target.value)}
            />
            <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-xs text-muted-foreground">
              mins
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setTotal(p)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                total === p
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border hover:bg-muted",
              )}
            >
              {formatMinutes(p)}
            </button>
          ))}
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit">{task ? "Save changes" : "Add task"}</Button>
      </DialogFooter>
    </form>
  );
}
