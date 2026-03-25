import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function ImagePreviewScreen({ route, navigation }: any) {
  const { imageUri, onSelect } = route.params;

  const handleConfirm = () => {
    navigation.navigate({
      name: "Profile",
      params: { selectedImage: imageUri },
      merge: true,
    });
  };

  return (
    <View style={styles.container}>
      <Image source={{ uri: imageUri }} style={styles.image} />

      <View style={styles.bottom}>
        <TouchableOpacity
          style={styles.secondary}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.secondaryText}>Choose Another</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.primary} onPress={handleConfirm}>
          <Text style={styles.primaryText}>Use this photo</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
  },

  image: {
    width: "100%",
    height: "70%",
    resizeMode: "cover",
  },

  bottom: {
    position: "absolute",
    bottom: 30,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
  },

  primary: {
    backgroundColor: "#5B7FFF",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 25,
  },

  primaryText: {
    color: "#fff",
    fontWeight: "600",
  },

  secondary: {
    backgroundColor: "#222",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 25,
  },

  secondaryText: {
    color: "#fff",
  },
});
