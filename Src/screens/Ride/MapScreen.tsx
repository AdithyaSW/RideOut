import { GOOGLE_MAPS_API_KEY } from "@env";
import * as Location from "expo-location";
import { get, off, onValue, ref, set } from "firebase/database";
import React, { useEffect, useRef, useState } from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    useColorScheme,
    View,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import BottomSheet from "../../components/BottomSheet";
import { auth, db } from "../../services/firebase";

export default function MapScreen({ navigation, route }: any) {
  const theme = useColorScheme();
  const mapRef = useRef<any>(null);

  const [region, setRegion] = useState<any>(null);
  const [members, setMembers] = useState<any>({});
  const [stops, setStops] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);

  const rideId = route.params?.groupId || "testRide";
  const userId = auth.currentUser?.uid;

  const destination = {
    latitude: 12.9716,
    longitude: 77.5946,
  };

  // 👤 FETCH PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      if (!auth.currentUser) return;

      const snapshot = await get(ref(db, `users/${auth.currentUser.uid}`));

      if (snapshot.exists()) {
        setProfile(snapshot.val());
      }
    };

    fetchProfile();
  }, []);

  // 📍 INITIAL LOCATION
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const loc = await Location.getCurrentPositionAsync({});
      setRegion({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    })();
  }, []);

  // 🔁 LIVE LOCATION UPDATE
  useEffect(() => {
    if (!userId) return;

    const interval = setInterval(async () => {
      try {
        const loc = await Location.getCurrentPositionAsync({});

        const updatedRegion = {
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        };

        setRegion(updatedRegion);
        mapRef.current?.animateToRegion(updatedRegion, 1000);

        await set(ref(db, `liveLocations/${rideId}/${userId}`), {
          lat: loc.coords.latitude,
          lng: loc.coords.longitude,
          updatedAt: Date.now(),
        });
      } catch (err) {
        console.log(err);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [userId]);

  // 👥 MEMBERS LISTENER
  useEffect(() => {
    const locationRef = ref(db, `liveLocations/${rideId}`);

    onValue(locationRef, (snapshot) => {
      const data = snapshot.val();
      if (data) setMembers(data);
    });

    return () => off(locationRef);
  }, []);

  // 🚨 SOS LISTENER
  useEffect(() => {
    const sosRef = ref(db, `sosAlerts/${rideId}`);

    onValue(sosRef, (snapshot) => {
      if (snapshot.val()) {
        navigation.navigate("SOS", { rideId });
      }
    });

    return () => off(sosRef);
  }, []);

  // 🛑 STOPS LISTENER
  useEffect(() => {
    const stopsRef = ref(db, `stops/${rideId}`);

    onValue(stopsRef, (snapshot) => {
      const data = snapshot.val();
      setStops(data ? Object.values(data) : []);
    });

    return () => off(stopsRef);
  }, []);

  // 🛑 ADD STOP
  const addStop = async (type: string) => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const loc = await Location.getCurrentPositionAsync({});
      const stopId = Date.now().toString();

      await set(ref(db, `stops/${rideId}/${stopId}`), {
        type,
        lat: loc.coords.latitude,
        lng: loc.coords.longitude,
        createdBy: user.uid,
        timestamp: Date.now(),
      });
    } catch (err) {
      console.log("Stop error:", err);
    }
  };

  if (!region) {
    return (
      <View style={styles.loader}>
        <Text>Loading Map...</Text>
      </View>
    );
  }

  return (
    <>
      {/* 🗺️ MAP */}
      <View style={styles.container}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={region}
          showsUserLocation
          showsMyLocationButton={false}
        >
          {/* YOU */}
          <Marker coordinate={region} pinColor="blue" />

          {/* MEMBERS */}
          {Object.keys(members).map((key) => (
            <Marker
              key={key}
              coordinate={{
                latitude: members[key].lat,
                longitude: members[key].lng,
              }}
            >
              <View style={styles.avatarMarker}>
                <Text style={styles.avatarText}>
                  {key === userId ? profile?.name || "You" : "Rider"}
                </Text>
              </View>
            </Marker>
          ))}

          {/* STOPS */}
          {stops.map((stop: any, index: number) => (
            <Marker
              key={index}
              coordinate={{
                latitude: stop.lat,
                longitude: stop.lng,
              }}
            >
              <View style={styles.stopMarker}>
                <Text style={styles.stopText}>
                  {stop.type === "fuel" && "⛽"}
                  {stop.type === "food" && "🍴"}
                  {stop.type === "break" && "🛑"}
                </Text>
              </View>
            </Marker>
          ))}

          {/* ROUTE */}
          <MapViewDirections
            origin={region}
            destination={destination}
            apikey={GOOGLE_MAPS_API_KEY}
            strokeWidth={4}
            strokeColor="#4A6CF7"
          />
        </MapView>

        {/* BUTTONS */}
        <View style={styles.leftControls}>
          <TouchableOpacity style={styles.fab} onPress={() => addStop("fuel")}>
            <Text>⛽</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.fab} onPress={() => addStop("food")}>
            <Text>🍴</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.fab} onPress={() => addStop("break")}>
            <Text>🛑</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sosButton}
            onPress={() => navigation.navigate("SOS", { rideId })}
          >
            <Text style={styles.sosText}>SOS</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* PROFILE NAME */}
      <View style={styles.profileBox}>
        <Text style={styles.profileText}>{profile?.name || "Rider"}</Text>
      </View>

      {/* BOTTOM SHEET */}
      <BottomSheet membersCount={Object.keys(members).length} stops={stops} />
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  leftControls: {
    position: "absolute",
    left: 15,
    bottom: 140,
  },

  fab: {
    backgroundColor: "#fff",
    width: 55,
    height: 55,
    borderRadius: 30,
    marginVertical: 8,
    elevation: 6,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarMarker: {
    backgroundColor: "#4A6CF7",
    padding: 10,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#fff",
  },

  avatarText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 10,
  },

  stopMarker: {
    backgroundColor: "#FF9500",
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: "#fff",
  },

  stopText: {
    color: "#fff",
    fontWeight: "bold",
  },

  sosButton: {
    backgroundColor: "#FF3B30",
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },

  sosText: {
    color: "#fff",
    fontWeight: "bold",
  },

  profileBox: {
    position: "absolute",
    top: 50,
    left: 20,
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
    elevation: 5,
  },

  profileText: {
    fontWeight: "600",
  },
});
