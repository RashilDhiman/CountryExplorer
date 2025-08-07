import axios from 'axios';

export interface Coordinates {
  lat: number;
  lon: number;
}

const NOMINATIM_API = 'https://nominatim.openstreetmap.org/search';

export class GeocodingService {
  static async getCityCoordinates(city: string, country?: string): Promise<Coordinates | null> {
    try {
      const query = country ? `${city}, ${country}` : city;
      const response = await axios.get(NOMINATIM_API, {
        params: {
          q: query,
          format: 'json',
          limit: 1,
          addressdetails: 1,
        },
        headers: {
          'User-Agent': 'CountryExplorer/1.0',
        },
      });

      if (response.data && response.data.length > 0) {
        const result = response.data[0];
        return {
          lat: parseFloat(result.lat),
          lon: parseFloat(result.lon),
        };
      }
      return null;
    } catch (error) {
      console.error('Error geocoding city:', city, error);
      return null;
    }
  }

  static async getCoordinatesForCities(cities: string[], country?: string): Promise<{ [city: string]: Coordinates }> {
    const coordinates: { [city: string]: Coordinates } = {};
    
    await Promise.all(
      cities.map(async (city) => {
        const coords = await this.getCityCoordinates(city, country);
        if (coords) {
          coordinates[city] = coords;
        }
      })
    );

    return coordinates;
  }
} 