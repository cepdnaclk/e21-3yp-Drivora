# Drivora Flutter App

The driver-facing app for Drivora, a distributed retrofit driver assistance system. It connects to the Raspberry Pi brain unit over local Wi-Fi, shows live safety warnings on a landscape dashboard, and logs safety events to Firebase.

For the full system, see the [main README](../../../README.md).

## Features

- **Live dashboard:** front, rear, stability and lane status, with the online state of each hardware unit.
- **Statistics:** safety score, event totals per unit, and critical event history.
- **Setup wizard:** Wi-Fi credentials, vehicle profile and dimensions, front and rear sensitivity, warning sounds, and center unit calibration.
- **Settings:** account, vehicle profile, sensitivity, sounds, and connectivity.
- **Accounts:** email and password sign-in through Firebase Authentication.
- **Event logging:** safety events are written to Cloud Firestore. Events recorded while offline are queued on the phone and uploaded later.

## How it connects

1. The brain unit hosts a Wi-Fi hotspot.
2. The phone joins that hotspot.
3. The app opens a WebSocket to `ws://10.42.0.1/ws` and receives live data as JSON.
4. Setup and sensitivity changes are sent back over the same connection. The brain unit passes them to the sensor units over CAN-Bus.

Firebase sign-in and event upload need an internet connection.

## Getting started

Requirements: the Flutter SDK (Dart 3), and an Android device or emulator with Android 7.0 (API 24) or later.

```bash
cd code/software/drivora
flutter pub get
flutter run
```

Without a brain unit on the network, the app runs but shows no live sensor data.

## Project structure

```
lib/
├── main.dart                      # App entry point and routes
├── firebase_options.dart          # Firebase configuration
├── models/
│   └── sensor_data.dart           # Sensor data and alert models
├── providers/
│   └── user_provider.dart         # Signed-in user state
├── screens/
│   ├── splash_screen.dart
│   ├── landing_screen.dart
│   ├── login_screen.dart
│   ├── registration_screen.dart
│   ├── onboarding_screen.dart     # Setup wizard
│   ├── dashboard_screen.dart      # Live dashboard
│   ├── analytics_screen.dart      # Statistics
│   └── settings_screen.dart
├── services/
│   ├── wifi_sensor_service.dart   # Connection to the brain unit
│   ├── cloud_service.dart         # Firebase accounts and event logging
│   └── audio_service.dart         # Alert sounds
├── theme/                         # Colors and app theme
└── widgets/                       # Shared dashboard widgets
```

The main libraries are `provider`, `web_socket_channel`, `firebase_auth`, `cloud_firestore`, `shared_preferences` and `audioplayers`.

## Hardware units

| Unit | Hardware | Function |
| :--- | :--- | :--- |
| **Front** | ESP32-C3, 2x JSN-SR04T ultrasonic sensors, CAN module | Forward collision warning |
| **Rear** | ESP32-C3, 3x JSN-SR04T ultrasonic sensors, CAN module | Blind spot and reverse safety |
| **Center / Lean** | ESP32-C3, MPU-6050 IMU, CAN module | Lean and stability monitoring |
| **Brain** | Raspberry Pi 3 Model B, Raspberry Pi Camera Module 3 | Lane detection, warning fusion, audio alerts, Wi-Fi hotspot |

---
*Developed as a 3rd Year Undergraduate Project in Computer Engineering, University of Peradeniya.*
