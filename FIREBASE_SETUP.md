# Firebase Setup for CountryExplorer

## Overview
This guide will help you set up Firebase for local notifications in your CountryExplorer app.

## Prerequisites
- Google account
- Firebase project (will create one)

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter project name: `CountryExplorer`
4. Choose whether to enable Google Analytics (recommended)
5. Click "Create project"

## Step 2: Add Android App

1. In your Firebase project, click "Add app" (</>) icon
2. Select "Android" platform
3. Enter package name: `com.countryexplorer`
4. Enter app nickname: `CountryExplorer`
5. Click "Register app"
6. Download the `google-services.json` file
7. Replace the placeholder file at `android/app/google-services.json` with your downloaded file

## Step 3: Add iOS App

1. In your Firebase project, click "Add app" (</>) icon again
2. Select "iOS" platform
3. Enter bundle ID: `com.countryexplorer.CountryExplorer`
4. Enter app nickname: `CountryExplorer`
5. Click "Register app"
6. Download the `GoogleService-Info.plist` file
7. Replace the placeholder file at `ios/CountryExplorer/GoogleService-Info.plist` with your downloaded file

## Step 4: Enable Cloud Messaging

1. In Firebase Console, go to "Project settings"
2. Click "Cloud Messaging" tab
3. Note your "Sender ID" (you'll need this later)

## Step 5: Install Dependencies

### For Android:
```bash
cd android
./gradlew clean
cd ..
```

### For iOS:
```bash
cd ios
pod install
cd ..
```

## Step 6: Test the Setup

1. Run the app:
   ```bash
   # For Android
   npx react-native run-android
   
   # For iOS
   npx react-native run-ios
   ```

2. Check the console logs for Firebase initialization messages

## Step 7: Test Local Notifications

The app should now be able to:
- Initialize Firebase properly
- Request notification permissions
- Send local notifications
- Handle notification taps

## Troubleshooting

### If you still get Firebase initialization errors:

1. **Check file paths**: Ensure `google-services.json` is in `android/app/` and `GoogleService-Info.plist` is in `ios/CountryExplorer/`

2. **Clean and rebuild**:
   ```bash
   # Android
   cd android && ./gradlew clean && cd ..
   npx react-native run-android
   
   # iOS
   cd ios && pod install && cd ..
   npx react-native run-ios
   ```

3. **Check package names**: Ensure the package names in Firebase match your app:
   - Android: `com.countryexplorer`
   - iOS: `com.countryexplorer.CountryExplorer`

4. **Verify Firebase Console**: Make sure your app is properly registered in Firebase Console

### Common Issues:

- **"Default FirebaseApp is not initialized"**: Check that `google-services.json` is properly placed and contains valid configuration
- **"Permission denied"**: Ensure notification permissions are granted in device settings
- **"Build failed"**: Clean and rebuild the project

## Next Steps

Once Firebase is working, you can:
1. Send test notifications from Firebase Console
2. Implement server-side notification sending
3. Add notification analytics
4. Customize notification appearance

## Support

If you encounter issues:
1. Check Firebase Console for error messages
2. Review React Native Firebase documentation
3. Check the app console logs for detailed error information
