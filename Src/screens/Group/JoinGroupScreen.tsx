import { useNavigation, useRoute } from "@react-navigation/native";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, firestore } from "../../services/firebase";

export default function JoinGroupScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const { groupId } = route.params;

  const [group, setGroup] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGroup = async () => {
      try {
        const docRef = doc(firestore, "groups", groupId);
        const snap = await getDoc(docRef);

        if (snap.exists()) {
          setGroup(snap.data());
        } else {
          navigation.goBack();
        }
      } catch (err) {
        console.log("Fetch error:", err);
      }

      setLoading(false);
    };

    fetchGroup();
  }, []);

  const handleJoin = async () => {
    try {
      const user = auth.currentUser;

      if (!user) return;

      await updateDoc(doc(firestore, "groups", groupId), {
        [`members.${user.uid}`]: {
          name: user.phoneNumber || "Rider",
          joinedAt: Date.now(),
        },
      });

      navigation.replace("GroupScreen", { groupId });
    } catch (err) {
      console.log("Join error:", err);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!group) {
    return (
      <View style={styles.center}>
        <Text>Group not available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Join Group</Text>

      <View style={styles.card}>
        <Text style={styles.groupName}>{group.groupName}</Text>
        <Text style={styles.desc}>
          Join this group to ride together and track live location.
        </Text>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleJoin}>
        <Text style={styles.buttonText}>Join Now</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
    padding: 20,
    justifyContent: "center",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },

  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    marginTop: 30,
  },

  groupName: {
    fontSize: 18,
    fontWeight: "700",
  },

  desc: {
    marginTop: 10,
    color: "#666",
  },

  button: {
    marginTop: 40,
    backgroundColor: "#5B7FFF",
    padding: 18,
    borderRadius: 30,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
