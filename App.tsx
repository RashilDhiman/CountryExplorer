/**
 * Country Explorer App
 * A React Native app for exploring countries, weather data, and favorites
 */

import React, { useEffect, useState } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { Provider } from 'react-redux';
import { store } from './src/store';
import { AppNavigator } from './src/navigation/AppNavigator';
import { NotificationService } from './src/services/notifications';
import { LocationService } from './src/services/location';
import { useAppDispatch, useAppSelector } from './src/hooks/useAppDispatch';
import { setUserLocation, setLocationPermission } from './src/store/slices/locationSlice';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { SplashScreen } from './src/components/SplashScreen';

const AppContent: React.FC = () => {
  const dispatch = useAppDispatch();
  const { colors } = useAppSelector((state) => state.theme);
  const isDarkMode = useColorScheme() === 'dark';
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Initialize notification service
    try {
      NotificationService.init();
    } catch (error) {
      console.log('Failed to initialize notification service:', error);
    }
    
    // Initialize location service
    initializeLocation();
  }, []);

  const initializeLocation = async () => {
    try {
      const hasPermission = await LocationService.requestLocationPermission();
      dispatch(setLocationPermission(hasPermission));
      
      if (hasPermission) {
        const location = await LocationService.getCurrentLocation();
        dispatch(setUserLocation(location));
      }
    } catch (error) {
      console.log('Location initialization failed:', error);
    }
  };

  const handleSplashFinish = () => {
    setShowSplash(false);
  };

  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  return (
    <>
      <StatusBar 
        barStyle={isDarkMode ? 'light-content' : 'dark-content'} 
        backgroundColor={colors.background}
      />
      <AppNavigator />
    </>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <AppContent />
      </Provider>
    </ErrorBoundary>
  );
}

export default App;
