import * as Location from "expo-location";
import { ref, set } from "firebase/database";
import React, { useEffect, useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { auth, db } from "../../services/firebase";

export default function SOSScreen() {
  const [count, setCount] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCount((prev) => {
        if (prev === 1) {
          sendSOS();
          clearInterval(timer);
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const sendSOS = async () => {
    const loc = await Location.getCurrentPositionAsync({});

    await set(ref(db, `sosAlerts/testRide/${auth.currentUser?.uid}`), {
      lat: loc.coords.latitude,
      lng: loc.coords.longitude,
      timestamp: Date.now(),
    });
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#FF3B30",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text style={{ fontSize: 40, color: "#fff" }}>{count}</Text>
      <Text style={{ color: "#fff" }}>Sending SOS...</Text>

      <TouchableOpacity>
        <Text style={{ color: "#fff", marginTop: 20 }}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}
