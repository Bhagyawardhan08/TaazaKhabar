import React, { createContext, useContext, ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { DefaultTheme, DarkTheme, Theme as NavigationTheme } from '@react-navigation/native';
import { RootState } from '../store/store';

export interface CustomTheme extends NavigationTheme {
  colors: NavigationTheme['colors'] & {
    secondary: string;
  };
}

interface ThemeProviderProps {
  children: ReactNode;
}

const LightTheme: CustomTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#FFFFFF',
    text: '#000000',
    border: '#D3D3D3',
    primary: '#B2384C',
    secondary: '#D3D3D3',
    card: '#FFFFFF',
    notification: '#FF0000',
  },
};

const DarkThemeCustom: CustomTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#000000',
    text: '#FFFFFF',
    border: '#808080',
    primary: '#B2384C',
    secondary: '#D3D3D3',
    card: '#1A1A1A',
    notification: '#FF0000',
  },
};

const ThemeContext = createContext<CustomTheme>(LightTheme);

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const isDarkMode = useSelector((state: RootState) => state.theme.isDarkMode);
  const AppTheme = isDarkMode ? DarkThemeCustom : LightTheme;

  return (
    <ThemeContext.Provider value={AppTheme}>
      {children}
    </ThemeContext.Provider>
  );
};