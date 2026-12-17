"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight, BellRing, Building2, GripVertical, Timer, User2, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppDispatch } from "@/store/hooks";
import { login } from "@/store/userSlice";
import type { User } from "@/store/types";

// Fake sign in for now. Swap this for a real API call later.
const fakeLogin = (user: User) =>
  new Promise<User>((resolve) => setTimeout(() => resolve(user), 700));

const FEATURES = [
  { icon: GripVertical, text: "Drag cards between To Do, In Progress, On Hold and Completed" },
  { icon: Timer, text: "Live timers that pause and resume as you move work around" },
  { icon: BellRing, text: "Set a target time and get alerted the moment it runs over" },
];

export function LoginScreen() {
  const dispatch = useAppDispatch();
  const [form, setForm] = useState<User>({ name: "", company: "", department: "" });
  const [touched, setTouched] = useState(false);

  const mutation = useMutation({
    mutationFn: fakeLogin,
    onSuccess: (user) => dispatch(login(user)),
  });

  const set = (k: keyof User) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const invalid = (k: keyof User) => touched && !form[k].trim();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!form.name.trim() || !form.company.trim() || !form.department.trim()) return;
    mutation.mutate({
      name: form.name.trim(),
      company: form.company.trim(),
      department: form.department.trim(),
    });
  }

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-[#06121c] p-12 dark:border-r dark:border-border text-white lg:flex lg:flex-col lg:justify-between">
        <div className="relative flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-2xl bg-primary">
            <Timer className="size-6" />
          </div>
          <span className="text-xl font-semibold tracking-tight">TaskFlow</span>
        </div>
        <div className="relative max-w-md">
          <h1 className="text-4xl leading-tight font-semibold">
            Finish work on time, not just on paper.
          </h1>
          <p className="mt-4 text-white/80">
            A calm board for your daily tasks with built in timers and goals that keep you honest.
          </p>
          <ul className="mt-10 space-y-4">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-xl bg-primary">
                  <Icon className="size-4" />
                </span>
                <span className="text-sm text-white/90">{text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-white/60">Demo mode. Any details will sign you in.</p>
      </section>

      <section className="relative flex items-center justify-center p-6 sm:p-12">
        <ThemeToggle className="absolute top-5 right-5" />
        <form
          onSubmit={submit}
          noValidate
          className="w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-xl shadow-black/5"
        >
          <div className="mb-8">
            <div className="mb-5 grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary lg:hidden">
              <Timer className="size-6" />
            </div>
            <h2 className="text-2xl font-semibold">Welcome back</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tell us who you are to open your workspace.
            </p>
          </div>

          <div className="space-y-5">
            <Field icon={User2} id="name" label="Full name" error={invalid("name")}>
              <Input id="name" placeholder="Tanuj Sharma" value={form.name} onChange={set("name")} className="pl-10" autoFocus />
            </Field>
            <Field icon={Building2} id="company" label="Company name" error={invalid("company")}>
              <Input id="company" placeholder="Acme Inc." value={form.company} onChange={set("company")} className="pl-10" />
            </Field>
            <Field icon={Users} id="department" label="Department" error={invalid("department")}>
              <Input id="department" placeholder="Marketing" value={form.department} onChange={set("department")} className="pl-10" />
            </Field>
          </div>

          <Button type="submit" size="lg" className="mt-8 w-full" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <>
                <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Signing in
              </>
            ) : (
              <>
                Continue to workspace <ArrowRight />
              </>
            )}
          </Button>
        </form>
      </section>
    </main>
  );
}

function Field({
  icon: Icon,
  id,
  label,
  error,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  id: string;
  label: string;
  error: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Icon className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        {children}
      </div>
      {error && <p className="text-xs text-destructive">This field is required</p>}
    </div>
  );
}
