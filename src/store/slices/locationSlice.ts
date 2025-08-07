import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserLocation } from '../../types';

interface LocationState {
  userLocation: UserLocation | null;
  isLoading: boolean;
  error: string | null;
  hasPermission: boolean;
}

const initialState: LocationState = {
  userLocation: null,
  isLoading: false,
  error: null,
  hasPermission: false,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setUserLocation: (state, action: PayloadAction<UserLocation>) => {
      state.userLocation = action.payload;
      state.error = null;
    },
    setLocationLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setLocationError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    setLocationPermission: (state, action: PayloadAction<boolean>) => {
      state.hasPermission = action.payload;
    },
    clearLocation: (state) => {
      state.userLocation = null;
      state.error = null;
    },
  },
});

export const {
  setUserLocation,
  setLocationLoading,
  setLocationError,
  setLocationPermission,
  clearLocation,
} = locationSlice.actions;

export default locationSlice.reducer; 