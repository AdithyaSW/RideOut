import { Ionicons } from "@expo/vector-icons";
import { collection, onSnapshot } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { auth, firestore } from "../../services/firebase";

export default function HomeScreen({ navigation }: any) {
  const [groups, setGroups] = useState<any[]>([]);
  const [rides, setRides] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [joinModalVisible, setJoinModalVisible] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [actionSheetVisible, setActionSheetVisible] = useState(false);
  const sheetTranslateY = useSharedValue(300);
  const sheetOpacity = useSharedValue(0);
  const [loadingData, setLoadingData] = useState(true);

  // ✅ SAFELY GET USER
  useEffect(() => {
    const user = auth.currentUser;
    if (user) setUserId(user.uid);
  }, []);

  // 🔥 LISTEN GROUPS (SAFE)
  useEffect(() => {
    if (!userId) return;

    const unsub = onSnapshot(collection(firestore, "groups"), (snapshot) => {
      const data: any[] = [];

      snapshot.forEach((doc) => {
        const group = doc.data();

        if (group.members && group.members[userId]) {
          data.push({ id: doc.id, ...group });
        }
      });

      setGroups(data);

      // 🔥 ADD THIS
      setLoadingData(false);
    });

    return () => unsub();
  }, [userId]);

  // 🔥 LISTEN RIDES (OPTIONAL)
  useEffect(() => {
    const unsub = onSnapshot(collection(firestore, "rides"), (snapshot) => {
      const data: any[] = [];

      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });

      setRides(data);
    });

    return () => unsub();
  }, []);

  const noGroups = groups.length === 0;
  const noRides = rides.length === 0;

  const showEmpty = noGroups && noRides;

  const openSheet = () => {
    setActionSheetVisible(true);

    sheetTranslateY.value = withSpring(0, { damping: 50 });
    sheetOpacity.value = withTiming(1);
  };

  const closeSheet = () => {
    sheetTranslateY.value = withSpring(300);
    sheetOpacity.value = withTiming(0);

    setTimeout(() => setActionSheetVisible(false), 250);
  };

  const animatedSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  const animatedOverlayStyle = useAnimatedStyle(() => ({
    opacity: sheetOpacity.value,
  }));

  if (loadingData) {
    return <View style={{ flex: 1, backgroundColor: "#F5F7FB" }} />;
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>RideOut</Text>
          <Text style={styles.tagline}>Ride together</Text>
        </View>

        <TouchableOpacity
          style={styles.profile}
          onPress={() => navigation.navigate("Profile")}
        >
          <Ionicons name="person-outline" size={20} />
        </TouchableOpacity>
      </View>

      {/* EMPTY STATE */}
      {showEmpty ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="people-outline" size={60} color="#5B7FFF" />

          <Text style={styles.emptyTitle}>
            You're not part of any group or ride
          </Text>

          <Text style={styles.emptyDesc}>
            Join a group or start a ride to get going.
          </Text>

          {/* ACTION BUTTONS */}
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => setJoinModalVisible(true)}
          >
            <Text style={styles.primaryText}>Join with code</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.outlineButton}
            onPress={() => navigation.navigate("CreateGroup")}
          >
            <Text style={styles.outlineText}>Create a group</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.outlineButton}
            onPress={() => navigation.navigate("CreateRide")}
          >
            <Text style={styles.outlineText}>Start instant ride</Text>
          </TouchableOpacity>

          <Text style={styles.tip}>
            Tip: Ask a friend to share an invite link.
          </Text>
        </View>
      ) : (
        <FlatList
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 120 }}
          ListHeaderComponent={
            <>
              {/* RIDES */}
              {rides.length > 0 && (
                <>
                  <Text style={styles.sectionTitle}>
                    Active & upcoming rides
                  </Text>

                  {rides.map((ride, i) => (
                    <View key={i} style={styles.rideCard}>
                      <Text style={styles.rideTitle}>
                        {ride.name || "Ride"}
                      </Text>

                      <Text style={styles.rideSub}>{ride.time || "Today"}</Text>
                    </View>
                  ))}
                </>
              )}

              {/* GROUPS */}
              {groups.length > 0 && (
                <Text style={styles.sectionTitle}>Your ride groups</Text>
              )}
            </>
          }
          data={groups}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.groupCard}
              onPress={() =>
                navigation.navigate("GroupScreen", {
                  groupId: item.id,
                })
              }
            >
              <View style={styles.groupAvatar}>
                <Text style={styles.groupAvatarText}>
                  {item.groupName?.charAt(0)}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.groupName}>{item.groupName}</Text>

                <Text style={styles.groupMeta}>
                  {Object.keys(item.members || {}).length} members
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}

      {/* FLOAT BUTTON */}
      <TouchableOpacity style={styles.fab} onPress={openSheet}>
        <Ionicons name="add" size={24} color="#fff" />
      </TouchableOpacity>
      <Modal visible={joinModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Enter Group Code</Text>

            <TextInput
              value={joinCode}
              onChangeText={(text) => setJoinCode(text.toUpperCase())}
              placeholder="e.g. AB12CD"
              style={styles.modalInput}
              autoCapitalize="characters"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setJoinModalVisible(false)}>
                <Text style={{ color: "#777" }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  if (!joinCode.trim()) return;

                  setJoinModalVisible(false);

                  navigation.navigate("JoinGroup", {
                    groupId: joinCode.trim(),
                  });

                  setJoinCode("");
                }}
              >
                <Text style={{ color: "#fff" }}>Join</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Modal visible={actionSheetVisible} transparent>
        <Animated.View style={[styles.sheetOverlay, animatedOverlayStyle]}>
          {/* CLICK OUTSIDE */}
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={closeSheet}
          />

          {/* SHEET */}
          <Animated.View style={[styles.sheetContainer, animatedSheetStyle]}>
            <View style={styles.dragHandle} />

            {/* JOIN */}
            <TouchableOpacity
              style={styles.sheetItem}
              onPress={() => {
                closeSheet();
                setJoinModalVisible(true);
              }}
            >
              <View style={[styles.iconCircle, { backgroundColor: "#E6F4EA" }]}>
                <Ionicons name="link-outline" size={20} color="#34A853" />
              </View>
              <View>
                <Text style={styles.sheetTitle}>Join via code</Text>
                <Text style={styles.sheetSubtitle}>
                  Enter a group invite code
                </Text>
              </View>
            </TouchableOpacity>

            {/* CREATE GROUP */}
            <TouchableOpacity
              style={styles.sheetItem}
              onPress={() => {
                closeSheet();
                navigation.navigate("CreateGroup");
              }}
            >
              <View style={[styles.iconCircle, { backgroundColor: "#EEF2FF" }]}>
                <Ionicons name="people-outline" size={20} color="#5B7FFF" />
              </View>
              <View>
                <Text style={styles.sheetTitle}>New group</Text>
                <Text style={styles.sheetSubtitle}>
                  Create a shared ride group
                </Text>
              </View>
            </TouchableOpacity>

            {/* INSTANT RIDE */}
            <TouchableOpacity
              style={styles.sheetItem}
              onPress={() => {
                closeSheet();
                navigation.navigate("CreateRide");
              }}
            >
              <View style={[styles.iconCircle, { backgroundColor: "#FFF4E5" }]}>
                <Ionicons name="car-outline" size={20} color="#FB8C00" />
              </View>
              <View>
                <Text style={styles.sheetTitle}>Start instant ride</Text>
                <Text style={styles.sheetSubtitle}>
                  Quick ride without a group
                </Text>
              </View>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
    padding: 20,
  },

  header: {
    marginTop: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  appName: {
    fontSize: 22,
    fontWeight: "700",
  },

  tagline: {
    color: "#777",
  },

  profile: {
    backgroundColor: "#eee",
    padding: 12,
    borderRadius: 20,
  },

  sectionTitle: {
    marginTop: 25,
    fontWeight: "600",
    fontSize: 16,
  },

  groupCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    marginTop: 10,
  },

  groupAvatar: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: "#5B7FFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  groupAvatarText: {
    color: "#fff",
    fontWeight: "700",
  },

  groupName: {
    fontWeight: "600",
    fontSize: 15,
  },

  groupMeta: {
    fontSize: 12,
    color: "#777",
    marginTop: 3,
  },

  rideCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    marginTop: 10,
  },

  rideTitle: {
    fontWeight: "600",
  },

  rideSub: {
    color: "#777",
    marginTop: 5,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyTitle: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: "600",
  },

  emptyDesc: {
    color: "#777",
    marginTop: 10,
    textAlign: "center",
    paddingHorizontal: 40,
  },

  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    backgroundColor: "#5B7FFF",
    padding: 18,
    borderRadius: 30,
    elevation: 5,
  },
  primaryButton: {
    backgroundColor: "#5B7FFF",
    padding: 18,
    borderRadius: 30,
    marginTop: 25,
    width: "100%",
    alignItems: "center",
  },

  primaryText: {
    color: "#fff",
    fontWeight: "600",
  },

  outlineButton: {
    borderWidth: 1,
    borderColor: "#5B7FFF",
    padding: 18,
    borderRadius: 30,
    marginTop: 15,
    width: "100%",
    alignItems: "center",
  },

  outlineText: {
    color: "#5B7FFF",
    fontWeight: "600",
  },

  tip: {
    marginTop: 20,
    color: "#888",
    fontSize: 12,
    textAlign: "center",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalBox: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 20,
  },

  modalInput: {
    borderBottomWidth: 1,
    borderColor: "#ccc",
    paddingVertical: 10,
    marginBottom: 20,
    fontSize: 16,
    letterSpacing: 2,
  },

  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  modalButton: {
    backgroundColor: "#5B7FFF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },

  dragHandle: {
    width: 40,
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 5,
    alignSelf: "center",
    marginBottom: 15,
  },

  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },

  sheetTitle: {
    fontWeight: "600",
    fontSize: 15,
  },

  sheetSubtitle: {
    color: "#777",
    fontSize: 12,
    marginTop: 2,
  },

  sheetOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },

  sheetContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },

  sheetItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
  },
});
