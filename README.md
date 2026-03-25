# 🚀 RideOut

A real-time group ride coordination mobile app built using React Native (Expo) and Firebase.

RideOut enables users to create ride groups, coordinate trips, and track rides together with a focus on safety and simplicity.

---

## 📱 Features

### 🔐 Authentication

- Phone number login with OTP verification
- Persistent login using Firebase Auth

### 👤 User Profile

- Edit personal details (name, DOB, avatar)
- Emergency contact information
- Medical info (blood group, allergies, medications)

### 👥 Group System

- Create ride groups
- Join via invite code
- Add members manually or via contacts
- Group lobby with participants list

### 🏠 Home Screen

- Displays user groups
- Shows active/upcoming rides (planned)
- Empty state with quick actions:
  - Join group
  - Create group
  - Start instant ride

### 🗺️ Ride System (In Progress)

- Create instant rides
- Map integration with live location
- Stops (fuel, food, break)
- SOS emergency alert system

### 🎨 UI/UX

- Premium bottom sheet interactions
- Smooth animations (Reanimated)
- Clean, modern card-based design

---

## 🧠 Tech Stack

- **Frontend:** React Native (Expo)
- **Navigation:** React Navigation (Stack)
- **Backend:** Firebase
  - Authentication (Phone OTP)
  - Firestore (Database)
  - Storage (Images)
  - Realtime DB (Live tracking)

- **Animations:** React Native Reanimated

---

## 📁 Project Structure

```
Src/
├── components/
├── constants/
├── navigation/
├── screens/
│   ├── Auth/
│   ├── Group/
│   ├── Home/
│   ├── Ride/
│   └── Profile/
└── services/
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository

```
git clone https://github.com/AdithyaSW/RideOut.git
cd rideout-app
```

### 2. Install dependencies

```
npm install
```

### 3. Start the app

```
npx expo start
```

---

## 🔑 Environment Variables

Create a `.env` file in the root:

```
GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

---

## 🔥 Firebase Setup

1. Create a Firebase project
2. Enable:
   - Authentication (Phone)
   - Firestore
   - Storage

3. Replace config in:

```
Src/services/firebase.ts
```

---

## 🚧 Upcoming Features

- Google Places Autocomplete
- Route drawing with ETA
- Ride sharing via link (deep linking)
- Push notifications
- Role-based group system (Admin/Captain)
- Profile avatars across app
- Real-time ride sync improvements

---

## 🧪 Current Status

- Auth system: ✅ Complete
- Group system: ✅ Complete
- Profile system: ✅ Complete
- Home UI: ✅ Stable
- Ride system: 🚧 In progress

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

---

## 📌 Author

**Adithya S Walvekar**

---

## 📄 License

This project is for educational and personal use.
