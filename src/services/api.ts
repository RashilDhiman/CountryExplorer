import axios from 'axios';
import { Country, City } from '../types';

const REST_COUNTRIES_API = 'https://restcountries.com/v3.1';

export class CountryAPI {
  static async getAllCountries(): Promise<Country[]> {
    try {
      const response = await axios.get(`${REST_COUNTRIES_API}/all`);
      return response.data;
    } catch (error) {
      console.error('Error fetching all countries:', error);
      throw error;
    }
  }

  static async searchCountries(query: string): Promise<Country[]> {
    try {
      const response = await axios.get(`${REST_COUNTRIES_API}/name/${query}`);
      return response.data;
    } catch (error) {
      console.error('Error searching countries:', error);
      return [];
    }
  }

  static async getCountryByName(name: string): Promise<Country | null> {
    try {
      const response = await axios.get(`${REST_COUNTRIES_API}/name/${name}`);
      return response.data[0] || null;
    } catch (error) {
      console.error('Error fetching country by name:', error);
      return null;
    }
  }

  static async getCountryByCode(code: string): Promise<Country | null> {
    try {
      const response = await axios.get(`${REST_COUNTRIES_API}/alpha/${code}`);
      return response.data[0] || null;
    } catch (error) {
      console.error('Error fetching country by code:', error);
      return null;
    }
  }

  static getMajorCities(country: Country): City[] {
    const cities: City[] = [];
    
    // Add capital cities
    if (country.capital && country.capital.length > 0) {
      country.capital.forEach(capital => {
        cities.push({
          name: capital,
          country: country.name.common,
          isCapital: true
        });
      });
    }

    // Add some major cities based on region
    const majorCitiesByRegion: Record<string, string[]> = {
      'Europe': ['London', 'Paris', 'Berlin', 'Madrid', 'Rome', 'Amsterdam', 'Vienna', 'Prague'],
      'Asia': ['Tokyo', 'Beijing', 'Seoul', 'Bangkok', 'Singapore', 'Mumbai', 'Delhi', 'Jakarta'],
      'Americas': ['New York', 'Los Angeles', 'Chicago', 'Toronto', 'Mexico City', 'São Paulo', 'Buenos Aires'],
      'Africa': ['Cairo', 'Lagos', 'Nairobi', 'Johannesburg', 'Casablanca', 'Addis Ababa'],
      'Oceania': ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Auckland', 'Wellington']
    };

    const regionCities = majorCitiesByRegion[country.region] || [];
    regionCities.forEach(city => {
      cities.push({
        name: city,
        country: country.name.common,
        isCapital: false
      });
    });

    return cities.slice(0, 10); // Limit to 10 cities
  }
} 