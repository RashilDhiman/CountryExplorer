import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { StorageService } from '../services/storage';
import { NotificationService } from '../services/notifications';
import { City } from '../types';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

export const FavoritesScreen: React.FC = () => {
  const [favoriteCities, setFavoriteCities] = useState<City[]>([]);
  const [loading, setLoading] = useState(true);
  const heartAnimRefs = useRef<Animated.Value[]>([]);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    const cities = await StorageService.getFavoriteCities();
    setFavoriteCities(cities);
    heartAnimRefs.current = cities.map(() => new Animated.Value(1));
    setLoading(false);
  };

  const removeFavorite = async (city: City, idx: number) => {
    await StorageService.removeCityFromFavorites(city);
    await loadFavorites();
    // Animate heart pop
    const anim = heartAnimRefs.current[idx];
    if (anim) {
      Animated.sequence([
        Animated.timing(anim, { toValue: 1.5, duration: 120, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 1, duration: 120, useNativeDriver: true }),
      ]).start();
    }
  };

  const renderCity = ({ item, index }: { item: City; index: number }) => {
    const heartAnim = heartAnimRefs.current[index] || new Animated.Value(1);
    return (
      <View style={styles.cityCard}>
        <View style={styles.cityInfo}>
          <Text style={styles.cityName}>{item.name}{item.isCapital && <Text style={styles.capitalBadge}> (Capital)</Text>}</Text>
          <Text style={styles.cityCountry}>{item.country}</Text>
          {item.population && <Text style={styles.cityPopulation}>Population: {item.population.toLocaleString()}</Text>}
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={() => removeFavorite(item, index)}>
            <Animated.Text style={[styles.heart, { transform: [{ scale: heartAnim }] }, styles.heartActive]}>❤️</Animated.Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.mapButton}
            onPress={() => navigation.navigate('Map', { 
              city: item, 
              countryName: item.country 
            })}
          >
            <Text style={styles.mapButtonText}>🗺️</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.notificationButton}
            onPress={() => NotificationService.showCityNotification(item)}
          >
            <Text style={styles.notificationButtonText}>🔔</Text>
          </TouchableOpacity>
        </View>
        {item.weather ? (
          <View style={styles.weatherCard}>
            <View style={styles.weatherRow}>
              {item.weather.icon && <Image source={{ uri: `https:${item.weather.icon}` }} style={styles.weatherIcon} />}
              <Text style={styles.weatherTemp}>{item.weather.temperature}°C</Text>
            </View>
            <Text style={styles.weatherCondition}>{item.weather.condition}</Text>
            <Text style={styles.weatherWind}>Wind: {item.weather.windSpeed} kph</Text>
          </View>
        ) : (
          <View style={styles.weatherCard}>
            <Text style={styles.weatherCondition}>Weather unavailable</Text>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 40 }} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Favorite Cities</Text>
      <FlatList
        data={favoriteCities}
        keyExtractor={(item) => `${item.name}-${item.country}`}
        renderItem={renderCity}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text style={styles.empty}>No favorite cities yet.</Text>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingTop: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  cityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    marginVertical: 6,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  cityInfo: {
    flex: 2,
  },
  cityName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  capitalBadge: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  cityCountry: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  cityPopulation: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  heart: {
    fontSize: 28,
    marginBottom: 8,
    alignSelf: 'center',
  },
  heartActive: {
    color: '#FF3366',
    textShadowColor: '#FFB6C1',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  mapButton: {
    marginLeft: 8,
    padding: 4,
  },
  mapButtonText: {
    fontSize: 24,
  },
  notificationButton: {
    marginLeft: 8,
    padding: 4,
  },
  notificationButtonText: {
    fontSize: 20,
  },
  weatherCard: {
    flex: 1.2,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    marginLeft: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  weatherRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  weatherIcon: {
    width: 32,
    height: 32,
    marginRight: 8,
  },
  weatherTemp: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  weatherCondition: {
    fontSize: 14,
    color: '#333',
    marginTop: 2,
    textAlign: 'center',
  },
  weatherWind: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    textAlign: 'center',
  },
  empty: {
    fontSize: 16,
    color: '#999',
    textAlign: 'center',
    marginTop: 40,
  },
});