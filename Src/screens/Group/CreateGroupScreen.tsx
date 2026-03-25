import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Contacts from "expo-contacts";
import * as ImagePicker from "expo-image-picker";
import { doc, setDoc } from "firebase/firestore";
import {
  getDownloadURL,
  ref as storageRef,
  uploadBytes,
} from "firebase/storage";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { auth, firestore, storage } from "../../services/firebase"; // ✅ FIXED

export default function CreateGroupScreen() {
  const navigation = useNavigation<any>();

  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");
  const [allowInvites, setAllowInvites] = useState(true);
  const [image, setImage] = useState<string | null>(null);

  const [members, setMembers] = useState<string[]>([]);
  const [manualInput, setManualInput] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [searchStatus, setSearchStatus] = useState<"idle" | "exists" | "new">(
    "idle",
  );

  const removeMember = (index: number) => {
    setMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const filteredMembers = members.filter((m) =>
    m.toLowerCase().includes(manualInput.toLowerCase()),
  );

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  // 🔹 IMAGE PICKER
  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // 🔹 UPLOAD IMAGE
  const uploadImage = async () => {
    if (!image) return "";

    const response = await fetch(image);
    const blob = await response.blob();

    const fileRef = storageRef(storage, `groupImages/${Date.now()}`);

    await uploadBytes(fileRef, blob);
    return await getDownloadURL(fileRef);
  };

  // 🔹 ADD CONTACT (MANUAL MODAL)
  const handleAddContact = () => {
    if (!contactName || !contactPhone) return;

    const newMember = `${contactName} (${contactPhone})`;

    if (members.includes(newMember)) {
      Alert.alert("Already added");
      return;
    }

    setMembers((prev) => [...prev, newMember]);

    setContactName("");
    setContactPhone("");
    setModalVisible(false);
  };

  // 🔹 CONTACT PICKER
  const pickContact = async () => {
  const { status } = await Contacts.requestPermissionsAsync();
  if (status !== "granted") return;

  const { data } = await Contacts.getContactsAsync({
    fields: [Contacts.Fields.PhoneNumbers],
  });

  navigation.navigate("SelectContacts", { contacts: data });
};

  // 🔥 CREATE GROUP (FINAL FIX)
  const handleCreateGroup = async () => {
    try {
      const user = auth.currentUser;

      if (!user) {
        Alert.alert("Error", "User not logged in");
        return;
      }

      if (!groupName.trim()) {
        Alert.alert("Enter group name");
        return;
      }

      const groupId = Math.random().toString(36).substring(2, 8).toUpperCase();

      let imageUrl = "";
      if (image) {
        imageUrl = await uploadImage();
      }

      const formattedMembers = members.reduce((acc: any, phone, index) => {
        if (!phone) return acc;
        acc[`manual_${index}`] = phone;
        return acc;
      }, {});

      await setDoc(doc(firestore, "groups", groupId), {
        groupName,
        description: description || "",
        allowInvites,
        image: imageUrl,
        createdBy: user.uid,
        createdAt: Date.now(),

        members: {
          [user.uid]: true,
          ...formattedMembers,
        },
      });

      // ✅ CORRECT FLOW
      navigation.replace("GroupScreen", { groupId });
    } catch (err: any) {
      console.log("🔥 ERROR:", err);
      Alert.alert("Error", err.message);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} />
        </TouchableOpacity>

        <Text style={styles.title}>Create Group</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* IMAGE */}
      <TouchableOpacity style={styles.imageBox} onPress={pickImage}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <MaterialIcons name="photo-camera" size={28} color="#999" />
        )}
      </TouchableOpacity>

      {/* NAME */}
      <Text style={styles.label}>Group name</Text>
      <TextInput
        placeholder="e.g. Night Riders"
        value={groupName}
        onChangeText={setGroupName}
        style={styles.input}
      />

      {/* DESCRIPTION */}
      <Text style={styles.label}>Description</Text>
      <TextInput
        placeholder="Short details about the group"
        value={description}
        onChangeText={setDescription}
        style={[styles.input, { height: 100 }]}
        multiline
      />

      {/* MEMBERS */}
      <Text style={styles.label}>Participants</Text>

      <View style={styles.memberRow}>
        <TouchableOpacity style={styles.memberBox} onPress={pickContact}>
          <MaterialIcons name="contacts" size={24} color="#5B7FFF" />
          <Text style={styles.memberText}>From contacts</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.memberBox}
          onPress={() => setModalVisible(true)}
        >
          <MaterialIcons name="edit" size={24} color="#5B7FFF" />
          <Text style={styles.memberText}>Manual entry</Text>
        </TouchableOpacity>
      </View>

      {/* LIST */}
      {members.map((m, i) => {
        const name = m.split("(")[0];

        return (
          <View key={i} style={styles.memberCard}>
            <View style={styles.memberLeft}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{getInitials(name)}</Text>
              </View>

              <View>
                <Text style={styles.memberName}>{name}</Text>
                <Text style={styles.memberPhone}>{m}</Text>
              </View>
            </View>

            <TouchableOpacity onPress={() => removeMember(i)}>
              <Ionicons name="close" size={20} color="#FF3B30" />
            </TouchableOpacity>
          </View>
        );
      })}

      {/* BUTTON */}
      <TouchableOpacity style={styles.button} onPress={handleCreateGroup}>
        <Text style={styles.buttonText}>Create Group</Text>
      </TouchableOpacity>

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add participant</Text>

            <TextInput
              placeholder="Name"
              value={contactName}
              onChangeText={setContactName}
              style={styles.modalInput}
            />

            <TextInput
              placeholder="Phone"
              value={contactPhone}
              onChangeText={setContactPhone}
              style={styles.modalInput}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalButton}
                onPress={handleAddContact}
              >
                <Text style={{ color: "#fff" }}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
    padding: 20,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 40,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
  },

  imageBox: {
    alignSelf: "center",
    marginTop: 30,
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },

  label: {
    marginTop: 25,
    fontWeight: "600",
  },

  input: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    marginTop: 10,
  },

  settingBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    marginTop: 10,
  },

  settingTitle: {
    fontWeight: "600",
  },

  settingDesc: {
    color: "#777",
    fontSize: 12,
  },

  memberRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },

  memberBox: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 15,
    width: "48%",
    alignItems: "center",
  },

  emptyText: {
    textAlign: "center",
    marginTop: 20,
    color: "#999",
  },

  button: {
    marginTop: 30,
    backgroundColor: "#5B7FFF",
    padding: 18,
    borderRadius: 30,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },

  image: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
  },

  memberText: {
    marginTop: 5,
    fontSize: 13,
  },

  memberItem: {
    marginTop: 5,
    color: "#333",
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
    marginBottom: 20,
    paddingVertical: 5,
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

  highlight: {
    backgroundColor: "#DCE4FF",
    color: "#3B5BDB",
    fontWeight: "600",
  },

  memberCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 15,
    marginTop: 10,
  },

  memberLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#5B7FFF",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  avatarText: {
    color: "#fff",
    fontWeight: "600",
  },

  memberName: {
    fontWeight: "600",
  },

  memberPhone: {
    fontSize: 12,
    color: "#777",
  },
});
