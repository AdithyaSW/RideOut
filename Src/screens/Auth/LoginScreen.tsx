import { FirebaseRecaptchaVerifierModal } from "expo-firebase-recaptcha";
import { PhoneAuthProvider } from "firebase/auth";
import React, { useRef, useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { auth } from "../../services/firebase";

export default function LoginScreen({ navigation }: any) {
  const recaptchaVerifier = useRef<any>(null);
  const [phone, setPhone] = useState("");

  const sendOTP = async () => {
    const provider = new PhoneAuthProvider(auth);

    const id = await provider.verifyPhoneNumber(
      "+91" + phone,
      recaptchaVerifier.current,
    );

    navigation.navigate("OTP", { verificationId: id, phone });
  };

  return (
    <View style={styles.container}>
      <FirebaseRecaptchaVerifierModal
        ref={recaptchaVerifier}
        firebaseConfig={auth.app.options}
      />

      {/* HEADER */}
      <Text style={styles.title}>RideOut</Text>
      <Text style={styles.subtitle}>Ride together.</Text>
      <Text style={styles.desc}>
        Group navigation with safety features built right in.
      </Text>

      {/* INPUT */}
      <Text style={styles.label}>Enter mobile number</Text>

      <View style={styles.inputBox}>
        <Text style={styles.country}>🇮🇳 +91</Text>
        <TextInput
          placeholder="Enter Mobile Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          style={styles.input}
        />
      </View>

      <Text style={styles.info}>
        We'll send you a 6-digit verification code.
      </Text>

      {/* BUTTON */}
      <TouchableOpacity style={styles.button} onPress={sendOTP}>
        <Text style={styles.buttonText}>Verify Number</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>
        By continuing, you agree to our Terms & Privacy Policy.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#F5F7FB",
  },

  title: {
    fontSize: 32,
    fontWeight: "800",
    marginTop: 40,
  },

  subtitle: {
    fontSize: 22,
    fontWeight: "600",
    color: "#555",
    marginTop: 5,
  },

  desc: {
    marginTop: 10,
    color: "#777",
    fontSize: 14,
  },

  label: {
    marginTop: 60,
    fontSize: 16,
    fontWeight: "600",
  },

  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 15,
    marginTop: 10,
  },

  country: {
    marginRight: 10,
    fontWeight: "600",
  },

  input: {
    flex: 1,
    fontSize: 16,
  },

  info: {
    marginTop: 10,
    fontSize: 12,
    color: "#888",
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

  footer: {
    position: "absolute",
    bottom: 20,
    alignSelf: "center",
    fontSize: 12,
    color: "#999",
  },
});
