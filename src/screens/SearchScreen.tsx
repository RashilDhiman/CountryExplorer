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
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { CountryAPI } from '../services/api';
import { StorageService } from '../services/storage';
import { Country, SearchHistory } from '../types';
import { useAppSelector } from '../hooks/useAppDispatch';
import { AnimatedButton } from '../components/AnimatedButton';
import { RootStackParamList } from '../navigation/AppNavigator';

interface SearchScreenProps {
  navigation: StackNavigationProp<RootStackParamList, 'Search'>;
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

  const renderCountryItem = ({ item }: { item: Country }) => (
    <AnimatedButton
      title={item.name.common}
      onPress={() => handleCountrySelect(item)}
      style={[styles.countryItem, { backgroundColor: colors.surface }]}
      textStyle={[styles.countryText, { color: colors.text }]}
      icon="🏳️"
    />
  );

  const renderHistoryItem = ({ item }: { item: SearchHistory }) => (
    <AnimatedButton
      title={item.country.name.common}
      onPress={() => handleCountrySelect(item.country)}
      style={[styles.historyItem, { backgroundColor: colors.surface }]}
      textStyle={[styles.historyText, { color: colors.textSecondary }]}
      icon="🕒"
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.searchContainer, { backgroundColor: colors.surface }]}>
        <TextInput
          style={[styles.searchInput, { color: colors.text, borderColor: colors.border }]}
          placeholder="Search countries..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {loading && <ActivityIndicator size="small" color={colors.primary} />}
      </View>

      {showHistory && searchHistory.length > 0 && (
        <View style={styles.historySection}>
          <View style={styles.historyHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Recent Searches
            </Text>
            <TouchableOpacity onPress={clearSearchHistory}>
              <Text style={[styles.clearButton, { color: colors.error }]}>Clear</Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={searchHistory}
            keyExtractor={(item) => `${item.country.cca3}-${item.timestamp}`}
            renderItem={renderHistoryItem}
            style={styles.historyList}
          />
        </View>
      )}

      {!showHistory && (
        <FlatList
          data={searchResults}
          keyExtractor={(item) => item.cca3}
          renderItem={renderCountryItem}
          style={styles.resultsList}
          ListEmptyComponent={
            searchQuery.length > 0 && !loading ? (
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No countries found
              </Text>
            ) : null
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
  },
  historySection: {
    flex: 1,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  clearButton: {
    fontSize: 14,
    fontWeight: '600',
  },
  historyList: {
    flex: 1,
  },
  historyItem: {
    marginBottom: 8,
    borderRadius: 8,
  },
  historyText: {
    fontSize: 14,
  },
  resultsList: {
    flex: 1,
  },
  countryItem: {
    marginBottom: 8,
    borderRadius: 8,
  },
  countryText: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 16,
    marginTop: 32,
  },
}); 