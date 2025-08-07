import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { GeocodingService, Coordinates } from '../services/geocoding';
import { City } from '../types';

interface MapScreenProps {
  route: {
    params: {
      city: City;
      countryName: string;
    };
  };
  navigation: any;
}

export const MapScreen: React.FC<MapScreenProps> = ({ route, navigation }) => {
  const { city, countryName } = route.params;
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCityCoordinates();
  }, [city]);

  const loadCityCoordinates = async () => {
    setLoading(true);
    try {
      const coords = await GeocodingService.getCityCoordinates(city.name, countryName);
      setCoordinates(coords);
    } catch (error) {
      Alert.alert('Error', 'Failed to load city location');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading map...</Text>
      </View>
    );
  }

  if (!coordinates) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Location not found for {city.name}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: coordinates.lat,
          longitude: coordinates.lon,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
      >
        <Marker
          coordinate={{
            latitude: coordinates.lat,
            longitude: coordinates.lon,
          }}
          title={city.name}
          description={`${city.name}, ${countryName}`}
          pinColor={city.isCapital ? '#FFD700' : '#007AFF'}
        />
      </MapView>
      <View style={styles.infoCard}>
        <Text style={styles.cityName}>{city.name}</Text>
        <Text style={styles.countryName}>{countryName}</Text>
        {city.isCapital && <Text style={styles.capitalBadge}>Capital City</Text>}
        {city.weather && (
          <View style={styles.weatherInfo}>
            <Text style={styles.weatherText}>
              {city.weather.temperature}°C - {city.weather.condition}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  infoCard: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  cityName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  countryName: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  capitalBadge: {
    fontSize: 14,
    color: '#FFD700',
    fontWeight: 'bold',
    marginTop: 4,
  },
  weatherInfo: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  weatherText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
}); 