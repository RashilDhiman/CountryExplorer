import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { WebView } from 'react-native-webview';

interface Coordinates {
  lat: number;
  lon: number;
}

interface OSMMapProps {
  latitude: number;
  longitude: number;
  zoom?: number;
  style?: any;
  showUserLocation?: boolean;
  userLocation?: Coordinates | null;
}

const { width, height } = Dimensions.get('window');

export const OSMMap: React.FC<OSMMapProps> = ({ 
  latitude, 
  longitude, 
  zoom = 12, 
  style,
  showUserLocation = false,
  userLocation = null
}) => {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
            body { 
                margin: 0; 
                padding: 0; 
                height: 100vh; 
                width: 100vw; 
            }
            #map { 
                height: 100%; 
                width: 100%; 
            }
            .user-location-icon {
                background-color: #007AFF;
                border: 3px solid #FFFFFF;
                border-radius: 50%;
                width: 16px;
                height: 16px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            }
        </style>
    </head>
    <body>
        <div id="map"></div>
        <script>
            const map = L.map('map').setView([${latitude}, ${longitude}], ${zoom});
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 19
            }).addTo(map);
            
            // Main location marker
            const mainMarker = L.marker([${latitude}, ${longitude}]).addTo(map);
            
            ${showUserLocation && userLocation ? `
            // User location marker
            const userLocationIcon = L.divIcon({
                className: 'user-location-icon',
                iconSize: [16, 16],
                iconAnchor: [8, 8]
            });
            
            const userMarker = L.marker([${userLocation.lat}, ${userLocation.lon}], {
                icon: userLocationIcon
            }).addTo(map);
            
            userMarker.bindPopup('Your Location').openPopup();
            
            // Fit map to show both markers if they're different
            if (${latitude} !== ${userLocation.lat} || ${longitude} !== ${userLocation.lon}) {
                const group = new L.featureGroup([mainMarker, userMarker]);
                map.fitBounds(group.getBounds().pad(0.1));
            }
            ` : `
            mainMarker.bindPopup('Location').openPopup();
            `}
        </script>
    </body>
    </html>
  `;

  return (
    <View style={[styles.container, style]}>
      <WebView
        source={{ html: htmlContent }}
        style={styles.webview}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        scalesPageToFit={true}
        scrollEnabled={false}
        bounces={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: width,
    height: height,
  },
  webview: {
    flex: 1,
  },
});
