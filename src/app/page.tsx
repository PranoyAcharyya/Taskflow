"use client";

import { useAppSelector } from "@/store/hooks";
import { LoginScreen } from "@/components/login-screen";
import { AppShell } from "@/components/app-shell";

export default function Home() {
  const { current, hydrated } = useAppSelector((s) => s.user);

  if (!hydrated) {
    return (
      <div className="grid min-h-dvh place-items-center">
        <div className="size-9 animate-spin rounded-full border-[3px] border-primary/20 border-t-primary" />
      </div>
    );
  }

  return current ? <AppShell user={current} /> : <LoginScreen />;
}
