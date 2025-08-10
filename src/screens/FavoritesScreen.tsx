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
  StatusBar,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { StorageService } from '../services/storage';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { NotificationService } from '../services/notifications';
import { City, Country } from '../types';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';

const { width } = Dimensions.get('window');

type FavoriteItem = {
  type: 'country' | 'city';
  data: Country | City;
};

export const FavoritesScreen: React.FC = () => {
  const [favoriteItems, setFavoriteItems] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const heartAnimRefs = useRef<Animated.Value[]>([]);
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const [countries, cities] = await Promise.all([
        StorageService.getFavorites(),
        StorageService.getFavoriteCities(),
      ]);
      
      const items: FavoriteItem[] = [
        ...countries.map(country => ({ type: 'country' as const, data: country })),
        ...cities.map(city => ({ type: 'city' as const, data: city }))
      ];
      
      setFavoriteItems(items);
      heartAnimRefs.current = items.map(() => new Animated.Value(1));
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
    setLoading(false);
  };

  const removeFavorite = async (item: FavoriteItem, idx: number) => {
    try {
      if (item.type === 'country') {
        const country = item.data as Country;
        await StorageService.removeFromFavorites(country.cca3);
      } else {
        const city = item.data as City;
        await StorageService.removeCityFromFavorites(city);
      }
      await loadFavorites();
      
      // Animate heart pop
      const anim = heartAnimRefs.current[idx];
      if (anim) {
        Animated.sequence([
          Animated.timing(anim, { toValue: 1.5, duration: 120, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 1, duration: 120, useNativeDriver: true }),
        ]).start();
      }
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  const renderCountry = (country: Country, index: number) => {
    const heartAnim = heartAnimRefs.current[index] || new Animated.Value(1);
    return (
      <View style={styles.countryCard}>
        <View style={styles.countryHeader}>
          <View style={styles.countryInfo}>
            <Text style={styles.countryName}>{country.name.common}</Text>
            <Text style={styles.countryRegion}>{country.region}</Text>
            {country.population && (
              <Text style={styles.countryPopulation}>
                {country.population.toLocaleString()} people
              </Text>
            )}
          </View>
          <TouchableOpacity 
            style={styles.favoriteButton}
            onPress={() => removeFavorite({ type: 'country', data: country }, index)}
          >
            <Animated.View style={[styles.heartContainer, { transform: [{ scale: heartAnim }] }]}>
              <Icon name="favorite" size={24} color="#FF3B30" />
            </Animated.View>
          </TouchableOpacity>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('CountryDetail', { country })}
          >
            <Icon name="info" size={20} color="#007AFF" />
            <Text style={styles.actionButtonText}>Details</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('Map', { 
              city: undefined,
              countryName: country.name.common 
            })}
          >
            <Icon name="map" size={20} color="#007AFF" />
            <Text style={styles.actionButtonText}>Map</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderCity = (city: City, index: number) => {
    const heartAnim = heartAnimRefs.current[index] || new Animated.Value(1);
    return (
      <View style={styles.cityCard}>
        <View style={styles.cityHeader}>
          <View style={styles.cityInfo}>
            <View style={styles.cityNameContainer}>
              <Text style={styles.cityName}>{city.name}</Text>
              {city.isCapital && (
                <View style={styles.capitalBadge}>
                  <Text style={styles.capitalText}>Capital</Text>
                </View>
              )}
            </View>
            <Text style={styles.cityCountry}>{city.country}</Text>
            {city.population && (
              <Text style={styles.cityPopulation}>
                {city.population.toLocaleString()} people
              </Text>
            )}
          </View>
          <TouchableOpacity 
            style={styles.favoriteButton}
            onPress={() => removeFavorite({ type: 'city', data: city }, index)}
          >
            <Animated.View style={[styles.heartContainer, { transform: [{ scale: heartAnim }] }]}>
              <Icon name="favorite" size={24} color="#FF3B30" />
            </Animated.View>
          </TouchableOpacity>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('Map', { 
              city: city, 
              countryName: city.country 
            })}
          >
            <Icon name="map" size={20} color="#007AFF" />
            <Text style={styles.actionButtonText}>Map</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => NotificationService.showCityNotification(city)}
          >
            <Icon name="notifications" size={20} color="#FF9500" />
            <Text style={styles.actionButtonText}>Notify</Text>
          </TouchableOpacity>
        </View>

        {city.weather ? (
          <View style={styles.weatherCard}>
            <View style={styles.weatherHeader}>
              <Text style={styles.weatherTitle}>Current Weather</Text>
            </View>
            <View style={styles.weatherContent}>
              <View style={styles.weatherMain}>
                {city.weather.icon && (
                  <Image source={{ uri: `https:${city.weather.icon}` }} style={styles.weatherIcon} />
                )}
                <View style={styles.weatherInfo}>
                  <Text style={styles.weatherTemp}>{city.weather.temperature}°C</Text>
                  <Text style={styles.weatherCondition}>{city.weather.condition}</Text>
                </View>
              </View>
              <View style={styles.weatherDetails}>
                <View style={styles.weatherDetail}>
                  <Icon name="air" size={16} color="#8E8E93" />
                  <Text style={styles.weatherDetailText}>{city.weather.windSpeed} kph</Text>
                </View>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.weatherCard}>
            <View style={styles.weatherHeader}>
              <Text style={styles.weatherTitle}>Weather</Text>
            </View>
            <View style={styles.weatherUnavailable}>
              <Icon name="cloud-off" size={24} color="#C7C7CC" />
              <Text style={styles.weatherUnavailableText}>Weather unavailable</Text>
            </View>
          </View>
        )}
      </View>
    );
  };

  const renderItem = ({ item, index }: { item: FavoriteItem; index: number }) => {
    if (item.type === 'country') {
      return renderCountry(item.data as Country, index);
    } else {
      return renderCity(item.data as City, index);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
        <LoadingSpinner size="large" color="#007AFF" text="Loading favorites..." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      
      {favoriteItems.length > 0 ? (
        <FlatList
          data={favoriteItems}
          keyExtractor={(item) => 
            item.type === 'country' 
              ? `country-${(item.data as Country).cca3}`
              : `city-${(item.data as City).name}-${(item.data as City).country}`
          }
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Icon name="favorite-border" size={80} color="#C7C7CC" />
          <Text style={styles.emptyTitle}>No Favorites</Text>
          <Text style={styles.emptySubtitle}>
            Start exploring countries and add them to your favorites
          </Text>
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
  loadingContainer: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 16,
  },
  list: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  countryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  countryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  countryRegion: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 4,
  },
  countryPopulation: {
    fontSize: 14,
    color: '#8E8E93',
  },
  cityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  cityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  cityInfo: {
    flex: 1,
  },
  cityNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  cityName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginRight: 8,
  },
  capitalBadge: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  capitalText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cityCountry: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 4,
  },
  cityPopulation: {
    fontSize: 14,
    color: '#8E8E93',
  },
  favoriteButton: {
    padding: 8,
  },
  heartContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFE5E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 6,
  },
  weatherCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    overflow: 'hidden',
  },
  weatherHeader: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  weatherTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  weatherContent: {
    padding: 16,
  },
  weatherMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  weatherIcon: {
    width: 48,
    height: 48,
    marginRight: 12,
  },
  weatherInfo: {
    flex: 1,
  },
  weatherTemp: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 2,
  },
  weatherCondition: {
    fontSize: 14,
    color: '#8E8E93',
  },
  weatherDetails: {
    flexDirection: 'row',
  },
  weatherDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  weatherDetailText: {
    fontSize: 14,
    color: '#8E8E93',
    marginLeft: 4,
  },
  weatherUnavailable: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  weatherUnavailableText: {
    fontSize: 14,
    color: '#8E8E93',
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    marginTop: 24,
    marginBottom: 12,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  exploreButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  exploreButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});