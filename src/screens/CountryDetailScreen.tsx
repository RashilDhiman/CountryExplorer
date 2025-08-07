import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  Alert,
  Animated,
  Easing,
  ActivityIndicator,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CountryAPI } from '../services/api';
import { StorageService } from '../services/storage';
import { WeatherService } from '../services/weather';
import { NotificationService } from '../services/notifications';
import { Country, City } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';

interface CountryDetailScreenProps {
  route: {
    params: {
      country: Country;
    };
  };
  navigation: StackNavigationProp<RootStackParamList, 'CountryDetail'>;
}

export const CountryDetailScreen: React.FC<CountryDetailScreenProps> = ({
  route,
  navigation,
}) => {
  const { country } = route.params;
  const [cities, setCities] = useState<City[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [cityFavorites, setCityFavorites] = useState<{ [key: string]: boolean }>({});
  const heartAnimRefs = useRef<Animated.Value[]>([]);

  // Animation refs for each card
  const animationRefs = useRef<Animated.Value[]>([]);

  useEffect(() => {
    loadCitiesWithWeather();
    checkFavoriteStatus();
  }, [country]);

  useEffect(() => {
    if (cities.length > 0) {
      checkCityFavorites();
      heartAnimRefs.current = cities.map(() => new Animated.Value(1));
    }
  }, [cities]);

  const loadCitiesWithWeather = async () => {
    setLoadingWeather(true);
    const majorCities = CountryAPI.getMajorCities(country);
    // Fetch weather for each city in parallel
    const citiesWithWeather = await Promise.all(
      majorCities.map(async (city) => {
        const weatherData = await WeatherService.getWeatherForCity(city.name, country.name.common);
        if (weatherData && weatherData.current) {
          return {
            ...city,
            weather: {
              temperature: weatherData.current.temp_c,
              condition: weatherData.current.condition.text,
              windSpeed: weatherData.current.wind_kph,
              icon: weatherData.current.condition.icon,
            },
          };
        }
        return city;
      })
    );
    setCities(citiesWithWeather);
    setLoadingWeather(false);
    // Initialize animation refs
    animationRefs.current = citiesWithWeather.map(() => new Animated.Value(0));
    animateCards();
  };

  const animateCards = () => {
    animationRefs.current.forEach((anim, idx) => {
      Animated.timing(anim, {
        toValue: 1,
        duration: 500,
        delay: idx * 120,
        useNativeDriver: true,
        easing: Easing.out(Easing.exp),
      }).start();
    });
  };

  const checkFavoriteStatus = async () => {
    const favorite = await StorageService.isFavorite(country.cca3);
    setIsFavorite(favorite);
  };

  const checkCityFavorites = async () => {
    const favs: { [key: string]: boolean } = {};
    for (const city of cities) {
      favs[cityKey(city)] = await StorageService.isCityFavorite(city);
    }
    setCityFavorites(favs);
  };

  const cityKey = (city: City) => `${city.name}-${city.country}`;

  const toggleCityFavorite = async (city: City, idx: number) => {
    const key = cityKey(city);
    const isFav = cityFavorites[key];
    if (isFav) {
      await StorageService.removeCityFromFavorites(city);
    } else {
      await StorageService.addCityToFavorites(city);
    }
    setCityFavorites((prev) => ({ ...prev, [key]: !isFav }));
    // Animate heart pop
    const anim = heartAnimRefs.current[idx];
    if (anim) {
      Animated.sequence([
        Animated.timing(anim, { toValue: 1.5, duration: 120, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 1, duration: 120, useNativeDriver: true }),
      ]).start();
    }
  };

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await StorageService.removeFromFavorites(country.cca3);
        Alert.alert('Removed', `${country.name.common} removed from favorites`);
      } else {
        await StorageService.addToFavorites(country);
        Alert.alert('Added', `${country.name.common} added to favorites`);
      }
      setIsFavorite(!isFavorite);
    } catch (error) {
      Alert.alert('Error', 'Failed to update favorites');
    }
  };

  const formatPopulation = (population: number) => population.toLocaleString();
  const formatCurrencies = (currencies: Record<string, { name: string; symbol: string }>) =>
    Object.values(currencies).map(currency => `${currency.name} (${currency.symbol})`).join(', ');
  const formatLanguages = (languages: Record<string, string>) => Object.values(languages).join(', ');

  const renderCityItem = ({ item, index }: { item: City; index: number }) => {
    const anim = animationRefs.current[index] || new Animated.Value(1);
    const heartAnim = heartAnimRefs.current[index] || new Animated.Value(1);
    const isFav = cityFavorites[cityKey(item)];
    return (
      <Animated.View
        style={[
          styles.cityCard,
          {
            opacity: anim,
            transform: [
              {
                translateY: anim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [40, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.cityInfo}>
          <Text style={styles.cityName}>
            {item.name}
            {item.isCapital && <Text style={styles.capitalBadge}> (Capital)</Text>}
          </Text>
          <Text style={styles.cityCountry}>{item.country}</Text>
          {item.population && (
            <Text style={styles.cityPopulation}>
              Population: {item.population.toLocaleString()}
            </Text>
          )}
        </View>
        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={() => toggleCityFavorite(item, index)}>
            <Animated.Text
              style={[
                styles.heart,
                { transform: [{ scale: heartAnim }] },
                isFav ? styles.heartActive : null,
              ]}
            >
              {isFav ? '❤️' : '🤍'}
            </Animated.Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.mapButton}
            onPress={() => navigation.navigate('Map', { 
              city: item, 
              countryName: country.name.common 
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
        {/* Weather Card */}
        {item.weather ? (
          <View style={styles.weatherCard}>
            <View style={styles.weatherRow}>
              {item.weather.icon && (
                <Image source={{ uri: `https:${item.weather.icon}` }} style={styles.weatherIcon} />
              )}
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
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header with Flag and Basic Info */}
      <View style={styles.header}>
        <Image source={{ uri: country.flags.png }} style={styles.flag} />
        <View style={styles.headerInfo}>
          <Text style={styles.countryName}>{country.name.common}</Text>
          <Text style={styles.officialName}>{country.name.official}</Text>
          <Text style={styles.region}>{country.region}</Text>
          {country.subregion && (
            <Text style={styles.subregion}>{country.subregion}</Text>
          )}
        </View>
        <TouchableOpacity
          style={[styles.favoriteButton, isFavorite && styles.favoriteButtonActive]}
          onPress={toggleFavorite}
        >
          <Text style={[styles.favoriteButtonText, isFavorite && styles.favoriteButtonTextActive]}>
            {isFavorite ? '★' : '☆'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Country Details */}
      <View style={styles.detailsSection}>
        <Text style={styles.sectionTitle}>Country Information</Text>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Population:</Text>
          <Text style={styles.detailValue}>{formatPopulation(country.population)}</Text>
        </View>
        {country.capital && country.capital.length > 0 && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Capital:</Text>
            <Text style={styles.detailValue}>{country.capital.join(', ')}</Text>
          </View>
        )}
        {country.currencies && Object.keys(country.currencies).length > 0 && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Currencies:</Text>
            <Text style={styles.detailValue}>{formatCurrencies(country.currencies)}</Text>
          </View>
        )}
        {country.languages && Object.keys(country.languages).length > 0 && (
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Languages:</Text>
            <Text style={styles.detailValue}>{formatLanguages(country.languages)}</Text>
          </View>
        )}
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Country Code:</Text>
          <Text style={styles.detailValue}>{country.cca2} / {country.cca3}</Text>
        </View>
      </View>

      {/* Major Cities Section */}
      <View style={styles.citiesSection}>
        <Text style={styles.sectionTitle}>Major Cities & Weather</Text>
        {loadingWeather ? (
          <ActivityIndicator size="large" color="#007AFF" style={{ marginVertical: 32 }} />
        ) : (
          <FlatList
            data={cities}
            keyExtractor={(item) => `${item.name}-${item.country}`}
            renderItem={renderCityItem}
            contentContainerStyle={styles.citiesList}
            scrollEnabled={false}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: 'white',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  flag: {
    width: 80,
    height: 60,
    borderRadius: 8,
    marginRight: 16,
  },
  headerInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  officialName: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  region: {
    fontSize: 16,
    color: '#007AFF',
    marginTop: 4,
  },
  subregion: {
    fontSize: 14,
    color: '#999',
    marginTop: 2,
  },
  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteButtonActive: {
    backgroundColor: '#FFD700',
  },
  favoriteButtonText: {
    fontSize: 20,
    color: '#999',
  },
  favoriteButtonTextActive: {
    color: '#FF8C00',
  },
  detailsSection: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  detailValue: {
    fontSize: 16,
    color: '#666',
    flex: 2,
    textAlign: 'right',
  },
  citiesSection: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  citiesList: {
    paddingTop: 8,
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
}); 