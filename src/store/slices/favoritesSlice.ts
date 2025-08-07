import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Country, City } from '../../types';
import { StorageService } from '../../services/storage';

interface FavoritesState {
  countries: Country[];
  cities: City[];
  isLoading: boolean;
  error: string | null;
}

const initialState: FavoritesState = {
  countries: [],
  cities: [],
  isLoading: false,
  error: null,
};

// Async thunks
export const loadFavorites = createAsyncThunk(
  'favorites/loadFavorites',
  async () => {
    const [countries, cities] = await Promise.all([
      StorageService.getFavorites(),
      StorageService.getFavoriteCities(),
    ]);
    return { countries, cities };
  }
);

export const addCountryToFavorites = createAsyncThunk(
  'favorites/addCountry',
  async (country: Country) => {
    await StorageService.addToFavorites(country);
    return country;
  }
);

export const removeCountryFromFavorites = createAsyncThunk(
  'favorites/removeCountry',
  async (countryCode: string) => {
    await StorageService.removeFromFavorites(countryCode);
    return countryCode;
  }
);

export const addCityToFavorites = createAsyncThunk(
  'favorites/addCity',
  async (city: City) => {
    await StorageService.addCityToFavorites(city);
    return city;
  }
);

export const removeCityFromFavorites = createAsyncThunk(
  'favorites/removeCity',
  async (city: City) => {
    await StorageService.removeCityFromFavorites(city);
    return city;
  }
);

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    clearFavorites: (state) => {
      state.countries = [];
      state.cities = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Load favorites
      .addCase(loadFavorites.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadFavorites.fulfilled, (state, action) => {
        state.isLoading = false;
        state.countries = action.payload.countries;
        state.cities = action.payload.cities;
      })
      .addCase(loadFavorites.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.error.message || 'Failed to load favorites';
      })
      // Add country
      .addCase(addCountryToFavorites.fulfilled, (state, action) => {
        state.countries.push(action.payload);
      })
      // Remove country
      .addCase(removeCountryFromFavorites.fulfilled, (state, action) => {
        state.countries = state.countries.filter(
          (country) => country.cca3 !== action.payload
        );
      })
      // Add city
      .addCase(addCityToFavorites.fulfilled, (state, action) => {
        state.cities.push(action.payload);
      })
      // Remove city
      .addCase(removeCityFromFavorites.fulfilled, (state, action) => {
        state.cities = state.cities.filter(
          (city) => !(city.name === action.payload.name && city.country === action.payload.country)
        );
      });
  },
});

export const { clearFavorites } = favoritesSlice.actions;
export default favoritesSlice.reducer; 