import PushNotification from 'react-native-push-notification';
import { City } from '../types';

export class NotificationService {
  static init() {
    try {
      // Configure push notification
      PushNotification.configure({
        onRegister: function (token) {
          console.log('TOKEN:', token);
        },
        onNotification: function (notification) {
          console.log('NOTIFICATION:', notification);
        },
        permissions: {
          alert: true,
          badge: true,
          sound: true,
        },
        popInitialNotification: true,
        requestPermissions: true, // Enable Firebase permissions
      });
    } catch (error) {
      console.log('Notification service initialization failed:', error);
    }

    // Create notification channel for Android
    try {
      PushNotification.createChannel(
        {
          channelId: 'city-notifications',
          channelName: 'City Notifications',
          channelDescription: 'Notifications for city information',
          playSound: true,
          soundName: 'default',
          importance: 4,
          vibrate: true,
        },
        (created) => console.log(`Channel created: ${created}`)
      );
    } catch (error) {
      console.log('Failed to create notification channel:', error);
    }
  }

  static scheduleCityNotification(city: City, delay: number = 5) {
    try {
      const message = this.generateCityMessage(city);
      
      PushNotification.localNotificationSchedule({
        channelId: 'city-notifications',
        title: `🌍 ${city.name}`,
        message: message,
        date: new Date(Date.now() + delay * 1000), // 5 seconds from now
        allowWhileIdle: true,
        repeatType: 'day',
        id: `city-${city.name}-${Date.now()}`,
        userInfo: {
          city: city.name,
          country: city.country,
        },
      });
    } catch (error) {
      console.log('Failed to schedule notification:', error);
    }
  }

  static showCityNotification(city: City) {
    try {
      const message = this.generateCityMessage(city);
      
      PushNotification.localNotification({
        channelId: 'city-notifications',
        title: `🌍 ${city.name}`,
        message: message,
        playSound: true,
        soundName: 'default',
        importance: 'high',
        priority: 'high',
        id: `city-${city.name}-${Date.now()}`,
        userInfo: {
          city: city.name,
          country: city.country,
        },
      });
    } catch (error) {
      console.log('Failed to show notification:', error);
    }
  }

  private static generateCityMessage(city: City): string {
    let message = `You're exploring ${city.name}, ${city.country}`;
    
    if (city.isCapital) {
      message += ' (Capital City)';
    }
    
    if (city.weather) {
      message += `\nCurrent weather: ${city.weather.temperature}°C, ${city.weather.condition}`;
    }
    
    if (city.population) {
      message += `\nPopulation: ${city.population.toLocaleString()}`;
    }
    
    return message;
  }

  static cancelAllNotifications() {
    try {
      PushNotification.cancelAllLocalNotifications();
    } catch (error) {
      console.log('Failed to cancel notifications:', error);
    }
  }

  static cancelCityNotification(cityName: string) {
    // This would need to be implemented with specific notification IDs
    // For now, we'll cancel all notifications
    this.cancelAllNotifications();
  }
} 