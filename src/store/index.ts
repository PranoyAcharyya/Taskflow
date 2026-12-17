import { configureStore } from "@reduxjs/toolkit";
import userReducer from "./userSlice";
import tasksReducer from "./tasksSlice";
import notificationsReducer from "./notificationsSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      user: userReducer,
      tasks: tasksReducer,
      notifications: notificationsReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

export const STORAGE_KEY = "taskflow:v1";
