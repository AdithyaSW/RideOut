import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as Linking from "expo-linking";
import * as Sharing from "expo-sharing";
import { deleteDoc, doc, onSnapshot } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { firestore } from "../../services/firebase";

export default function GroupDetailsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const { groupId } = route.params;

  const [group, setGroup] = useState<any>(null);
  const [menuVisible, setMenuVisible] = useState(false);

  useEffect(() => {
    const unsub = onSnapshot(doc(firestore, "groups", groupId), (docSnap) => {
      if (docSnap.exists()) {
        setGroup(docSnap.data());
      }
    });

    return () => unsub();
  }, []);

  //Invite function
  const handleInvite = async () => {
    const link = Linking.createURL(`join/${groupId}`);
    await Sharing.shareAsync(link);
  };

  // Delete group function

  const handleDeleteGroup = async () => {
    try {
      await deleteDoc(doc(firestore, "groups", groupId));
      setMenuVisible(false);
      navigation.navigate("Home");
    } catch (err) {
      console.log("Delete error:", err);
    }
  };

  if (!group) return null;

  const members = group.members ? Object.entries(group.members) : [];

  const createdDate = new Date(group.createdAt).toDateString();

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Group Details</Text>

        <TouchableOpacity onPress={() => setMenuVisible(true)}>
          <Ionicons name="ellipsis-vertical" size={20} />
        </TouchableOpacity>
      </View>

      {/* AVATAR */}
      <View style={styles.avatarContainer}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{group.groupName?.charAt(0)}</Text>
        </View>

        <Text style={styles.groupName}>{group.groupName}</Text>

        <Text style={styles.meta}>
          {createdDate} • {members.length} member
          {members.length !== 1 && "s"}
        </Text>
      </View>

      {/* STATS */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons name="bicycle-outline" size={20} color="#27AE60" />
          <Text style={styles.statTitle}>Total rides</Text>
          <Text style={styles.statValue}>{group.totalRides || 0}</Text>
        </View>

        <View style={styles.statCard}>
          <Ionicons name="navigate-outline" size={20} color="#EB5757" />
          <Text style={styles.statTitle}>Distance</Text>
          <Text style={styles.statValue}>{group.totalDistance || "0 km"}</Text>
        </View>
      </View>

      {/* MEMBERS */}
      <Text style={styles.sectionTitle}>Participants</Text>

      <FlatList
        data={members}
        keyExtractor={(_, i) => i.toString()}
        renderItem={({ item }) => {
          const [key, value] = item;

          return (
            <View style={styles.memberCard}>
              <View style={styles.memberAvatar}>
                <Text style={styles.memberAvatarText}>
                  {key.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View>
                <Text style={styles.memberName}>
                  {key === group.createdBy ? "You" : key}
                </Text>

                <Text style={styles.memberPhone}>
                  {typeof value === "string" ? value : ""}
                </Text>
              </View>
            </View>
          );
        }}
      />
      <Modal visible={menuVisible} transparent animationType="slide">
        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.sheet}>
            <View style={styles.handle} />

            {/* EDIT GROUP */}
            <TouchableOpacity
              style={styles.option}
              onPress={() => {
                setMenuVisible(false);
                navigation.navigate("EditGroup", { groupId });
              }}
            >
              <View style={styles.iconCircleBlue}>
                <Ionicons name="pencil" size={20} color="#5B7FFF" />
              </View>

              <View>
                <Text style={styles.optionTitle}>Modify group</Text>
                <Text style={styles.optionSub}>Update name or image</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* INVITE */}
            <TouchableOpacity
              style={styles.option}
              onPress={() => {
                setMenuVisible(false);
                handleInvite();
              }}
            >
              <View style={styles.iconCircleGreen}>
                <Ionicons name="link-outline" size={20} color="#34C759" />
              </View>

              <View>
                <Text style={styles.optionTitle}>Share invite</Text>
                <Text style={styles.optionSub}>Send access link</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* ADD MEMBERS */}
            <TouchableOpacity style={styles.option}>
              <View style={styles.iconCirclePurple}>
                <Ionicons name="person-add-outline" size={20} color="#7B61FF" />
              </View>

              <View>
                <Text style={styles.optionTitle}>Add participants</Text>
                <Text style={styles.optionSub}>Include more riders</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.divider} />

            {/* DELETE */}
            <TouchableOpacity style={styles.option} onPress={handleDeleteGroup}>
              <View style={styles.iconCircleRed}>
                <Ionicons name="trash-outline" size={20} color="#FF3B30" />
              </View>

              <View>
                <Text style={[styles.optionTitle, { color: "#FF3B30" }]}>
                  Remove group
                </Text>
                <Text style={styles.optionSub}>This cannot be undone</Text>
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
    padding: 20,
  },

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

  avatarContainer: {
    alignItems: "center",
    marginTop: 30,
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FF9500",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "700",
  },

  groupName: {
    marginTop: 15,
    fontSize: 20,
    fontWeight: "700",
  },

  meta: {
    marginTop: 5,
    color: "#777",
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
  },

  statCard: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    width: "48%",
  },

  statTitle: {
    marginTop: 5,
    fontSize: 12,
    color: "#777",
  },

  statValue: {
    fontWeight: "700",
    marginTop: 5,
  },

  sectionTitle: {
    marginTop: 25,
    fontWeight: "700",
  },

  memberCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    marginTop: 10,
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
    fontWeight: "600",
  },

  memberPhone: {
    color: "#777",
    fontSize: 12,
  },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "flex-end",
  },

  sheet: {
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

  divider: {
    height: 1,
    backgroundColor: "#eee",
  },

  optionTitle: {
    fontSize: 15,
    fontWeight: "600",
  },

  optionSub: {
    fontSize: 12,
    color: "#777",
  },

  iconCircleBlue: {
    backgroundColor: "#EEF2FF",
    padding: 12,
    borderRadius: 30,
    marginRight: 15,
  },

  iconCircleGreen: {
    backgroundColor: "#E8F8EF",
    padding: 12,
    borderRadius: 30,
    marginRight: 15,
  },

  iconCirclePurple: {
    backgroundColor: "#F3F0FF",
    padding: 12,
    borderRadius: 30,
    marginRight: 15,
  },

  iconCircleRed: {
    backgroundColor: "#FFEAEA",
    padding: 12,
    borderRadius: 30,
    marginRight: 15,
  },
});
