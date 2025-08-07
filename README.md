# Country Explorer

A React Native app that allows users to explore countries, view live weather data, save favorites, and trigger local notifications.

## Current Features

### 1. Search & View Country Info ✅
- **Search and select a country**: Users can search for countries using the search bar
- **Display major cities**: Shows a list of major cities including the capital
- **Free public API**: Uses the REST Countries API (https://restcountries.com/v3.1)
- **Recent search history**: Maintains a search history allowing re-selection of previously viewed countries

## Features Implemented

### Search Screen
- Real-time country search with API integration
- Search history with timestamp tracking
- Clear history functionality
- Loading states and error handling
- Beautiful UI with country flags and information

### Country Detail Screen
- Comprehensive country information display
- Major cities list (including capital cities)
- Favorite/unfavorite functionality
- Country flags and detailed statistics
- Population, currencies, languages, and region information

### Data Management
- AsyncStorage for persistent search history
- Favorites management with add/remove functionality
- TypeScript interfaces for type safety

## Technical Stack

- **React Native**: 0.80.2
- **TypeScript**: For type safety
- **React Navigation**: For screen navigation
- **Axios**: For API calls
- **AsyncStorage**: For local data persistence
- **REST Countries API**: For country data

## Project Structure

```
src/
├── types/
│   └── index.ts          # TypeScript interfaces
├── services/
│   ├── api.ts           # API service for country data
│   └── storage.ts       # Local storage service
├── screens/
│   ├── SearchScreen.tsx      # Main search interface
│   └── CountryDetailScreen.tsx # Country details view
└── navigation/
    └── AppNavigator.tsx      # Navigation structure
```

## API Integration

The app uses the REST Countries API (https://restcountries.com/v3.1) which provides:
- Complete country data
- Flag images
- Population, capital, region information
- Currencies and languages
- Country codes and official names

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the app:
   ```bash
   # For iOS
   npm run ios
   
   # For Android
   npm run android
   ```

## Next Steps

The following features are planned for implementation:
- Weather data integration
- Local notifications
- Enhanced favorites management
- Offline support
- Advanced filtering and sorting

## Dependencies

- @react-navigation/native: ^6.1.9
- @react-navigation/stack: ^6.3.20
- @react-navigation/bottom-tabs: ^6.5.11
- react-native-screens: ^3.29.0
- react-native-safe-area-context: ^4.9.0
- react-native-vector-icons: ^10.0.3
- @react-native-async-storage/async-storage: ^1.21.0
- axios: ^1.6.7
