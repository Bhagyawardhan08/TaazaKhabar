import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import i18n from '../utils/i18n';

interface LanguageState {
  language: string;
}

const languageSlice = createSlice({
  name: 'language',
  initialState: { language: i18n.language || 'en' } as LanguageState,
  reducers: {
    setLanguage: (state: LanguageState, action: PayloadAction<string>) => {
      state.language = action.payload;
      i18n.changeLanguage(action.payload);
    },
  },
});

export const { setLanguage } = languageSlice.actions;
export const languageReducer = languageSlice.reducer;