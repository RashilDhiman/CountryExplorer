import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { TouchableOpacity, Text } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { SearchScreen } from '../screens/SearchScreen';
import { CountryDetailScreen } from '../screens/CountryDetailScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { MapScreen } from '../screens/MapScreen';

export type RootStackParamList = {
  Search: undefined;
  CountryDetail: {
    country: any;
  };
  Favorites: undefined;
  Map: {
    city: any;
    countryName: string;
  };
};

type SearchScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Search'>;

const Stack = createStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Search"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
            color: '#FFFFFF',
          },
        }}
      >
        <Stack.Screen
          name="Search"
          component={SearchScreen}
          options={({ navigation }) => ({
            title: 'Country Explorer',
            headerRight: () => (
              <TouchableOpacity
                style={{ marginRight: 16 }}
                onPress={() => navigation.navigate('Favorites')}
              >
                <Text style={{ fontSize: 22, color: '#FFFFFF' }}>❤️</Text>
              </TouchableOpacity>
            ),
          })}
        />
        <Stack.Screen
          name="CountryDetail"
          component={CountryDetailScreen}
          options={({ route }) => ({
            title: route.params?.country?.name?.common || 'Country Details',
          })}
        />
        <Stack.Screen
          name="Favorites"
          component={FavoritesScreen}
          options={{ title: 'Favorite Cities' }}
        />
        <Stack.Screen
          name="Map"
          component={MapScreen}
          options={({ route }) => ({
            title: `${route.params?.city?.name || 'City'} Map`,
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

 