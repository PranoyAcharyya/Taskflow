import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { User } from "./types";

interface UserState {
  current: User | null;
  /** False until localStorage has been read on the client. */
  hydrated: boolean;
}

const initialState: UserState = { current: null, hydrated: false };

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    login(state, action: PayloadAction<User>) {
      state.current = action.payload;
    },
    logout(state) {
      state.current = null;
    },
    hydrateUser(state, action: PayloadAction<User | null>) {
      state.current = action.payload;
      state.hydrated = true;
    },
  },
});

export const { login, logout, hydrateUser } = userSlice.actions;
export default userSlice.reducer;
