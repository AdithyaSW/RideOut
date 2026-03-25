import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import {
    getDownloadURL,
    ref as storageRef,
    uploadBytes,
} from "firebase/storage";
import React, { useEffect, useState } from "react";
import {
    Alert,
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { firestore, storage } from "../../services/firebase";

export default function EditGroupScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const { groupId } = route.params;

  const [groupName, setGroupName] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState<string | null>(null);

  // 🔥 LOAD EXISTING DATA
  useEffect(() => {
    const fetchGroup = async () => {
      const docRef = doc(firestore, "groups", groupId);
      const snap = await getDoc(docRef);

      if (snap.exists()) {
        const data = snap.data();
        setGroupName(data.groupName || "");
        setDescription(data.description || "");
        setImage(data.image || null);
      }
    };

    fetchGroup();
  }, []);

  // 📸 PICK IMAGE
  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      quality: 0.7,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // ☁️ UPLOAD IMAGE
  const uploadImage = async () => {
    if (!image || image.startsWith("http")) return image;

    const response = await fetch(image);
    const blob = await response.blob();

    const fileRef = storageRef(storage, `groupImages/${groupId}`);

    await uploadBytes(fileRef, blob);
    return await getDownloadURL(fileRef);
  };

  // 💾 SAVE
  const handleSave = async () => {
    try {
      if (!groupName.trim()) {
        Alert.alert("Missing name", "Enter group name");
        return;
      }

      const imageUrl = await uploadImage();

      await updateDoc(doc(firestore, "groups", groupId), {
        groupName,
        description,
        image: imageUrl,
      });

      navigation.goBack();
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} />
        </TouchableOpacity>

        <Text style={styles.title}>Edit Group</Text>

        <TouchableOpacity onPress={handleSave}>
          <Text style={styles.save}>Save</Text>
        </TouchableOpacity>
      </View>

      {/* IMAGE */}
      <TouchableOpacity style={styles.imageBox} onPress={pickImage}>
        {image ? (
          <Image source={{ uri: image }} style={styles.image} />
        ) : (
          <Text style={styles.avatarText}>{groupName?.charAt(0) || "G"}</Text>
        )}

        <View style={styles.cameraIcon}>
          <Ionicons name="camera" size={16} color="#fff" />
        </View>
      </TouchableOpacity>

      {/* NAME */}
      <Text style={styles.label}>Group Name</Text>
      <TextInput
        value={groupName}
        onChangeText={setGroupName}
        style={styles.input}
      />

      {/* DESCRIPTION */}
      <Text style={styles.label}>Description</Text>
      <TextInput
        placeholder="Add a description"
        value={description}
        onChangeText={setDescription}
        style={[styles.input, { height: 100 }]}
        multiline
      />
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

  title: {
    fontWeight: "700",
    fontSize: 18,
  },

  save: {
    color: "#5B7FFF",
    fontWeight: "600",
  },

  imageBox: {
    alignSelf: "center",
    marginTop: 40,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#DCEFEA",
    justifyContent: "center",
    alignItems: "center",
  },

  image: {
    width: "100%",
    height: "100%",
    borderRadius: 60,
  },

  avatarText: {
    fontSize: 30,
    fontWeight: "700",
    color: "#2A9D8F",
  },

  cameraIcon: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "#5B7FFF",
    padding: 8,
    borderRadius: 20,
  },

  label: {
    marginTop: 30,
    fontWeight: "600",
  },

  input: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    marginTop: 10,
  },
});
