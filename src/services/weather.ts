import axios from 'axios';
import { WeatherData } from '../types';

const WEATHER_API_KEY = 'demo'; // Replace with your free WeatherAPI key
const WEATHER_API_URL = 'https://api.weatherapi.com/v1/current.json';

export class WeatherService {
  static async getWeatherForCity(city: string, country?: string): Promise<WeatherData | null> {
    try {
      // WeatherAPI allows city name and country for better accuracy
      const q = country ? `${city},${country}` : city;
      const response = await axios.get(WEATHER_API_URL, {
        params: {
          key: WEATHER_API_KEY,
          q,
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching weather for city:', city, error);
      return null;
    }
  }
}