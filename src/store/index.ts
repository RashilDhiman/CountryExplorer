import { configureStore } from '@reduxjs/toolkit';
import themeReducer from './slices/themeSlice';
import locationReducer from './slices/locationSlice';
import favoritesReducer from './slices/favoritesSlice';

export const store = configureStore({
  reducer: {
    theme: themeReducer,
    location: locationReducer,
    favorites: favoritesReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 