import { PhoneAuthProvider, signInWithCredential } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import React, { useEffect, useRef, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, firestore } from "../../services/firebase";

import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";

export default function OTPScreen({ route, navigation }: any) {
  const { verificationId, phone } = route.params;

  const [code, setCode] = useState("");
  const [timer, setTimer] = useState(30);
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  const inputRef = useRef<TextInput>(null);

  const shake = useSharedValue(0);

  // 🔥 AUTO VERIFY

  useEffect(() => {
    if (code.length === 6 && !verified) {
      setVerified(true);
      verifyOTP();
    }
  }, [code]);

  // ⏱ TIMER
  useEffect(() => {
    if (timer === 0) return;

    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // 🔥 SHAKE STYLE
  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shake.value }],
  }));

  const verifyOTP = async () => {
    if (loading) return;

    try {
      setLoading(true);

      const credential = PhoneAuthProvider.credential(verificationId, code);

      const userCred = await signInWithCredential(auth, credential);
      const user = userCred.user;

      // 🔥 CHECK IF USER EXISTS
      const userRef = doc(firestore, "users", user.uid);
      const snapshot = await getDoc(userRef);

      if (!snapshot.exists()) {
        await setDoc(userRef, {
          uid: user.uid,
          phone: user.phoneNumber,
          name: "New Rider",
          avatar: "",
          createdAt: Date.now(),
        });
      }

      navigation.replace("Home");
    } catch (err) {
      setLoading(false);
    }
  };
  return (
    <View style={styles.container}>
      <Text style={styles.title}>RideOut</Text>

      <Text style={styles.subtitle}>Enter the 6-digit code sent to</Text>

      <Text style={styles.phone}>
        +91 {phone}{" "}
        <Text style={{ color: "#5B7FFF" }} onPress={() => navigation.goBack()}>
          Change number
        </Text>
      </Text>

      {/* 🔥 HIDDEN INPUT */}
      <TextInput
        ref={inputRef}
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        maxLength={6}
        style={styles.hiddenInput}
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
      />

      {/* 🔥 OTP BOXES */}
      <Animated.View style={[styles.otpRow, shakeStyle]}>
        {Array(6)
          .fill(0)
          .map((_, i) => {
            const isActive = i === code.length;

            return (
              <TouchableOpacity
                key={i}
                onPress={() => inputRef.current?.focus()}
                activeOpacity={0.8}
              >
                <Animated.View
                  style={[
                    styles.otpBox,
                    {
                      borderColor: isActive ? "#5B7FFF" : "#ccc",
                      transform: [
                        {
                          scale: isActive ? 1.15 : 1,
                        },
                      ],
                    },
                  ]}
                >
                  <Text style={styles.otpText}>{code[i] || ""}</Text>
                </Animated.View>
              </TouchableOpacity>
            );
          })}
      </Animated.View>

      {/* ⏱ RESEND */}
      <Text style={styles.resend}>
        {timer > 0
          ? `Resend code in 00:${timer.toString().padStart(2, "0")}`
          : "Resend OTP"}
      </Text>

      {/* 🔥 BUTTON */}
      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.6 }]}
        onPress={verifyOTP}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Verifying..." : "Verify"}
        </Text>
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
    fontSize: 30,
    fontWeight: "800",
    marginTop: 40,
  },

  subtitle: {
    marginTop: 20,
    fontSize: 16,
    color: "#666",
  },

  phone: {
    marginTop: 5,
    fontWeight: "600",
  },

  hiddenInput: {
    position: "absolute",
    opacity: 0,
  },

  otpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
  },

  otpBox: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },

  otpText: {
    fontSize: 20,
    fontWeight: "700",
  },

  resend: {
    marginTop: 20,
    color: "#888",
    textAlign: "center",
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
