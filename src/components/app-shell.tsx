"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCircle2,
  ListTodo,
  LogOut,
  Plus,
  Search,
  Timer,
  Trash2,
  Zap,
} from "lucide-react";
import { Board } from "@/components/board";
import { NotificationCenter } from "@/components/notification-center";
import { OverdueWatcher } from "@/components/overdue-watcher";
import { TaskDialog } from "@/components/task-dialog";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { clearNotifications, markAllRead } from "@/store/notificationsSlice";
import { logout } from "@/store/userSlice";
import { elapsedOf, type Task, type User } from "@/store/types";
import { useNow } from "@/hooks/use-now";
import { cn, initials } from "@/lib/utils";

function formatHM(ms: number) {
  const m = Math.floor(ms / 60000);
  const h = Math.floor(m / 60);
  return h ? `${h}h ${m % 60}m` : `${m}m`;
}

export function AppShell({ user }: { user: User }) {
  const dispatch = useAppDispatch();
  const tasks = useAppSelector((s) => s.tasks.items);
  const notifications = useAppSelector((s) => s.notifications.items);
  const now = useNow(1000);

  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState("all");
  const [dialog, setDialog] = useState<{ open: boolean; task: Task | null }>({
    open: false,
    task: null,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter(
      (t) =>
        (priority === "all" || t.priority === priority) &&
        (!q ||
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)),
    );
  }, [tasks, query, priority]);

  const overdueCount = tasks.filter(
    (t) =>
      t.status !== "completed" &&
      t.targetMinutes &&
      elapsedOf(t, now) > t.targetMinutes * 60_000,
  ).length;
  const stats = [
    { label: "Total tasks", value: tasks.length, icon: ListTodo, tone: "text-foreground bg-foreground/10" },
    { label: "Time tracked", value: formatHM(tasks.reduce((sum, t) => sum + elapsedOf(t, now), 0)), icon: Timer, tone: "text-primary bg-primary/10" },
    { label: "In progress", value: tasks.filter((t) => t.status === "in_progress").length, icon: Zap, tone: "text-primary bg-primary/10" },
    { label: "Over target", value: overdueCount, icon: AlertTriangle, tone: "text-red-600 bg-red-500/10" },
    { label: "Completed", value: tasks.filter((t) => t.status === "completed").length, icon: CheckCircle2, tone: "text-primary bg-primary/10" },
  ];

  const unread = notifications.filter((n) => !n.read).length;
  const openNew = () => setDialog({ open: true, task: null });
  const openEdit = (task: Task) => setDialog({ open: true, task });

  return (
    <div className="min-h-dvh">
      <OverdueWatcher />
      <NotificationCenter />

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-primary text-white">
              <Timer className="size-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight">TaskFlow</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground md:flex">
              <Building2 className="size-3.5" />
              <span className="font-medium text-foreground">{user.company}</span>
              <span>/</span>
              <span>{user.department}</span>
            </div>

            <ThemeToggle />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="relative" aria-label="Notifications">
                  <Bell />
                  {unread > 0 && (
                    <span className="absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
                      {unread}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <p className="text-sm font-semibold">Notifications</p>
                  {notifications.length > 0 && (
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => dispatch(markAllRead())}>
                        Mark read
                      </Button>
                      <Button size="icon" variant="ghost" className="size-8" aria-label="Clear all" onClick={() => dispatch(clearNotifications())}>
                        <Trash2 />
                      </Button>
                    </div>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto p-1.5">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-8 text-center text-xs text-muted-foreground">
                      You are all caught up.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div key={n.id} className="flex gap-3 rounded-xl px-3 py-2.5 hover:bg-muted/60">
                        <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-border" : "bg-red-500")} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{n.taskTitle}</p>
                          <p className="text-xs text-muted-foreground">{n.message}</p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground/70">
                            {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2.5 rounded-full border border-border bg-card py-1 pr-3 pl-1 transition-colors hover:bg-muted cursor-pointer" aria-label="Account">
                  <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-semibold text-white">
                    {initials(user.name)}
                  </span>
                  <span className="hidden text-sm font-medium sm:block">{user.name.split(" ")[0]}</span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <span className="block text-sm font-semibold text-foreground">{user.name}</span>
                  {user.company} · {user.department}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => dispatch(logout())}>
                  <LogOut /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-4 py-8 sm:px-8">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold sm:text-3xl">
            Hello, {user.name.split(" ")[0]}
          </h1>
          <p className="text-sm text-muted-foreground">
            Drag cards across the board or use the buttons to start, hold and finish work. Only one task runs at a time, so starting a new one holds the current one.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
          {stats.map(({ label, value, icon: Icon, tone }) => (
            <div key={label} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
              <span className={cn("grid size-11 place-items-center rounded-xl", tone)}>
                <Icon className="size-5" />
              </span>
              <div>
                <p className="text-2xl leading-none font-semibold">{value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{label}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks"
              className="pl-10"
            />
          </div>
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger className="sm:w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All priorities</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
          <Button size="lg" className="h-11 sm:ml-auto" onClick={openNew}>
            <Plus /> New task
          </Button>
        </div>

        <Board tasks={filtered} onEdit={openEdit} />
      </main>

      <TaskDialog
        open={dialog.open}
        task={dialog.task}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
      />
    </div>
  );
}
