# VoltTrail

**Offline electric scooter planner for Android** · Developed by Shanmukh Sharma

Enter your battery percentage and usual full-charge range to check whether a trip fits within your reserve. Estimate charging time and cost, log rides and glance at the last saved range on your Android home screen.

[Android builds](https://github.com/0xSHSH/volttrail/actions/workflows/android.yml) · [Download source](https://github.com/0xSHSH/volttrail/archive/refs/heads/main.zip)

## Screenshots

| Range and ride budget | Charging estimate |
| :---: | :---: |
| [![Dashboard with sample scooter range](docs/dashboard.png)](docs/dashboard.png) | [![Charge time and tariff controls](docs/charge.png)](docs/charge.png) |

The screenshots show the app's bundled interface rendered in Chromium with example readings.

## Install the Android test build

1. Sign in with access to this private repository. Open **Android builds** and select a successful run.
2. Under **Artifacts**, download **VoltTrail-Android** and extract the ZIP. Install `VoltTrail-debug.apk` on Android 8.0 or later with an up-to-date Android System WebView.
3. Open **My scooter** and set full-charge range, reserve, usable battery capacity, charger power and price per kWh in rupees.
4. Tap **Update level** to replace the sample with your first manual reading. Add the **VoltTrail** widget from the Android launcher for the last saved percentage and estimated range.

The debug APK is for testing. Fresh build machines may use different debug keys. Uninstalling the app clears its local records.

## Everyday use

- **Overview** keeps the last 30 battery readings. Enter a round-trip distance to check how far you can go above the reserve.
- **Charge** uses a target slider to estimate time and cost. The estimate assumes constant charging power and excludes conversion losses, tapering and fixed fees.
- **Rides** saves distance, duration and the time of entry. Tap Delete and confirm to remove an entry.
- **Scooter** stores your own range and charging assumptions. Adjust them to match observed performance.

For example, at 76% battery with 110 km of full range and a 15% reserve, the ride budget is 67 km. Actual range can change with terrain, weather, load and speed. Check the scooter display before riding.

## Offline design

This edition reworks the [Athr+](https://github.com/karmugilen/athr-plus) companion concept. The supplied project's README reports that its Ather sign-in API stopped working. VoltTrail uses manual readings and has no account login, GPS tracking, live vehicle sync or remote charging controls. It is independent of Ather Energy.

The app requests no internet or location permission. The bundled WebView stores data on the device. The Android widget uses a local copy of the most recent manual estimate. There is no cloud backup.

## Build and verify

Use JDK 17, Android SDK 35 and the included Gradle wrapper. Run from the repository root.

```sh
./android/gradlew -p android :app:assembleDebug
node tests/estimate.js
```

The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. GitHub Actions verifies its signature and supplies a SHA-256 checksum.

For a quick browser preview, run `python3 -m http.server 8231 --bind 127.0.0.1 --directory android/app/src/main/assets` and open http://127.0.0.1:8231. Browser storage is separate from the Android app. The widget and Android back button need the Android build.
