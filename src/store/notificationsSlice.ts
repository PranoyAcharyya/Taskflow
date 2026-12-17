import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";
import type { AppNotification } from "./types";

interface NotificationsState {
  items: AppNotification[];
}

const initialState: NotificationsState = { items: [] };

const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    hydrateNotifications(state, action: PayloadAction<AppNotification[]>) {
      // Popups never survive a reload, the bell list does.
      state.items = action.payload.map((n) => ({ ...n, toastVisible: false }));
    },
    pushNotification: {
      reducer(state, action: PayloadAction<AppNotification>) {
        state.items.unshift(action.payload);
        state.items = state.items.slice(0, 50);
      },
      prepare(input: { taskId: string; taskTitle: string; message: string }) {
        return {
          payload: {
            id: nanoid(),
            ...input,
            createdAt: Date.now(),
            toastVisible: true,
            read: false,
          } satisfies AppNotification,
        };
      },
    },
    dismissToast(state, action: PayloadAction<string>) {
      const n = state.items.find((i) => i.id === action.payload);
      if (n) {
        n.toastVisible = false;
        n.read = true;
      }
    },
    markAllRead(state) {
      state.items.forEach((n) => {
        n.read = true;
        n.toastVisible = false;
      });
    },
    clearNotifications(state) {
      state.items = [];
    },
  },
});

export const {
  hydrateNotifications,
  pushNotification,
  dismissToast,
  markAllRead,
  clearNotifications,
} = notificationsSlice.actions;
export default notificationsSlice.reducer;
