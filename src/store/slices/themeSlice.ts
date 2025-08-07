import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Theme, ThemeColors } from '../../types';

interface ThemeState {
  currentTheme: Theme;
  colors: ThemeColors;
}

const lightColors: ThemeColors = {
  primary: '#007AFF',
  secondary: '#5856D6',
  background: '#F2F2F7',
  surface: '#FFFFFF',
  text: '#000000',
  textSecondary: '#8E8E93',
  border: '#C6C6C8',
  shadow: '#000000',
  accent: '#FF9500',
  error: '#FF3B30',
  success: '#34C759',
  warning: '#FFCC02',
};

const darkColors: ThemeColors = {
  primary: '#0A84FF',
  secondary: '#5E5CE6',
  background: '#000000',
  surface: '#1C1C1E',
  text: '#FFFFFF',
  textSecondary: '#8E8E93',
  border: '#38383A',
  shadow: '#000000',
  accent: '#FF9F0A',
  error: '#FF453A',
  success: '#30D158',
  warning: '#FFD60A',
};

const initialState: ThemeState = {
  currentTheme: 'light',
  colors: lightColors,
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.currentTheme = state.currentTheme === 'light' ? 'dark' : 'light';
      state.colors = state.currentTheme === 'light' ? lightColors : darkColors;
    },
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.currentTheme = action.payload;
      state.colors = action.payload === 'light' ? lightColors : darkColors;
    },
  },
});

export const { toggleTheme, setTheme } = themeSlice.actions;
export default themeSlice.reducer; 