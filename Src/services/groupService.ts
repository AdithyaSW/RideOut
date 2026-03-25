import { doc, setDoc } from "firebase/firestore";
import { auth, firestore } from "./firebase";

const generateCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

export const createGroup = async (name: string, description: string) => {
  const groupId = Date.now().toString();
  const inviteCode = generateCode();

  await setDoc(doc(firestore, "groups", groupId), {
    name,
    description,
    adminId: auth.currentUser?.uid,
    members: [auth.currentUser?.uid],
    inviteCode,
    createdAt: Date.now(),
  });

  return groupId;
};

// Join Group BY Code

import {
    collection,
    getDocs,
    query,
    updateDoc,
    where
} from "firebase/firestore";

export const joinGroup = async (code: string) => {
  const q = query(
    collection(firestore, "groups"),
    where("inviteCode", "==", code),
  );
  const snapshot = await getDocs(q);

  if (snapshot.empty) throw new Error("Invalid Code");

  const groupDoc = snapshot.docs[0];
  const groupId = groupDoc.id;
  const data = groupDoc.data();

  await updateDoc(doc(firestore, "groups", groupId), {
    members: [...data.members, auth.currentUser?.uid],
  });

  return groupId;
};
