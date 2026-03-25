import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { doc, onSnapshot } from "firebase/firestore";
import React, { useEffect, useState } from "react";

import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, firestore } from "../../services/firebase";

export default function GroupScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const { groupId } = route.params;

  const [group, setGroup] = useState<any>(null);
  const user = auth.currentUser;
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(firestore, "groups", groupId), (docSnap) => {
      if (docSnap.exists()) {
        setGroup(docSnap.data());
      }
    });

    return () => unsub();
  }, []);

  if (!group) return null;

  const members = group.members ? Object.keys(group.members) : [];
  const membersCount = members.length;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setMenuVisible(true)}>
            <Ionicons name="ellipsis-vertical" size={20} />
          </TouchableOpacity>
        </View>

        {/* GROUP INFO */}
        <View style={styles.groupInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{group.groupName?.charAt(0)}</Text>
          </View>

          <Text style={styles.title}>{group.groupName}</Text>

          <Text style={styles.subtitle}>
            {membersCount} participant{membersCount !== 1 && "s"}
          </Text>
        </View>

        {/* MEMBERS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Participants</Text>

          {members.map((m, i) => {
            let displayName = "Member";

            if (m === user?.uid) displayName = "You";
            else if (m.startsWith("manual_")) displayName = "Invited Member";

            return (
              <View key={i} style={styles.memberCard}>
                <View style={styles.memberLeft}>
                  <View style={styles.memberAvatar}>
                    <Text style={styles.memberAvatarText}>
                      {displayName.charAt(0)}
                    </Text>
                  </View>

                  <Text style={styles.memberName}>{displayName}</Text>
                </View>

                <Ionicons name="chevron-forward" size={18} color="#bbb" />
              </View>
            );
          })}
        </View>

        {/* EMPTY STATE */}
        <View style={styles.emptyContainer}>
          <Ionicons name="navigate-outline" size={60} color="#5B7FFF" />

          <Text style={styles.emptyTitle}>No rides yet</Text>

          <Text style={styles.emptyDesc}>
            Create a ride and track your group in real-time.
          </Text>
        </View>
      </ScrollView>

      {/* FIXED BUTTON */}
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate("Map", { groupId })}
      >
        <Ionicons name="add" size={20} color="#fff" />
        <Text style={styles.buttonText}>Start Ride</Text>
      </TouchableOpacity>
      <Modal visible={menuVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.overlay}
          onPress={() => setMenuVisible(false)}
          activeOpacity={1}
        >
          <View style={styles.bottomSheet}>
            <View style={styles.handle} />

            {/* OPTION 1 */}
            <TouchableOpacity style={styles.option}>
              <View style={styles.iconCircleGreen}>
                <Ionicons name="link-outline" size={20} color="#2ECC71" />
              </View>

              <View>
                <Text style={styles.optionTitle}>Share invite link</Text>
                <Text style={styles.optionSub}>Send link to join group</Text>
              </View>
            </TouchableOpacity>

            {/* OPTION 2 */}
            <TouchableOpacity style={styles.option}>
              <View style={styles.iconCircleBlue}>
                <Ionicons name="person-add-outline" size={20} color="#5B7FFF" />
              </View>

              <View>
                <Text style={styles.optionTitle}>Add participants</Text>
                <Text style={styles.optionSub}>Select from contacts</Text>
              </View>
            </TouchableOpacity>

            {/* OPTION 3 */}
            <TouchableOpacity
              style={styles.option}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate("GroupDetails", { groupId });
              }}
            >
              <View style={styles.iconCircleGray}>
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color="#555"
                />
              </View>

              <View>
                <Text style={styles.optionTitle}>Group details</Text>
                <Text style={styles.optionSub}>View info and participants</Text>
              </View>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
  },

  header: {
    marginTop: 50,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  groupInfo: {
    alignItems: "center",
    marginTop: 20,
  },

  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#5B7FFF",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "700",
  },

  title: {
    marginTop: 10,
    fontSize: 18,
    fontWeight: "700",
  },

  subtitle: {
    color: "#777",
    marginTop: 5,
  },

  section: {
    marginTop: 30,
    paddingHorizontal: 20,
  },

  sectionTitle: {
    fontWeight: "600",
    marginBottom: 10,
  },

  memberCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 15,
    marginBottom: 10,
    elevation: 2,
  },

  memberLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#5B7FFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  memberAvatarText: {
    color: "#fff",
    fontWeight: "600",
  },

  memberName: {
    fontWeight: "500",
  },

  emptyContainer: {
    alignItems: "center",
    marginTop: 60,
    paddingHorizontal: 30,
  },

  emptyTitle: {
    marginTop: 20,
    fontSize: 18,
    fontWeight: "600",
  },

  emptyDesc: {
    textAlign: "center",
    marginTop: 10,
    color: "#777",
  },

  button: {
    position: "absolute",
    bottom: 30,
    left: 20,
    right: 20,
    flexDirection: "row",
    backgroundColor: "#5B7FFF",
    padding: 18,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
    marginLeft: 10,
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },

  bottomSheet: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },

  handle: {
    width: 50,
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 5,
    alignSelf: "center",
    marginBottom: 15,
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
  },

  iconCircleGreen: {
    backgroundColor: "#EAFAF1",
    padding: 12,
    borderRadius: 30,
    marginRight: 15,
  },

  iconCircleBlue: {
    backgroundColor: "#EEF2FF",
    padding: 12,
    borderRadius: 30,
    marginRight: 15,
  },

  optionTitle: {
    fontWeight: "600",
    fontSize: 15,
  },

  optionSub: {
    fontSize: 12,
    color: "#777",
    marginTop: 2,
  },

  iconCircleGray: {
    backgroundColor: "#F1F1F1",
    padding: 12,
    borderRadius: 30,
    marginRight: 15,
  },
});
