export interface Country {
  name: {
    common: string;
    official: string;
  };
  capital: string[];
  region: string;
  subregion: string;
  population: number;
  flags: {
    png: string;
    svg: string;
  };
  currencies: Record<string, {
    name: string;
    symbol: string;
  }>;
  languages: Record<string, string>;
  cca2: string;
  cca3: string;
  ccn3: string;
}

export interface City {
  name: string;
  country: string;
  population?: number;
  isCapital: boolean;
  weather?: {
    temperature: number;
    condition: string;
    windSpeed: number;
    icon?: string;
  };
  coordinates?: {
    lat: number;
    lon: number;
  };
  distanceFromUser?: number;
}

export interface SearchHistory {
  country: Country;
  timestamp: number;
}

export interface WeatherData {
  location: {
    name: string;
    country: string;
    lat: number;
    lon: number;
  };
  current: {
    temp_c: number;
    temp_f: number;
    condition: {
      text: string;
      icon: string;
    };
    humidity: number;
    wind_kph: number;
    wind_mph: number;
  };
}

export interface UserLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export type Theme = 'light' | 'dark';

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  shadow: string;
  accent: string;
  error: string;
  success: string;
  warning: string;
} 