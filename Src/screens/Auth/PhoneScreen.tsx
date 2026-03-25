import { signInWithPhoneNumber } from "firebase/auth";
import React, { useState } from "react";
import { Button, Text, TextInput, View } from "react-native";
import { auth } from "../../services/firebase";

export default function PhoneScreen({ navigation }: any) {
  const [phone, setPhone] = useState("");

  const sendOTP = async () => {
    try {
      const confirmation = await signInWithPhoneNumber(auth, phone);
      navigation.navigate("OTP", { confirmation });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text>Enter Phone</Text>
      <TextInput
        placeholder="+91XXXXXXXXXX"
        value={phone}
        onChangeText={setPhone}
        style={{ borderWidth: 1, marginVertical: 10 }}
      />
      <Button title="Send OTP" onPress={sendOTP} />
    </View>
  );
}
