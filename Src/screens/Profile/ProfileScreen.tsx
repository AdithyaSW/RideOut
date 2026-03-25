import * as ImagePicker from "expo-image-picker";
import { doc, getDoc, setDoc } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import {
    Alert,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { auth, firestore, storage } from "../../services/firebase";

const BLOOD_OPTIONS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

export default function ProfileScreen({ navigation }: any) {
  const user = auth.currentUser;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Basic Info
  const [name, setName] = useState("");
  const [dob, setDob] = useState("");
  const [avatar, setAvatar] = useState("");

  // Emergency
  const [contactName, setContactName] = useState("");
  const [relation, setRelation] = useState("");
  const [contactPhone, setContactPhone] = useState("");

  // Medical
  const [blood, setBlood] = useState("");
  const [medications, setMedications] = useState("");
  const [allergies, setAllergies] = useState("");

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", () => {
      const selected = navigation
        .getState()
        ?.routes.find((r: any) => r.name === "Profile")?.params?.selectedImage;

      if (selected) {
        setAvatar(selected);
        navigation.setParams({ selectedImage: null });
      }
    });

    return unsubscribe;
  }, [navigation]);

  // Load existing data
  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;

      const snap = await getDoc(doc(firestore, "users", user.uid));

      if (snap.exists()) {
        const data = snap.data();

        setName(data.name || "");
        setDob(data.dob || "");
        setAvatar(data.avatar || "");

        setContactName(data.emergencyContact?.name || "");
        setRelation(data.emergencyContact?.relation || "");
        setContactPhone(data.emergencyContact?.phone || "");

        setBlood(data.medical?.bloodGroup || "");
        setMedications(data.medical?.medications || "");
        setAllergies(data.medical?.allergies || "");
      }

      setLoading(false);
    };

    loadProfile();
  }, []);

  // Pick image
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false, // important
      quality: 0.7,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;

      navigation.navigate("ImagePreview", {
        imageUri: uri,
        onSelect: (selectedUri: string) => {
          setAvatar(selectedUri);
        },
      });
    }
  };
  // Upload avatar
  const uploadAvatar = async () => {
    if (!avatar || avatar.startsWith("http")) return avatar;

    const response = await fetch(avatar);
    const blob = await response.blob();

    const fileRef = ref(storage, `avatars/${user?.uid}`);

    await uploadBytes(fileRef, blob);
    return await getDownloadURL(fileRef);
  };

  // Validation
  const validate = () => {
    if (
      !name.trim() ||
      !dob.trim() ||
      !contactName.trim() ||
      !relation.trim() ||
      !contactPhone.trim() ||
      !blood
    ) {
      Alert.alert("All required fields must be filled");
      return false;
    }
    return true;
  };

  // Save
  const handleSave = async () => {
    if (!validate()) return;

    if (!user) {
      Alert.alert("User not found");
      return;
    }

    try {
      console.log("Saving profile...");

      const avatarUrl = (await uploadAvatar()) || "";

      await setDoc(
        doc(firestore, "users", user.uid),
        {
          uid: user.uid,
          phone: user.phoneNumber || "",
          name: name || "",
          avatar: avatarUrl,
          dob: dob || "",

          emergencyContact: {
            name: contactName || "",
            relation: relation || "",
            phone: contactPhone || "",
          },

          medical: {
            bloodGroup: blood || "",
            medications: medications || "",
            allergies: allergies || "",
          },

          profileCompleted: true,
        },
        { merge: true },
      );

      console.log("Saved successfully");

      navigation.goBack();
    } catch (err: any) {
      console.log("SAVE ERROR:", err);
      Alert.alert("Error", err?.message || "Something went wrong");
    }
  };

  if (loading) {
    return (
      <View style={styles.loader}>
        <Text>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} />
        </TouchableOpacity>

        <Text style={styles.topTitle}>Profile</Text>

        <View style={{ width: 24 }} />
      </View>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.avatarWrapper} onPress={pickImage}>
          {avatar ? (
            <Image source={{ uri: avatar }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarText}>
                {name?.charAt(0)?.toUpperCase() || "U"}
              </Text>
            </View>
          )}

          <View style={styles.editBadge}>
            <Ionicons name="camera-outline" size={20} color="#fff" />
          </View>
        </TouchableOpacity>

        <Text style={styles.name}>{name || "Your Name"}</Text>
        <Text style={styles.memberText}>Member</Text>
      </View>

      {/* ABOUT */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>About You</Text>

        <Text style={styles.cardSubtitle}>
          This information will be visible to your ride groups.
        </Text>

        <View style={styles.inputBox}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            placeholder="Enter your full name"
            value={name}
            onChangeText={setName}
            style={styles.input}
          />
        </View>

        <View style={styles.inputBox}>
          <Text style={styles.label}>Date of Birth</Text>
          <TextInput
            placeholder="DD / MM / YYYY"
            value={dob}
            onChangeText={setDob}
            style={styles.input}
          />
          <Text style={styles.helperText}>
            Used for safety and identification
          </Text>
        </View>

        <View style={styles.inputBox}>
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            value={user?.phoneNumber || ""}
            editable={false}
            style={[styles.input, { opacity: 0.6 }]}
          />
          <Text style={styles.helperText}>
            Verified number linked to your account
          </Text>
        </View>
      </View>

      {/* EMERGENCY */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Emergency Contact</Text>

        <Text style={styles.cardSubtitle}>
          This person will be contacted in case of emergencies during rides.
        </Text>

        <View style={styles.inputBox}>
          <Text style={styles.label}>Contact Name</Text>
          <TextInput
            placeholder="e.g. John Doe"
            value={contactName}
            onChangeText={setContactName}
            style={styles.input}
          />
        </View>

        <View style={styles.inputBox}>
          <Text style={styles.label}>Relation</Text>
          <TextInput
            placeholder="Parent, Friend, Sibling..."
            value={relation}
            onChangeText={setRelation}
            style={styles.input}
          />
        </View>

        <View style={styles.inputBox}>
          <Text style={styles.label}>Phone Number</Text>
          <TextInput
            placeholder="+91XXXXXXXXXX"
            value={contactPhone}
            onChangeText={setContactPhone}
            keyboardType="phone-pad"
            style={styles.input}
          />
          <Text style={styles.helperText}>
            Ensure this number is reachable at all times
          </Text>
        </View>
      </View>

      {/* MEDICAL */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Medical Info</Text>

        <Text style={styles.cardSubtitle}>
          This information may be shared with fellow riders during emergencies.
        </Text>

        {/* BLOOD GROUP */}
        <Text style={styles.label}>Blood Group</Text>

        <View style={styles.bloodContainer}>
          {BLOOD_OPTIONS.map((b) => (
            <TouchableOpacity
              key={b}
              style={[styles.bloodChip, blood === b && styles.bloodSelected]}
              onPress={() => setBlood(b)}
            >
              <Text
                style={[styles.bloodText, blood === b && { color: "#fff" }]}
              >
                {b}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* MEDICATIONS */}
        <View style={styles.inputBox}>
          <Text style={styles.label}>
            Current Medications <Text style={styles.optional}>(Optional)</Text>
          </Text>

          <TextInput
            placeholder="e.g. None or list medications"
            value={medications}
            onChangeText={setMedications}
            style={styles.input}
          />

          <Text style={styles.helperText}>Leave empty if not applicable</Text>
        </View>

        {/* ALLERGIES */}
        <View style={styles.inputBox}>
          <Text style={styles.label}>
            Allergies / Other <Text style={styles.optional}>(Optional)</Text>
          </Text>

          <TextInput
            placeholder="e.g. Dust allergy, Asthma"
            value={allergies}
            onChangeText={setAllergies}
            style={styles.input}
          />

          <Text style={styles.helperText}>
            Include any conditions others should be aware of
          </Text>
        </View>
      </View>

      {/* SAVE BUTTON */}
      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveText}>Save & Continue</Text>
      </TouchableOpacity>

      {/* LOGOUT */}
      <TouchableOpacity style={styles.logout} onPress={() => auth.signOut()}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FB",
    padding: 20,
  },

  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  header: {
    alignItems: "center",
    marginTop: 30,
  },

  avatarWrapper: {
    position: "relative",
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },

  avatarFallback: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#5B7FFF",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#fff",
    fontSize: 40,
    fontWeight: "700",
  },

  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#5B7FFF",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },

  name: {
    marginTop: 12,
    fontSize: 20,
    fontWeight: "700",
  },

  memberText: {
    color: "#777",
    fontSize: 12,
  },

  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 20,
    marginTop: 20,
    elevation: 3,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 15,
  },

  inputBox: {
    marginBottom: 15,
  },

  input: {
    backgroundColor: "#F5F7FB",
    padding: 15,
    borderRadius: 12,
  },

  bloodContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 15,
  },

  bloodChip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: "#eee",
    margin: 5,
  },

  bloodSelected: {
    backgroundColor: "#5B7FFF",
  },

  bloodText: {
    fontWeight: "600",
  },

  saveButton: {
    marginTop: 25,
    backgroundColor: "#5B7FFF",
    padding: 18,
    borderRadius: 30,
    alignItems: "center",
  },

  saveText: {
    color: "#fff",
    fontWeight: "600",
  },

  logout: {
    marginTop: 15,
    backgroundColor: "#FF3B30",
    padding: 18,
    borderRadius: 30,
    alignItems: "center",
    marginBottom: 40,
  },

  logoutText: {
    color: "#fff",
    fontWeight: "600",
  },

  cardSubtitle: {
    fontSize: 13,
    color: "#777",
    marginBottom: 15,
    lineHeight: 18,
  },

  optional: {
    color: "#999",
    fontSize: 11,
  },

  helperText: {
    fontSize: 11,
    color: "#999",
    marginTop: 5,
  },

  label: {
    fontSize: 12,
    color: "#666",
    marginBottom: 5,
    fontWeight: "500",
  },

  topBar: {
    marginTop: 50,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  back: {
    fontSize: 22,
    fontWeight: "600",
  },

  topTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
});
