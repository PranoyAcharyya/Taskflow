"use client";

import { useEffect, useState } from "react";
import { Provider } from "react-redux";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { makeStore, STORAGE_KEY, type AppStore } from "@/store";
import { hydrateUser } from "@/store/userSlice";
import { hydrateTasks } from "@/store/tasksSlice";
import { hydrateNotifications } from "@/store/notificationsSlice";

export function Providers({ children }: { children: React.ReactNode }) {
  const [store] = useState<AppStore>(() => makeStore());
  const [queryClient] = useState(() => new QueryClient());

  useEffect(() => {
    // Load saved state once on the client.
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        store.dispatch(hydrateTasks(saved.tasks ?? []));
        store.dispatch(hydrateNotifications(saved.notifications ?? []));
        store.dispatch(hydrateUser(saved.user ?? null));
      } else {
        store.dispatch(hydrateUser(null));
      }
    } catch {
      store.dispatch(hydrateUser(null));
    }

    // Persist every change after hydration.
    return store.subscribe(() => {
      const s = store.getState();
      if (!s.user.hydrated) return;
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            user: s.user.current,
            tasks: s.tasks.items,
            notifications: s.notifications.items,
          }),
        );
      } catch {
        /* storage full or blocked, ignore */
      }
    });
  }, [store]);

  return (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  );
}
