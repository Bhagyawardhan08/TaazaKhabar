// import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// interface AuthState {
//   user: string | null;
//   role: 'media_reporter' | 'visitor';
// }

// const authInitialState: AuthState = {
//   user: null,
//   role: 'visitor',
// };

// const authSlice = createSlice({
//   name: 'auth',
//   initialState: authInitialState,
//   reducers: {
//     setRole: (state: AuthState, action: PayloadAction<'media_reporter' | 'visitor'>) => {
//       state.role = action.payload;
//     },
//     setUser: (state: AuthState, action: PayloadAction<string | null>) => {
//       state.user = action.payload;
//     },
//   },
// });

// export const { setUser, setRole } = authSlice.actions;
// export const authReducer = authSlice.reducer;

// // import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// // interface AuthState {
// //   user: string | null;
// //   role: 'media_reporter' | 'visitor';
// // }

// // const authInitialState: AuthState = {
// //   user: null,
// //   role: 'visitor',
// // };

// // const authSlice = createSlice({
// //   name: 'auth',
// //   initialState: authInitialState,
// //   reducers: {
// //     setRole: (state: AuthState, action: PayloadAction<'media_reporter' | 'visitor'>) => {
// //       state.role = action.payload;
// //     },
// //     setUser: (state: AuthState, action: PayloadAction<string | null>) => {
// //       state.user = action.payload;
// //     },
// //     // Add a reset action to clear persisted state
// //     resetAuth: () => authInitialState,
// //   },
// // });

// // export const { setUser, setRole, resetAuth } = authSlice.actions;
// // export const authReducer = authSlice.reducer;



// src/store/authSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserData {
  email: string | null;
  name: string | null;
  uid: string | null;
}

interface AuthState {
  user: UserData | null;
  isAuthenticated: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<UserData>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    clearUser: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
});

export const { setUser, clearUser } = authSlice.actions;
export default authSlice.reducer;