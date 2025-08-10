# CountryExplorer Setup Instructions

## Issues Fixed

1. **Missing Location Permissions**: Added location permissions to Android manifest
2. **OSM Implementation**: Replaced Google Maps with OpenStreetMap using react-native-webview
3. **Missing Dependencies**: Added react-native-webview dependency
4. **Configuration Issues**: Fixed iOS location usage description

## Setup Steps

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

### 2. iOS Setup

For iOS, you need to install pods:

```bash
cd ios
pod install
cd ..
```

### 3. Android Setup

The app now uses OpenStreetMap instead of Google Maps, so no API key is required for maps functionality.

### 4. Run the App

#### For Android:
```bash
npx react-native run-android
```

#### For iOS:
```bash
npx react-native run-ios
```

## Features

- **Country Search**: Search for countries using the REST Countries API
- **City Information**: View major cities for each country
- **OpenStreetMap Integration**: View city locations on OpenStreetMap
- **Favorites**: Save favorite cities
- **Weather Information**: Get weather data for cities
- **Location Services**: Get user's current location

## How It Works

1. The app uses OpenStreetMap tiles via Leaflet.js in a WebView
2. Geocoding is done using Nominatim (OpenStreetMap's geocoding service)
3. Country data comes from the REST Countries API
4. Weather data can be integrated with any weather API

## Troubleshooting

### If the app doesn't start:

1. Clear Metro cache:
```bash
npx react-native start --reset-cache
```

2. Clean and rebuild:
```bash
# For Android
cd android && ./gradlew clean && cd ..
npx react-native run-android

# For iOS
cd ios && xcodebuild clean && cd ..
npx react-native run-ios
```

### If maps don't load:

1. Check internet connection
2. Ensure the device has location permissions enabled
3. Verify that react-native-webview is properly installed

## API Keys (Optional)

If you want to add additional features:

- **Weather API**: Add OpenWeatherMap API key for weather data
- **Push Notifications**: Configure Firebase for push notifications

## Notes

- The app now uses OpenStreetMap which is free and doesn't require API keys
- All location data is fetched using OpenStreetMap's Nominatim service
- The app is fully functional without any external API keys
