import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function CreateRideScreen({ navigation }: any) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [start, setStart] = useState("");
  const [destination, setDestination] = useState("");

  const getCurrentLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") return;

    const loc = await Location.getCurrentPositionAsync({});
    setStart(`${loc.coords.latitude}, ${loc.coords.longitude}`);
  };

  const handleStartRide = () => {
    if (!title || !start || !destination) return;

    navigation.replace("Map", {
      rideData: {
        title,
        desc,
        start,
        destination,
      },
    });
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Start Instant Ride</Text>

        <View style={{ width: 24 }} />
      </View>

      {/* HERO */}
      <View style={styles.hero}>
        <Text style={styles.title}>Creating Instant Ride</Text>
        <Text style={styles.subtitle}>
          Share the ride link with your group once started.
        </Text>
      </View>

      {/* FORM CARD */}
      <View style={styles.card}>
        {/* RIDE TITLE */}
        <Text style={styles.label}>Ride Title</Text>
        <View style={styles.inputRow}>
          <Ionicons name="globe-outline" size={18} color="#777" />
          <TextInput
            placeholder="e.g. Hill View Loop"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />
        </View>

        {/* DESCRIPTION */}
        <Text style={styles.label}>
          Description <Text style={styles.optional}>(Optional)</Text>
        </Text>
        <View style={styles.inputRow}>
          <Ionicons name="list-outline" size={18} color="#777" />
          <TextInput
            placeholder="Describe the ride..."
            value={desc}
            onChangeText={setDesc}
            style={styles.input}
          />
        </View>

        {/* START */}
        <Text style={styles.label}>Start Point</Text>
        <View style={styles.inputRow}>
          <Ionicons name="location-outline" size={18} color="#777" />
          <TextInput
            placeholder="Search start location..."
            value={start}
            onChangeText={setStart}
            style={styles.input}
          />

          <TouchableOpacity
            style={styles.currentBtn}
            onPress={getCurrentLocation}
          >
            <Text style={styles.currentText}>Current</Text>
          </TouchableOpacity>
        </View>

        {/* DESTINATION */}
        <Text style={styles.label}>Destination</Text>
        <View style={styles.inputRow}>
          <Ionicons name="flag-outline" size={18} color="#777" />
          <TextInput
            placeholder="Where are you going?"
            value={destination}
            onChangeText={setDestination}
            style={styles.input}
          />
        </View>
      </View>

      {/* CTA */}
      <TouchableOpacity
        style={[
          styles.button,
          !(title && start && destination) && { opacity: 0.5 },
        ]}
        disabled={!(title && start && destination)}
        onPress={handleStartRide}
      >
        <Text style={styles.buttonText}>Start Ride</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#F5F7FB",
  },

  /* HEADER */
  header: {
    marginTop: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontWeight: "700",
    fontSize: 16,
  },

  /* HERO */
  hero: {
    marginTop: 20,
    marginBottom: 10,
  },

  title: {
    fontSize: 26,
    fontWeight: "800",
  },

  subtitle: {
    color: "#777",
    marginTop: 6,
    fontSize: 13,
  },

  /* CARD */
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    marginTop: 15,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },

  /* LABELS */
  label: {
    marginTop: 15,
    marginBottom: 5,
    fontSize: 13,
    fontWeight: "600",
    color: "#555",
  },

  optional: {
    color: "#999",
    fontSize: 11,
  },

  /* INPUT ROW */
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F7FB",
    borderRadius: 15,
    paddingHorizontal: 12,
    marginTop: 5,
  },

  input: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    fontSize: 14,
  },

  /* CURRENT LOCATION BUTTON */
  currentBtn: {
    backgroundColor: "#EAF0FF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },

  currentText: {
    color: "#5B7FFF",
    fontWeight: "600",
    fontSize: 12,
  },

  /* CTA BUTTON */
  button: {
    position: "absolute",
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: "#5B7FFF",
    padding: 18,
    borderRadius: 30,
    alignItems: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
});
