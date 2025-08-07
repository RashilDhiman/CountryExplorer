declare module 'react-native-push-notification' {
  interface PushNotificationObject {
    configure(options: {
      onRegister?: (token: string) => void;
      onNotification?: (notification: any) => void;
      permissions?: {
        alert?: boolean;
        badge?: boolean;
        sound?: boolean;
      };
      popInitialNotification?: boolean;
      requestPermissions?: boolean;
    }): void;
    
    createChannel(
      channel: {
        channelId: string;
        channelName: string;
        channelDescription?: string;
        playSound?: boolean;
        soundName?: string;
        importance?: number;
        vibrate?: boolean;
      },
      callback?: (created: boolean) => void
    ): void;
    
    localNotificationSchedule(options: {
      channelId?: string;
      title: string;
      message: string;
      date: Date;
      allowWhileIdle?: boolean;
      repeatType?: string;
      id?: string;
      userInfo?: any;
    }): void;
    
    localNotification(options: {
      channelId?: string;
      title: string;
      message: string;
      playSound?: boolean;
      soundName?: string;
      importance?: string;
      priority?: string;
      id?: string;
      userInfo?: any;
    }): void;
    
    cancelAllLocalNotifications(): void;
  }
  
  const PushNotification: PushNotificationObject;
  export default PushNotification;
}
