// Native Google map (react-native-maps, Google provider) replacing @react-google-maps/api's <GoogleMap>.
// Use Marker / Polyline / Circle / Polygon from 'react-native-maps' inside it, same markers, routes and controls as the web.
// Coordinates are { latitude, longitude } (web: { lat, lng }) — use toLatLng() to convert.
import React, { forwardRef } from 'react';
import { Dimensions } from 'react-native';
import MapView, { PROVIDER_GOOGLE } from 'react-native-maps';
import { useTheme } from '@/theme';

// Google's "night" look in greys, for dark mode
const DARK_MAP = [
  { elementType: 'geometry', stylers: [{ color: '#212121' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#9E9E9E' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#212121' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1B2A1E' }] },
  { featureType: 'road', elementType: 'geometry.fill', stylers: [{ color: '#383838' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#4A4A4A' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0E1626' }] },
];

export const toLatLng = (p) => (p ? { latitude: Number(p.lat ?? p.latitude), longitude: Number(p.lng ?? p.longitude) } : null);
export const toLatLngLiteral = (c) => (c ? { lat: c.latitude, lng: c.longitude } : null);

/**
 * zoom level (Google web) -> region deltas around a center. At zoom z one 256 px tile spans 360 / 2^z degrees, so the
 * screen width (dp) sets the span; 360 / 2^z alone showed ~0.6 levels closer than the web (only lanes, few names).
 */
export const regionFor = (center, zoom = 15) => {
  const c = toLatLng(center);
  const delta = (360 / 2 ** zoom) * (Dimensions.get('window').width / 256);
  return { latitude: c.latitude, longitude: c.longitude, latitudeDelta: delta, longitudeDelta: delta };
};

export const AppMap = forwardRef(function AppMap({ children, ...props }, ref) {
  const { dark } = useTheme();
  return (
    <MapView
      ref={ref}
      provider={PROVIDER_GOOGLE}
      toolbarEnabled={false}
      showsMyLocationButton={false}
      showsCompass={false}
      showsBuildings={false}
      showsIndoors={false}
      loadingEnabled
      // Without this Google maps turns dark with the phone, even while the app itself is light
      userInterfaceStyle="light"
      {...props}
      customMapStyle={dark ? DARK_MAP : props.customMapStyle}
    >
      {children}
    </MapView>
  );
});

export { Marker, Polyline, Circle, Polygon, Callout } from 'react-native-maps';
