import { NavigationContainer } from "@react-navigation/native";
import * as Linking from "expo-linking";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import AppNavigator from "./Src/navigation/AppNavigator";

const linking = {
  prefixes: [Linking.createURL("/")],

  config: {
    screens: {
      JoinGroup: "join/:groupId",
    },
  },
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer linking={linking}>
        <AppNavigator />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}