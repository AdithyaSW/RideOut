import React from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";

const { height } = Dimensions.get("window");

export default function BottomSheet({ membersCount, stops }: any) {
  const SHEET_HEIGHT = height * 0.7;

  // 🔥 3 SNAP POINTS
  const FULL = 0;
  const MID = SHEET_HEIGHT * 0.4;
  const LOW = SHEET_HEIGHT * 0.75;

  const translateY = useSharedValue(LOW);
  const context = useSharedValue(0);

  const gesture = Gesture.Pan()
    .onStart(() => {
      context.value = translateY.value;
    })
    .onUpdate((event) => {
      let newValue = context.value + event.translationY;

      // Clamp
      if (newValue < FULL) newValue = FULL;
      if (newValue > LOW) newValue = LOW;

      translateY.value = newValue;
    })
    .onEnd(() => {
      // 🔥 SNAP TO CLOSEST POINT
      const distances = [
        Math.abs(translateY.value - FULL),
        Math.abs(translateY.value - MID),
        Math.abs(translateY.value - LOW),
      ];

      const min = Math.min(...distances);

      let snapPoint = LOW;

      if (min === distances[0]) snapPoint = FULL;
      else if (min === distances[1]) snapPoint = MID;
      else snapPoint = LOW;

      translateY.value = withSpring(snapPoint, {
        damping: 45,
        stiffness: 220,
      });
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[styles.container, { height: SHEET_HEIGHT }, animatedStyle]}
      >
        {/* Handle */}
        <View style={styles.handle} />

        {/* Content */}
        <Text style={styles.time}>5 min</Text>
        <Text style={styles.details}>1.8 km • Arrival soon</Text>

        <Text style={styles.members}>Members: {membersCount}</Text>

        {/* 🔥 EXTRA CONTENT (visible in FULL mode) */}
        {stops && stops.length > 0 && (
          <View style={styles.extra}>
            <Text style={styles.section}>Stops</Text>

            {stops.map((stop: any, index: number) => (
              <Text key={index}>
                {stop.type === "fuel" && "⛽ Fuel Stop"}
                {stop.type === "food" && "🍴 Food Stop"}
                {stop.type === "break" && "🛑 Pull Over"}
              </Text>
            ))}
          </View>
        )}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "#fff",
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    elevation: 20,
  },

  handle: {
    width: 50,
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 5,
    alignSelf: "center",
    marginBottom: 10,
  },

  time: {
    fontSize: 24,
    fontWeight: "700",
    color: "#4A6CF7",
  },

  details: {
    color: "#777",
    marginTop: 5,
  },

  members: {
    marginTop: 10,
    fontSize: 16,
  },

  extra: {
    marginTop: 20,
  },

  section: {
    fontWeight: "bold",
    marginBottom: 10,
  },
});
