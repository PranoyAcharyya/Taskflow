"use client";

import { useEffect } from "react";
import { useAppDispatch, useAppStore } from "@/store/hooks";
import { markOverdue } from "@/store/tasksSlice";
import { pushNotification } from "@/store/notificationsSlice";
import { elapsedOf } from "@/store/types";
import { formatMinutes } from "@/lib/utils";

function beep() {
  try {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new Ctx();
    const tone = (freq: number, start: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.2, ctx.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + 0.28);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + 0.3);
    };
    tone(880, 0);
    tone(660, 0.18);
    setTimeout(() => ctx.close(), 800);
  } catch {
    /* audio blocked until the user interacts, ignore */
  }
}

/** Watches running tasks and fires one alert when a task passes its target. */
export function OverdueWatcher() {
  const store = useAppStore();
  const dispatch = useAppDispatch();

  useEffect(() => {
    const check = () => {
      const now = Date.now();
      let fired = false;
      for (const t of store.getState().tasks.items) {
        if (
          t.status === "in_progress" &&
          t.targetMinutes &&
          !t.overdueNotified &&
          elapsedOf(t, now) >= t.targetMinutes * 60_000
        ) {
          dispatch(markOverdue(t.id));
          dispatch(
            pushNotification({
              taskId: t.id,
              taskTitle: t.title,
              message: `You passed your ${formatMinutes(t.targetMinutes)} target.`,
            }),
          );
          fired = true;
        }
      }
      if (fired) beep();
    };
    check();
    const id = setInterval(check, 1000);
    return () => clearInterval(id);
  }, [store, dispatch]);

  return null;
}
