# Weather API Setup Guide

## Issue Identified
The weather API is not working because it's using a demo API key. Here's how to fix it:

## Step 1: Get a Free Weather API Key

1. **Visit WeatherAPI.com**: Go to https://www.weatherapi.com/signup.aspx
2. **Sign up for free**: Create a free account (no credit card required)
3. **Get your API key**: After signing up, you'll receive a free API key
4. **Free tier limits**: 1 million API calls per month (more than enough for development)

## Step 2: Configure the API Key

1. **Open the weather service file**: `src/services/weather.ts`
2. **Replace the placeholder**: Find this line:
   ```typescript
   const WEATHER_API_KEY = 'YOUR_WEATHER_API_KEY_HERE';
   ```
3. **Add your actual API key**: Replace with your real API key:
   ```typescript
   const WEATHER_API_KEY = 'your_actual_api_key_here';
   ```

## Step 3: Test the Configuration

The updated weather service includes:
- ✅ **Fallback data**: Works even without API key (demo mode)
- ✅ **Better error handling**: Specific error messages for different issues
- ✅ **API status checking**: Methods to verify configuration
- ✅ **Timeout handling**: 10-second timeout for requests

## Step 4: Verify It's Working

1. **Run the app**: `npm run android` or `npm run ios`
2. **Search for a country**: Try searching for "United States" or "France"
3. **Check weather data**: Look at the weather cards for major cities
4. **Check console logs**: Look for weather API messages in the console

## Troubleshooting

### If you see "Weather API key not configured":
- Make sure you've replaced the placeholder with your actual API key
- Check that there are no extra spaces or characters

### If you see "Weather API key is invalid":
- Verify your API key is correct
- Make sure you've copied the entire key

### If you see "Weather API rate limit exceeded":
- You've hit the free tier limit (1M calls/month)
- Wait until next month or upgrade to paid plan

### If you see "Network error":
- Check your internet connection
- Verify the app has internet permissions (already configured)

## Current Status

The weather service now includes:
- **Fallback mode**: Shows demo weather data when API key is not configured
- **Real weather data**: When properly configured with API key
- **Error handling**: Graceful handling of network issues and API errors
- **Status checking**: Methods to verify API configuration

## Alternative Weather APIs

If you prefer a different weather API:

### OpenWeatherMap (Free)
- URL: https://openweathermap.org/api
- Free tier: 1,000 calls/day
- Update the API URL and response parsing in `weather.ts`

### WeatherAPI (Current - Recommended)
- URL: https://www.weatherapi.com
- Free tier: 1,000,000 calls/month
- Already configured in the app

## Security Note

⚠️ **Important**: Never commit your API key to version control. Consider using environment variables for production apps.

For development, you can keep the API key in the code, but for production, use:
- React Native Config
- Environment variables
- Secure storage solutions
