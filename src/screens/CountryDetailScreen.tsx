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
  ScrollView,
  StatusBar,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { StackNavigationProp } from '@react-navigation/stack';
import { CountryAPI } from '../services/api';
import { StorageService } from '../services/storage';
import { WeatherService } from '../services/weather';
import { NotificationService } from '../services/notifications';
import { Country, City } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';
import { LoadingSpinner } from '../components/LoadingSpinner';

const { width } = Dimensions.get('window');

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
        <View style={styles.cityHeader}>
          <View style={styles.cityInfo}>
            <View style={styles.cityNameContainer}>
              <Text style={styles.cityName}>{item.name}</Text>
              {item.isCapital && (
                <View style={styles.capitalBadge}>
                  <Text style={styles.capitalText}>Capital</Text>
                </View>
              )}
            </View>
            <Text style={styles.cityCountry}>{item.country}</Text>
            {item.population && (
              <Text style={styles.cityPopulation}>
                {item.population.toLocaleString()} people
              </Text>
            )}
          </View>
          <TouchableOpacity 
            style={styles.favoriteButton}
            onPress={() => toggleCityFavorite(item, index)}
          >
            <Animated.View style={[styles.heartContainer, { transform: [{ scale: heartAnim }] }]}>
              <Icon 
                name={isFav ? "favorite" : "favorite-border"} 
                size={24} 
                color={isFav ? "#FF3B30" : "#C7C7CC"} 
              />
            </Animated.View>
          </TouchableOpacity>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('Map', { 
              city: item, 
              countryName: country.name.common 
            })}
          >
            <Icon name="map" size={20} color="#007AFF" />
            <Text style={styles.actionButtonText}>Map</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => NotificationService.showCityNotification(item)}
          >
            <Icon name="notifications" size={20} color="#FF9500" />
            <Text style={styles.actionButtonText}>Notify</Text>
          </TouchableOpacity>
        </View>

        {item.weather ? (
          <View style={styles.weatherCard}>
            <View style={styles.weatherHeader}>
              <Text style={styles.weatherTitle}>Current Weather</Text>
            </View>
            <View style={styles.weatherContent}>
              <View style={styles.weatherMain}>
                {item.weather.icon && (
                  <Image source={{ uri: `https:${item.weather.icon}` }} style={styles.weatherIcon} />
                )}
                <View style={styles.weatherInfo}>
                  <Text style={styles.weatherTemp}>{item.weather.temperature}°C</Text>
                  <Text style={styles.weatherCondition}>{item.weather.condition}</Text>
                </View>
              </View>
              <View style={styles.weatherDetails}>
                <View style={styles.weatherDetail}>
                  <Icon name="air" size={16} color="#8E8E93" />
                  <Text style={styles.weatherDetailText}>{item.weather.windSpeed} kph</Text>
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
      </Animated.View>
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      
      {/* Header with Flag and Basic Info */}
      <View style={styles.header}>
        <View style={styles.flagContainer}>
          <Image source={{ uri: country.flags.png }} style={styles.flag} />
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.countryName}>{country.name.common}</Text>
          <Text style={styles.officialName}>{country.name.official}</Text>
          <View style={styles.regionContainer}>
            <Icon name="public" size={16} color="#007AFF" />
            <Text style={styles.region}>{country.region}</Text>
          </View>
          {country.subregion && (
            <Text style={styles.subregion}>{country.subregion}</Text>
          )}
        </View>
        <TouchableOpacity
          style={[styles.favoriteButton, isFavorite && styles.favoriteButtonActive]}
          onPress={toggleFavorite}
        >
          <Icon 
            name={isFavorite ? "star" : "star-border"} 
            size={28} 
            color={isFavorite ? "#FFD700" : "#C7C7CC"} 
          />
        </TouchableOpacity>
      </View>

      {/* Country Details */}
      <View style={styles.detailsSection}>
        <View style={styles.sectionHeader}>
          <Icon name="info" size={20} color="#007AFF" />
          <Text style={styles.sectionTitle}>Country Information</Text>
        </View>
        <View style={styles.detailsGrid}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Population</Text>
            <Text style={styles.detailValue}>{formatPopulation(country.population)}</Text>
          </View>
          {country.capital && country.capital.length > 0 && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Capital</Text>
              <Text style={styles.detailValue}>{country.capital.join(', ')}</Text>
            </View>
          )}
          {country.currencies && Object.keys(country.currencies).length > 0 && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Currencies</Text>
              <Text style={styles.detailValue}>{formatCurrencies(country.currencies)}</Text>
            </View>
          )}
          {country.languages && Object.keys(country.languages).length > 0 && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Languages</Text>
              <Text style={styles.detailValue}>{formatLanguages(country.languages)}</Text>
            </View>
          )}
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Country Code</Text>
            <Text style={styles.detailValue}>{country.cca2} / {country.cca3}</Text>
          </View>
        </View>
      </View>

      {/* Major Cities Section */}
      <View style={styles.citiesSection}>
        <View style={styles.sectionHeader}>
          <Icon name="location-city" size={20} color="#007AFF" />
          <Text style={styles.sectionTitle}>Major Cities & Weather</Text>
        </View>
        
        {!WeatherService.isWeatherAPIConfigured() && (
          <View style={styles.apiWarning}>
            <Icon name="warning" size={20} color="#FF9500" />
            <View style={styles.apiWarningContent}>
              <Text style={styles.apiWarningText}>Weather API not configured</Text>
              <Text style={styles.apiWarningSubtext}>
                Using demo weather data. See WEATHER_API_SETUP.md for setup instructions.
              </Text>
            </View>
          </View>
        )}
        
        {loadingWeather ? (
          <View style={styles.loadingContainer}>
            <LoadingSpinner size="large" color="#007AFF" text="Loading weather data..." />
          </View>
        ) : (
          <FlatList
            data={cities}
            keyExtractor={(item) => `${item.name}-${item.country}`}
            renderItem={renderCityItem}
            contentContainerStyle={styles.citiesList}
            scrollEnabled={false}
            nestedScrollEnabled={true}
          />
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  flagContainer: {
    marginRight: 16,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  flag: {
    width: 80,
    height: 60,
  },
  headerInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  officialName: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  regionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  region: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
    marginLeft: 6,
  },
  subregion: {
    fontSize: 14,
    color: '#8E8E93',
  },
  favoriteButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteButtonActive: {
    backgroundColor: '#FFF9C4',
  },
  detailsSection: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
    marginLeft: 8,
  },
  detailsGrid: {
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  detailLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    flex: 1,
  },
  detailValue: {
    fontSize: 16,
    color: '#8E8E93',
    flex: 2,
    textAlign: 'right',
  },
  citiesSection: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 100,
  },
  citiesList: {
    gap: 16,
  },
  cityCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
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
    fontSize: 18,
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
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 4,
  },
  cityPopulation: {
    fontSize: 12,
    color: '#8E8E93',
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
    backgroundColor: '#FFFFFF',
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
  apiWarning: {
    flexDirection: 'row',
    backgroundColor: '#FFF3CD',
    borderColor: '#FFEAA7',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  apiWarningContent: {
    flex: 1,
    marginLeft: 12,
  },
  apiWarningText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#856404',
  },
  apiWarningSubtext: {
    fontSize: 12,
    color: '#856404',
    marginTop: 4,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#8E8E93',
    marginTop: 16,
  },
}); 