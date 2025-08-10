import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { CountryAPI } from '../services/api';
import { StorageService } from '../services/storage';
import { Country, SearchHistory } from '../types';
import { useAppSelector } from '../hooks/useAppDispatch';
import { AnimatedButton } from '../components/AnimatedButton';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { RootStackParamList } from '../navigation/AppNavigator';

const { width } = Dimensions.get('window');

interface SearchScreenProps {
  navigation: StackNavigationProp<RootStackParamList, 'MainTabs'>;
}

export const SearchScreen: React.FC<SearchScreenProps> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Country[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const fadeAnim = new Animated.Value(1);

  const { colors } = useAppSelector((state) => state.theme);

  useEffect(() => {
    loadSearchHistory();
  }, []);

  useEffect(() => {
    if (searchQuery.length > 0) {
      setShowHistory(false);
      searchCountries();
    } else {
      setShowHistory(true);
      setSearchResults([]);
    }
  }, [searchQuery]);

  const loadSearchHistory = async () => {
    try {
      const history = await StorageService.getSearchHistory();
      setSearchHistory(history);
    } catch (error) {
      console.error('Error loading search history:', error);
    }
  };

  const searchCountries = async () => {
    if (searchQuery.trim().length < 2) return;

    setLoading(true);
    try {
      const results = await CountryAPI.searchCountries(searchQuery);
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching countries:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCountrySelect = async (country: Country) => {
    try {
      await StorageService.addToSearchHistory(country);
      await loadSearchHistory();
      navigation.navigate('CountryDetail', { country });
    } catch (error) {
      console.error('Error adding to search history:', error);
    }
  };

  const clearSearchHistory = async () => {
    try {
      await StorageService.clearSearchHistory();
      setSearchHistory([]);
    } catch (error) {
      console.error('Error clearing search history:', error);
    }
  };

  const renderCountryItem = ({ item, index }: { item: Country; index: number }) => (
    <Animated.View
      style={[
        styles.countryCard,
        {
          opacity: fadeAnim,
          transform: [
            {
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [20, 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.countryItem}
        onPress={() => handleCountrySelect(item)}
        activeOpacity={0.7}
      >
        <View style={styles.countryFlagContainer}>
          <Text style={styles.countryFlag}>🏳️</Text>
        </View>
        <View style={styles.countryInfo}>
          <Text style={styles.countryName}>{item.name.common}</Text>
          <Text style={styles.countryRegion}>{item.region}</Text>
          <Text style={styles.countryPopulation}>
            {item.population.toLocaleString()} people
          </Text>
        </View>
        <Icon name="chevron-right" size={24} color="#C7C7CC" />
      </TouchableOpacity>
    </Animated.View>
  );

  const renderHistoryItem = ({ item }: { item: SearchHistory }) => (
    <TouchableOpacity
      style={styles.historyItem}
      onPress={() => handleCountrySelect(item.country)}
      activeOpacity={0.7}
    >
      <View style={styles.historyIconContainer}>
        <Icon name="history" size={20} color="#007AFF" />
      </View>
      <View style={styles.historyInfo}>
        <Text style={styles.historyText}>{item.country.name.common}</Text>
        <Text style={styles.historyTime}>
          {new Date(item.timestamp).toLocaleDateString()}
        </Text>
      </View>
      <Icon name="chevron-right" size={20} color="#C7C7CC" />
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      
      {/* Search Header */}
      <View style={styles.searchHeader}>
        <View style={styles.searchContainer}>
          <Icon name="search" size={24} color="#8E8E93" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search countries..."
            placeholderTextColor="#8E8E93"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {loading && <LoadingSpinner size="small" color="#007AFF" />}
        </View>
      </View>

      {/* Content */}
      {showHistory && searchHistory.length > 0 && (
        <View style={styles.historySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Searches</Text>
            <TouchableOpacity onPress={clearSearchHistory} style={styles.clearButton}>
              <Text style={styles.clearButtonText}>Clear</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={searchHistory}
            keyExtractor={(item) => `${item.country.cca3}-${item.timestamp}`}
            renderItem={renderHistoryItem}
            style={styles.historyList}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}

      {!showHistory && (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.cca3}
          renderItem={renderCountryItem}
          style={styles.resultsList}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.resultsContainer}
          ListEmptyComponent={
            searchQuery.length > 0 && !loading ? (
              <View style={styles.emptyContainer}>
                <Icon name="search-off" size={64} color="#C7C7CC" />
                <Text style={styles.emptyText}>No countries found</Text>
                <Text style={styles.emptySubtext}>Try a different search term</Text>
              </View>
            ) : null
          }
        />
      )}

      {showHistory && searchHistory.length === 0 && (
        <View style={styles.welcomeContainer}>
          <Icon name="public" size={80} color="#007AFF" />
          <Text style={styles.welcomeTitle}>Welcome to Country Explorer</Text>
          <Text style={styles.welcomeSubtitle}>
            Search for countries to explore their details, cities, and weather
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
  searchHeader: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
    paddingVertical: 4,
  },
  historySection: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000000',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FF3B30',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  historyList: {
    flex: 1,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  historyIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  historyInfo: {
    flex: 1,
  },
  historyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  historyTime: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 2,
  },
  resultsList: {
    flex: 1,
  },
  resultsContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  countryCard: {
    marginBottom: 12,
  },
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  countryFlagContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  countryFlag: {
    fontSize: 24,
  },
  countryInfo: {
    flex: 1,
  },
  countryName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  countryRegion: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 2,
  },
  countryPopulation: {
    fontSize: 14,
    color: '#8E8E93',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#C7C7CC',
    marginTop: 8,
  },
  welcomeContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    marginTop: 24,
    marginBottom: 12,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 24,
  },
}); 