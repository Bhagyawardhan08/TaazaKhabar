import { configureStore } from "@reduxjs/toolkit";
import authReducer  from "./authSlice";
import { languageReducer } from "./languageSlice";
import { themeReducer } from "./ThemeSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    language: languageReducer,
    theme: themeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
