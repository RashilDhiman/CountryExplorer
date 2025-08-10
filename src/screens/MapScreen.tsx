import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { GeocodingService, Coordinates } from '../services/geocoding';
import { LocationService } from '../services/location';
import { City } from '../types';
import { OSMMap } from '../components/OSMMap';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

interface MapScreenProps {
  route: {
    params?: {
      city: City;
      countryName: string;
    };
  };
  navigation: any;
}

export const MapScreen: React.FC<MapScreenProps> = ({ route, navigation }) => {
  const { city, countryName } = route.params || {};
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(null);
  const [locationPermission, setLocationPermission] = useState<boolean>(false);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  useEffect(() => {
    initializeLocation();
    if (city && countryName) {
      loadCityCoordinates();
    } else {
      setLoading(false);
    }
  }, [city, countryName]);

  const initializeLocation = async () => {
    try {
      const hasPermission = await LocationService.requestLocationPermission();
      setLocationPermission(hasPermission);
      
      if (hasPermission) {
        await getCurrentLocation();
      }
    } catch (error) {
      console.error('Error initializing location:', error);
    }
  };

  const getCurrentLocation = async () => {
    if (!locationPermission) {
      Alert.alert(
        'Location Permission Required',
        'Please enable location permissions to use this feature.',
        [{ text: 'OK' }]
      );
      return;
    }

    setIsGettingLocation(true);
    try {
      const userLocation = await LocationService.getCurrentLocation();
      const coords: Coordinates = {
        lat: userLocation.latitude,
        lon: userLocation.longitude,
      };
      setCurrentLocation(coords);
      
      // If no city is selected, center map on user's location
      if (!city) {
        setCoordinates(coords);
      }
    } catch (error) {
      console.error('Error getting current location:', error);
      Alert.alert('Location Error', 'Could not get your current location.');
    } finally {
      setIsGettingLocation(false);
    }
  };

  const loadCityCoordinates = async () => {
    setLoading(true);
    try {
      const coords = await GeocodingService.getCityCoordinates(city!.name, countryName!);
      setCoordinates(coords);
    } catch (error) {
      Alert.alert('Error', 'Failed to load city location');
    } finally {
      setLoading(false);
    }
  };

  const getMapContent = () => {
    if (city && coordinates) {
      return (
        <OSMMap
          latitude={coordinates.lat}
          longitude={coordinates.lon}
          zoom={12}
          style={styles.map}
          showUserLocation={currentLocation !== null}
          userLocation={currentLocation}
        />
      );
    } else if (currentLocation) {
      // Show user's location when no city is selected
      return (
        <OSMMap
          latitude={currentLocation.lat}
          longitude={currentLocation.lon}
          zoom={10}
          style={styles.map}
          showUserLocation={true}
          userLocation={currentLocation}
        />
      );
    } else {
      // World map view
      return (
        <OSMMap
          latitude={0}
          longitude={0}
          zoom={2}
          style={styles.map}
          showUserLocation={false}
        />
      );
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
        <LoadingSpinner size="large" color="#007AFF" text="Loading map..." />
      </View>
    );
  }

  if (city && !coordinates) {
    return (
      <View style={styles.errorContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
        <Icon name="location-off" size={64} color="#C7C7CC" />
        <Text style={styles.errorTitle}>Location Not Found</Text>
        <Text style={styles.errorText}>
          Could not find coordinates for {city.name}
        </Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={loadCityCoordinates}
        >
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      
      {getMapContent()}
      
      {/* My Location Button */}
      <TouchableOpacity 
        style={styles.locationButton}
        onPress={getCurrentLocation}
        disabled={isGettingLocation}
      >
        {isGettingLocation ? (
          <ActivityIndicator size="small" color="#007AFF" />
        ) : (
          <Icon name="my-location" size={24} color="#007AFF" />
        )}
      </TouchableOpacity>
      
      {city && coordinates && (
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <View style={styles.locationIcon}>
              <Icon name="location-on" size={24} color="#007AFF" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.cityName}>{city.name}</Text>
              <Text style={styles.countryName}>{countryName}</Text>
              {city.isCapital && (
                <View style={styles.capitalBadge}>
                  <Text style={styles.capitalText}>Capital City</Text>
                </View>
              )}
            </View>
          </View>
          
          {currentLocation && (
            <View style={styles.distanceInfo}>
              <View style={styles.distanceHeader}>
                <Icon name="straighten" size={20} color="#34C759" />
                <Text style={styles.distanceTitle}>Distance from you</Text>
              </View>
              <Text style={styles.distanceText}>
                {LocationService.formatDistance(
                  LocationService.calculateDistance(
                    currentLocation.lat,
                    currentLocation.lon,
                    coordinates.lat,
                    coordinates.lon
                  )
                )}
              </Text>
            </View>
          )}
          
          {city.weather && (
            <View style={styles.weatherInfo}>
              <View style={styles.weatherHeader}>
                <Icon name="wb-sunny" size={20} color="#FF9500" />
                <Text style={styles.weatherTitle}>Current Weather</Text>
              </View>
              <Text style={styles.weatherText}>
                {city.weather.temperature}°C - {city.weather.condition}
              </Text>
            </View>
          )}
        </View>
      )}

      {!city && currentLocation && (
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <View style={styles.locationIcon}>
              <Icon name="my-location" size={24} color="#34C759" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.cityName}>Your Location</Text>
              <Text style={styles.coordinatesText}>
                {currentLocation.lat.toFixed(4)}, {currentLocation.lon.toFixed(4)}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#8E8E93',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 40,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    marginTop: 24,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  locationButton: {
    position: 'absolute',
    top: 100,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  infoCard: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  locationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  infoContent: {
    flex: 1,
  },
  cityName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  countryName: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 8,
  },
  coordinatesText: {
    fontSize: 14,
    color: '#8E8E93',
    fontFamily: 'monospace',
  },
  capitalBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  capitalText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  distanceInfo: {
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
    paddingTop: 16,
    marginBottom: 16,
  },
  distanceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  distanceTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 8,
  },
  distanceText: {
    fontSize: 16,
    color: '#34C759',
    fontWeight: '600',
  },
  weatherInfo: {
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
    paddingTop: 16,
  },
  weatherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  weatherTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 8,
  },
  weatherText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
}); 