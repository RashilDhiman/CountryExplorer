import PushNotification from 'react-native-push-notification';
import { City } from '../types';

export class NotificationService {
  static init() {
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
      requestPermissions: true,
    });

    // Create notification channel for Android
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
  }

  static scheduleCityNotification(city: City, delay: number = 5) {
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
  }

  static showCityNotification(city: City) {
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
    PushNotification.cancelAllLocalNotifications();
  }

  static cancelCityNotification(cityName: string) {
    // This would need to be implemented with specific notification IDs
    // For now, we'll cancel all notifications
    this.cancelAllNotifications();
  }
} 