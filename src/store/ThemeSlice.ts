// import { createSlice, PayloadAction } from "@reduxjs/toolkit";
// import AsyncStorage from "@react-native-async-storage/async-storage";

// interface ThemeState {
//   isDarkMode: boolean;
// }

// const getStoredTheme = async (): Promise<boolean> => {
//   const theme = await AsyncStorage.getItem("darkMode");
//   return theme === "true"; 
// };

// const initialState: ThemeState = {
//   isDarkMode: false, // Default mode
// };

// const themeSlice = createSlice({
//   name: "theme",
//   initialState,
//   reducers: {
//     toggleTheme: (state) => {
//       state.isDarkMode = !state.isDarkMode;
//       AsyncStorage.setItem("darkMode", state.isDarkMode.toString()); // Store theme in AsyncStorage
//     },
//     setTheme: (state, action: PayloadAction<boolean>) => {
//       state.isDarkMode = action.payload;
//     },
//   },
// });

// export const { toggleTheme, setTheme } = themeSlice.actions;
// export const themeReducer = themeSlice.reducer;

import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ThemeState {
  isDarkMode: boolean;
}

const initialState: ThemeState = {
  isDarkMode: false, // Default to light mode
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.isDarkMode = !state.isDarkMode;
    },
    setTheme: (state, action: PayloadAction<boolean>) => {
      state.isDarkMode = action.payload;
    },
  },
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export const themeReducer = themeSlice.reducer;