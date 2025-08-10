# Country Explorer

A comprehensive React Native app that allows users to explore countries, view live weather data, save favorites, get location-based information, and receive local notifications.

## 🌟 Current Features

### 1. Search & View Country Info ✅
- **Search and select a country**: Users can search for countries using the search bar
- **Display major cities**: Shows a list of major cities including the capital
- **Free public API**: Uses the REST Countries API (https://restcountries.com/v3.1)
- **Recent search history**: Maintains a search history allowing re-selection of previously viewed countries

### 2. Weather Integration ✅
- **Live weather data**: Real-time weather information for cities using WeatherAPI.com
- **Temperature display**: Shows current temperature in both Celsius and Fahrenheit
- **Weather conditions**: Displays current weather conditions with icons
- **Humidity and wind**: Additional weather metrics including humidity and wind speed
- **Fallback data**: Graceful fallback when API is unavailable

### 3. Location Services ✅
- **GPS integration**: Uses device GPS to get user's current location
- **Distance calculation**: Calculates distance between user location and cities
- **Permission handling**: Proper permission requests for location access
- **Cross-platform support**: Works on both iOS and Android

### 4. Interactive Maps ✅
- **Interactive map view**: Full-screen map with country and city markers
- **Location-based display**: Shows user location and city distances
- **Map navigation**: Seamless navigation between map and detail views

### 5. Favorites Management ✅
- **Save favorite countries**: Add/remove countries to favorites list
- **Persistent storage**: Favorites are saved locally using AsyncStorage
- **Favorites screen**: Dedicated screen to view and manage favorites
- **Quick access**: Easy access to favorite countries

### 6. Local Notifications ✅
- **Push notifications**: Local notifications for city information
- **Scheduled notifications**: Ability to schedule notifications for cities
- **Rich notifications**: Include weather data, population, and city details
- **Android channels**: Proper notification channels for Android

### 7. State Management ✅
- **Redux Toolkit**: Centralized state management
- **Persistent state**: State persistence across app sessions
- **Theme management**: Dark/light theme support
- **Location state**: User location state management

## 🏗️ Technical Stack

- **React Native**: 0.80.2
- **TypeScript**: For type safety
- **React Navigation**: For screen navigation (Stack + Bottom Tabs)
- **Redux Toolkit**: For state management
- **React Redux**: For React-Redux integration
- **Axios**: For API calls
- **AsyncStorage**: For local data persistence
- **React Native Maps**: For interactive maps
- **React Native Push Notification**: For local notifications
- **React Native Geolocation**: For location services
- **React Native Vector Icons**: For beautiful icons

## 📱 Screens

### Search Screen
- Real-time country search with API integration
- Search history with timestamp tracking
- Clear history functionality
- Loading states and error handling
- Beautiful UI with country flags and information

### Country Detail Screen
- Comprehensive country information display
- Major cities list (including capital cities)
- Weather information for cities
- Favorite/unfavorite functionality
- Country flags and detailed statistics
- Population, currencies, languages, and region information

### Map Screen
- Interactive map with country and city markers
- User location display
- Distance calculations
- Seamless navigation integration

### Favorites Screen
- List of saved favorite countries
- Quick access to country details
- Remove favorites functionality
- Persistent storage

## 🔧 Project Structure

```
src/
├── components/
│   ├── AnimatedButton.tsx
│   ├── ErrorBoundary.tsx
│   ├── LoadingSpinner.tsx
│   ├── OSMMap.tsx
│   └── SplashScreen.tsx
├── config/
├── hooks/
│   └── useAppDispatch.ts
├── navigation/
│   └── AppNavigator.tsx
├── screens/
│   ├── SearchScreen.tsx
│   ├── CountryDetailScreen.tsx
│   ├── MapScreen.tsx
│   └── FavoritesScreen.tsx
├── services/
│   ├── api.ts              # REST Countries API service
│   ├── weather.ts          # Weather API service
│   ├── location.ts         # GPS and location services
│   ├── notifications.ts    # Push notification service
│   ├── storage.ts          # Local storage service
│   └── geocoding.ts        # Geocoding service
├── store/
│   ├── index.ts            # Redux store configuration
│   └── slices/
│       ├── favoritesSlice.ts
│       ├── locationSlice.ts
│       └── themeSlice.ts
└── types/
    └── index.ts            # TypeScript interfaces
```

## 🌐 API Integrations

### REST Countries API
- **URL**: https://restcountries.com/v3.1
- **Features**: Complete country data, flag images, population, capital, region information, currencies, languages

### WeatherAPI.com
- **URL**: https://api.weatherapi.com/v1/current.json
- **Features**: Real-time weather data, temperature, conditions, humidity, wind speed
- **Free Tier**: 1 million calls per month

## 🚀 Getting Started

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd CountryExplorer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **iOS Setup** (if developing for iOS):
   ```bash
   cd ios && pod install && cd ..
   ```

4. **Run the app**:
   ```bash
   # For iOS
   npm run ios
   
   # For Android
   npm run android
   ```

## ⚙️ Configuration

### Weather API Setup
1. Get a free API key from [WeatherAPI.com](https://www.weatherapi.com/signup.aspx)
2. Update the `WEATHER_API_KEY` in `src/services/weather.ts`

### Push Notifications
- **Android**: Configured with notification channels
- **iOS**: Requires proper certificate setup in Xcode

### Maps Configuration
- **Android**: Google Maps API key in `android/app/src/main/AndroidManifest.xml`
- **iOS**: Apple Maps (no additional configuration needed)

## 📦 Dependencies

### Core Dependencies
- `react-native`: 0.80.2
- `@react-navigation/native`: ^6.1.9
- `@react-navigation/stack`: ^6.3.20
- `@react-navigation/bottom-tabs`: ^6.5.11
- `@reduxjs/toolkit`: ^2.8.2
- `react-redux`: ^9.2.0

### UI & Navigation
- `react-native-screens`: ^4.13.1
- `react-native-safe-area-context`: ^5.6.0
- `react-native-vector-icons`: ^10.0.3
- `react-native-gesture-handler`: ^2.28.0

### Maps & Location
- `react-native-maps`: ^1.10.0
- `@react-native-community/geolocation`: ^3.4.0
- `react-native-permissions`: ^4.1.5

### Storage & API
- `@react-native-async-storage/async-storage`: ^1.21.0
- `axios`: ^1.6.7

### Notifications
- `react-native-push-notification`: ^8.1.1

## 🎯 Features Roadmap

### Completed ✅
- Country search and display
- Weather integration
- Location services
- Interactive maps
- Favorites management
- Local notifications
- Redux state management
- TypeScript implementation

### Planned Features 🚧
- Offline support with data caching
- Advanced filtering and sorting
- Social sharing features
- Custom themes and UI customization
- Multi-language support
- Advanced weather forecasts
- Travel recommendations

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions, please open an issue in the repository.
