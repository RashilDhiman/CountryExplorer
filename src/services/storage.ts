import AsyncStorage from '@react-native-async-storage/async-storage';
import { Country, SearchHistory, City } from '../types';

const SEARCH_HISTORY_KEY = 'search_history';
const FAVORITES_KEY = 'favorites';
const FAVORITE_CITIES_KEY = 'favorite_cities';

export class StorageService {
  // Search History Methods
  static async getSearchHistory(): Promise<SearchHistory[]> {
    try {
      const history = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Error getting search history:', error);
      return [];
    }
  }

  static async addToSearchHistory(country: Country): Promise<void> {
    try {
      const history = await this.getSearchHistory();
      const newEntry: SearchHistory = {
        country,
        timestamp: Date.now()
      };

      // Remove existing entry if it exists
      const filteredHistory = history.filter(
        entry => entry.country.cca3 !== country.cca3
      );

      // Add new entry at the beginning
      const updatedHistory = [newEntry, ...filteredHistory].slice(0, 10); // Keep only last 10

      await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updatedHistory));
    } catch (error) {
      console.error('Error adding to search history:', error);
    }
  }

  static async clearSearchHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(SEARCH_HISTORY_KEY);
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  }

  // Country Favorites Methods
  static async getFavorites(): Promise<Country[]> {
    try {
      const favorites = await AsyncStorage.getItem(FAVORITES_KEY);
      return favorites ? JSON.parse(favorites) : [];
    } catch (error) {
      console.error('Error getting favorites:', error);
      return [];
    }
  }

  static async addToFavorites(country: Country): Promise<void> {
    try {
      const favorites = await this.getFavorites();
      const exists = favorites.some(fav => fav.cca3 === country.cca3);
      
      if (!exists) {
        const updatedFavorites = [...favorites, country];
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
      }
    } catch (error) {
      console.error('Error adding to favorites:', error);
    }
  }

  static async removeFromFavorites(countryCode: string): Promise<void> {
    try {
      const favorites = await this.getFavorites();
      const updatedFavorites = favorites.filter(fav => fav.cca3 !== countryCode);
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
    } catch (error) {
      console.error('Error removing from favorites:', error);
    }
  }

  static async isFavorite(countryCode: string): Promise<boolean> {
    try {
      const favorites = await this.getFavorites();
      return favorites.some(fav => fav.cca3 === countryCode);
    } catch (error) {
      console.error('Error checking favorite status:', error);
      return false;
    }
  }

  // City Favorites Methods
  static async getFavoriteCities(): Promise<City[]> {
    try {
      const cities = await AsyncStorage.getItem(FAVORITE_CITIES_KEY);
      return cities ? JSON.parse(cities) : [];
    } catch (error) {
      console.error('Error getting favorite cities:', error);
      return [];
    }
  }

  static async addCityToFavorites(city: City): Promise<void> {
    try {
      const cities = await this.getFavoriteCities();
      const exists = cities.some(
        c => c.name === city.name && c.country === city.country
      );
      if (!exists) {
        const updated = [...cities, city];
        await AsyncStorage.setItem(FAVORITE_CITIES_KEY, JSON.stringify(updated));
      }
    } catch (error) {
      console.error('Error adding city to favorites:', error);
    }
  }

  static async removeCityFromFavorites(city: City): Promise<void> {
    try {
      const cities = await this.getFavoriteCities();
      const updated = cities.filter(
        c => !(c.name === city.name && c.country === city.country)
      );
      await AsyncStorage.setItem(FAVORITE_CITIES_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error removing city from favorites:', error);
    }
  }

  static async isCityFavorite(city: City): Promise<boolean> {
    try {
      const cities = await this.getFavoriteCities();
      return cities.some(
        c => c.name === city.name && c.country === city.country
      );
    } catch (error) {
      console.error('Error checking city favorite status:', error);
      return false;
    }
  }
} 