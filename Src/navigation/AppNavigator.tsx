import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { onAuthStateChanged } from "firebase/auth";
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { auth } from "../services/firebase";

import LoginScreen from "../screens/Auth/LoginScreen";
import OTPScreen from "../screens/Auth/OTPScreen";
import CreateGroupScreen from "../screens/Group/CreateGroupScreen";
import EditGroupScreen from "../screens/Group/EditGroupScreen";
import GroupDetailsScreen from "../screens/Group/GroupDetailsScreen";
import GroupScreen from "../screens/Group/GroupScreen";
import JoinGroupScreen from "../screens/Group/JoinGroupScreen";
import HomeScreen from "../screens/Home/HomeScreen";
import ImagePreviewScreen from "../screens/Profile/ImagePreviewScreen";
import ProfileScreen from "../screens/Profile/ProfileScreen";
import MapScreen from "../screens/Ride/MapScreen";
import CreateRideScreen from "../screens/Ride/CreateRideScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const [user, setUser] = useState<any>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading || user === undefined) {
    return <View style={{ flex: 1, backgroundColor: "#fff" }} />;
  } // or splash screen

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="ImagePreview" component={ImagePreviewScreen} />
          <Stack.Screen name="JoinGroup" component={JoinGroupScreen} />
          <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
          <Stack.Screen name="GroupScreen" component={GroupScreen} />
          <Stack.Screen name="GroupDetails" component={GroupDetailsScreen} />
          <Stack.Screen name="CreateRide" component={CreateRideScreen} />
          <Stack.Screen name="EditGroup" component={EditGroupScreen} />
          <Stack.Screen name="Map" component={MapScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="OTP" component={OTPScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
