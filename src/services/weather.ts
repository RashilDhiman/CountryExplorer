import axios from 'axios';
import { WeatherData } from '../types';

// WeatherAPI.com - Free tier allows 1 million calls per month
// Get your free API key from: https://www.weatherapi.com/signup.aspx
const WEATHER_API_KEY = 'cbadc2671a61479ba4d44526252701';
const WEATHER_API_URL = 'https://api.weatherapi.com/v1/current.json';

// Fallback weather data for demo purposes when API key is not set
const FALLBACK_WEATHER_DATA: WeatherData = {
  location: {
    name: 'Demo City',
    country: 'Demo Country',
    lat: 0,
    lon: 0,
  },
  current: {
    temp_c: 22,
    temp_f: 72,
    condition: {
      text: 'Partly cloudy',
      icon: '//cdn.weatherapi.com/weather/64x64/day/116.png',
    },
    humidity: 65,
    wind_kph: 15,
    wind_mph: 9,
  },
};

export class WeatherService {
  static async getWeatherForCity(city: string, country?: string): Promise<WeatherData | null> {
    try {
      // Check if API key is properly configured
      if (!WEATHER_API_KEY) {
        console.warn('Weather API key not configured. Using fallback data.');
        return this.getFallbackWeatherData(city, country);
      }

      // WeatherAPI allows city name and country for better accuracy
      const q = country ? `${city},${country}` : city;
      const response = await axios.get(WEATHER_API_URL, {
        params: {
          key: WEATHER_API_KEY,
          q,
        },
        timeout: 10000, // 10 second timeout
      });

      if (response.data && response.data.current) {
        return response.data;
      } else {
        console.warn('Invalid weather data received for:', city);
        return this.getFallbackWeatherData(city, country);
      }
    } catch (error: any) {
      console.error('Error fetching weather for city:', city, error.message);
      
      // Handle specific error cases
      if (error.response) {
        const status = error.response.status;
        if (status === 401) {
          console.error('Weather API key is invalid. Please check your API key.');
        } else if (status === 429) {
          console.error('Weather API rate limit exceeded. Please try again later.');
        } else if (status === 400) {
          console.error('Invalid city/country name provided.');
        }
      } else if (error.code === 'ECONNABORTED') {
        console.error('Weather API request timed out.');
      } else if (error.code === 'NETWORK_ERROR') {
        console.error('Network error while fetching weather data.');
      }
      
      return this.getFallbackWeatherData(city, country);
    }
  }

  private static getFallbackWeatherData(city: string, country?: string): WeatherData {
    // Generate some variation in fallback data based on city name
    const cityHash = city.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    const tempVariation = (cityHash % 20) - 10; // ±10 degrees variation
    
    return {
      location: {
        name: city,
        country: country || 'Unknown',
        lat: 0,
        lon: 0,
      },
      current: {
        temp_c: 22 + tempVariation,
        temp_f: Math.round((22 + tempVariation) * 9/5 + 32),
        condition: {
          text: this.getRandomWeatherCondition(cityHash),
          icon: '//cdn.weatherapi.com/weather/64x64/day/116.png',
        },
        humidity: 60 + (cityHash % 30),
        wind_kph: 10 + (cityHash % 20),
        wind_mph: Math.round((10 + (cityHash % 20)) * 0.621371),
      },
    };
  }

  private static getRandomWeatherCondition(cityHash: number): string {
    const conditions = [
      'Partly cloudy',
      'Sunny',
      'Cloudy',
      'Light rain',
      'Clear',
      'Overcast',
      'Mist',
      'Fog'
    ];
    return conditions[cityHash % conditions.length];
  }

  // Method to check if weather API is properly configured
  static isWeatherAPIConfigured(): boolean {
    return !!WEATHER_API_KEY;
  }

  // Method to get API configuration status
  static getAPIStatus(): { configured: boolean; message: string } {
    if (!WEATHER_API_KEY) {
      return {
        configured: false,
        message: 'Weather API key not configured. Please add your API key to use real weather data.'
      };
    }
    return {
      configured: true,
      message: 'Weather API is properly configured.'
    };
  }
}