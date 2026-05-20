import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, TouchableOpacity, Share, Dimensions } from 'react-native';
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();
const { width, height } = Dimensions.get('window');

// ==========================================
// SCREEN 1: PREMIUM WELCOME SCREEN
// ==========================================
function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.welcomeContainer}>
      <View style={styles.logoCircle}>
        <Ionicons name="navigate-circle" size={100} color="#2196F3" />
      </View>
      <Text style={styles.welcomeTitle}>GeoNav Pro</Text>
      <Text style={styles.welcomeSubtitle}>
        Experience production-grade location tracking, dynamic map layouts, and real-time telemetry analysis.
      </Text>
      
      <TouchableOpacity 
        style={styles.getStartedButton}
        onPress={() => navigation.navigate('Home')}
      >
        <Text style={styles.buttonText}>Access Dashboard</Text>
        <Ionicons name="chevron-forward" size={20} color="white" style={{ marginLeft: 10 }} />
      </TouchableOpacity>
    </View>
  );
}

// ==========================================
// SCREEN 2: ENTERPRISE DASHBOARD
// ==========================================
function HomeScreen({ navigation }) {
  return (
    <View style={styles.homeContainer}>
      <Text style={styles.homeTitle}>Telemetry Terminal</Text>
      <Text style={styles.homeSubtitle}>Select an operational module below:</Text>

      <TouchableOpacity style={styles.menuCard} onPress={() => navigation.navigate('MapView')}>
        <View style={[styles.iconWrapper, { backgroundColor: '#E3F2FD' }]}>
          <Ionicons name="map" size={28} color="#2196F3" />
        </View>
        <View style={styles.cardTextContainer}>
          <Text style={styles.cardTitle}>Live Mapping Engine</Text>
          <Text style={styles.cardDesc}>Real-time GPS synchronization with multi-layer map support.</Text>
        </View>
        <Ionicons name="arrow-forward-outline" size={20} color="#BDBDBD" />
      </TouchableOpacity>

      <TouchableOpacity style={styles.menuCard} onPress={() => alert('Analytics Engine offline in sandbox mode.')}>
        <View style={[styles.iconWrapper, { backgroundColor: '#E8F5E9' }]}>
          <Ionicons name="analytics" size={28} color="#4CAF50" />
        </View>
        <View style={styles.cardTextContainer}>
          <Text style={styles.cardTitle}>Location Analytics</Text>
          <Text style={styles.cardDesc}>Analyze signal strength, speed telemetry, and accuracy matrix.</Text>
        </View>
        <Ionicons name="lock-closed-outline" size={20} color="#BDBDBD" />
      </TouchableOpacity>
    </View>
  );
}

// ==========================================
// SCREEN 3: ULTRA-PRO MAP VIEW WITH ADVANCED FEATURES
// ==========================================
function MapViewScreen() {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [mapType, setMapType] = useState('standard'); // Handles layer toggling
  const mapRef = useRef(null);

  useEffect(() => {
    let locationSubscription = null;

    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setErrorMsg('GPS Spatial Permission Denied by User.');
        return;
      }

      // Fetch initial high accuracy position
      let initialLoc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setLocation(initialLoc.coords);

      // Continuous telemetry tracking (Live Watch)
      locationSubscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5 },
        (newLoc) => {
          setLocation(newLoc.coords);
        }
      );
    })();

    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, []);

  // Smooth Animate to User Location
  const centerOnUser = () => {
    if (location && mapRef.current) {
      mapRef.current.animateCamera({
        center: { latitude: location.latitude, longitude: location.longitude },
        pitch: 45, // Professional 3D tilted angle
        heading: 0,
        altitude: 1000,
        zoom: 17
      }, { duration: 1200 });
    }
  };

  // Share Coordinates Feature
  const shareLocation = async () => {
    if (!location) return;
    try {
      await Share.share({
        message: `My Current Telemetry: Lat ${location.latitude.toFixed(5)}, Lon ${location.longitude.toFixed(5)}`,
      });
    } catch (error) {
      console.log(error.message);
    }
  };

  // Map Layer Toggle Handler
  const toggleMapLayer = () => {
    setMapType(prev => (prev === 'standard' ? 'satellite' : prev === 'satellite' ? 'terrain' : 'standard'));
  };

  if (errorMsg) {
    return (
      <View style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={70} color="#F44336" />
        <Text style={styles.errorText}>{errorMsg}</Text>
      </View>
    );
  }

  if (!location) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Synchronizing Satellite Telemetry...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        mapType={mapType}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation={true}
        showsCompass={true}
        showsBuildings={true}
      >
        {/* Advanced Feature: Marker with Custom Interactive Callout */}
        <Marker coordinate={{ latitude: location.latitude, longitude: location.longitude }}>
          <Callout tooltip onPress={shareLocation}>
            <View style={styles.customCallout}>
              <Text style={styles.calloutTitle}>Live Node Active</Text>
              <Text style={styles.calloutCoords}>Lat: {location.latitude.toFixed(4)}</Text>
              <Text style={styles.calloutCoords}>Lon: {location.longitude.toFixed(4)}</Text>
              <View style={styles.shareBadge}>
                <Ionicons name="share-social" size={14} color="white" />
                <Text style={styles.shareText}> Tap to Share</Text>
              </View>
            </View>
          </Callout>
        </Marker>
      </MapView>

      {/* Advanced UI Feature 1: Top Floating Telemetry Overlay Bar */}
      <View style={styles.telemetryBar}>
        <View style={styles.telemetryData}>
          <Text style={styles.telemetryLabel}>LATITUDE</Text>
          <Text style={styles.telemetryValue}>{location.latitude.toFixed(6)}</Text>
        </View>
        <View style={styles.telemetryDivider} />
        <View style={styles.telemetryData}>
          <Text style={styles.telemetryLabel}>LONGITUDE</Text>
          <Text style={styles.telemetryValue}>{location.longitude.toFixed(6)}</Text>
        </View>
      </View>

      {/* Advanced UI Feature 2: Floating Controls Stack */}
      <View style={styles.controlsStack}>
        {/* Layer Toggle Button */}
        <TouchableOpacity style={styles.controlButton} onPress={toggleMapLayer}>
          <Ionicons name="layers" size={24} color="#2196F3" />
        </TouchableOpacity>

        {/* Dynamic Re-center Button with 3D Camera Tilt */}
        <TouchableOpacity style={[styles.controlButton, { backgroundColor: '#2196F3' }]} onPress={centerOnUser}>
          <Ionicons name="locate" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ==========================================
// MAIN RECONFIGURED APP ARCHITECTURE
// ==========================================
export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Welcome"
        screenOptions={{
          headerStyle: { backgroundColor: '#1E1E2C', shadowColor: 'transparent', elevation: 0 },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '600', fontSize: 18 },
        }}
      >
        <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Control Panel', headerLeft: null }} />
        <Stack.Screen name="MapView" component={MapViewScreen} options={{ title: 'Tactical Mapping' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// ==========================================
// ULTRA-PRODUCTION DESIGN SYSTEM (STYLES)
// ==========================================
const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#151522', padding: 30 },
  map: { ...StyleSheet.absoluteFillObject },
  errorText: { color: '#F44336', marginTop: 15, fontSize: 16, textAlign: 'center', fontWeight: '500' },
  loadingText: { color: '#B0BEC5', marginTop: 15, fontSize: 14, letterSpacing: 1 },

  // Welcome UI
  welcomeContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#151522', padding: 30 },
  logoCircle: { width: 180, height: 180, borderRadius: 90, backgroundColor: '#1E1E2C', justifyContent: 'center', alignItems: 'center', marginBottom: 40, borderOpacity: 0.1, borderWidth: 1, borderColor: '#2196F3' },
  welcomeTitle: { fontSize: 36, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 12, letterSpacing: 0.5 },
  welcomeSubtitle: { fontSize: 15, color: '#90A4AE', textAlign: 'center', marginBottom: 50, lineHeight: 24, paddingHorizontal: 10 },
  getStartedButton: { flexDirection: 'row', backgroundColor: '#2196F3', paddingVertical: 16, paddingHorizontal: 45, borderRadius: 35, alignItems: 'center', elevation: 4, shadowColor: '#2196F3', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5 },
  buttonText: { color: 'white', fontSize: 16, fontWeight: '600', letterSpacing: 0.5 },

  // Home Terminal UI
  homeContainer: { flex: 1, backgroundColor: '#151522', padding: 24 },
  homeTitle: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF', marginTop: 30, marginBottom: 8 },
  homeSubtitle: { fontSize: 15, color: '#90A4AE', marginBottom: 35 },
  menuCard: { flexDirection: 'row', backgroundColor: '#1E1E2C', padding: 20, borderRadius: 20, alignItems: 'center', marginBottom: 18, borderWidth: 1, borderColor: '#2C2C3E' },
  iconWrapper: { width: 54, height: 54, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  cardTextContainer: { flex: 1, marginLeft: 18, paddingRight: 10 },
  cardTitle: { fontSize: 18, fontWeight: '600', color: '#FFFFFF' },
  cardDesc: { fontSize: 13, color: '#78909C', marginTop: 4, lineHeight: 18 },

  // Feature 1: Telemetry Top Overlay Bar
  telemetryBar: { position: 'absolute', top: 20, left: 15, right: 15, backgroundColor: 'rgba(30, 30, 44, 0.95)', borderRadius: 16, flexDirection: 'row', paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  telemetryData: { flex: 1, alignItems: 'center' },
  telemetryLabel: { fontSize: 10, fontWeight: 'bold', color: '#2196F3', letterSpacing: 1, marginBottom: 2 },
  telemetryValue: { fontSize: 15, color: '#FFFFFF', fontWeight: '600', fontFamily: 'Platform' === 'ios' ? 'Courier' : 'monospace' },
  telemetryDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.1)' },

  // Feature 2: Custom Interactive Callout Bubble
  customCallout: { backgroundColor: '#1E1E2C', padding: 15, borderRadius: 16, width: 160, borderWidth: 1, borderColor: '#2196F3', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.5, shadowRadius: 5 },
  calloutTitle: { fontWeight: 'bold', color: '#FFFFFF', marginBottom: 6, fontSize: 14 },
  calloutCoords: { fontSize: 12, color: '#90A4AE', fontFamily: 'monospace' },
  shareBadge: { flexDirection: 'row', backgroundColor: '#2196F3', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 8, marginTop: 10, alignItems: 'center' },
  shareText: { color: 'white', fontSize: 11, fontWeight: '600' },

  // Feature 3: Side Controls Stack
  controlsStack: { position: 'absolute', bottom: 30, right: 20, alignItems: 'center' },
  controlButton: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#1E1E2C', justifyContent: 'center', alignItems: 'center', marginBottom: 12, elevation: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' }
});