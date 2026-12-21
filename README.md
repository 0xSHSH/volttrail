# VoltTrail

**Offline electric scooter planner for Android** · Developed by Shanmukh Sharma

Can you ride 27 km to work and get home with 15% battery in reserve? How long would a top-up take? VoltTrail answers both questions from the battery percentage on your scooter and a few settings you can adjust.

[Download VoltTrail 1.1.0 test build](https://github.com/0xSHSH/volttrail/actions/runs/50802725483/artifacts/17438916603) · [All builds](https://github.com/0xSHSH/volttrail/actions/workflows/android.yml) · [Source ZIP](https://github.com/0xSHSH/volttrail/archive/refs/heads/main.zip)

> **Manual readings only.** The first screen shows sample data. Tap **Update level** to enter your own reading. VoltTrail cannot read your vehicle remotely or stop its charger.

[Install](#install-and-update) · [First ride](#plan-your-first-ride) · [Calculations](#how-the-estimates-work) · [Widget](#home-screen-widget) · [Troubleshooting](#troubleshooting) · [Development](#build-and-test)

## Screenshots

| Overview | Charge | Rides | Scooter |
| :---: | :---: | :---: | :---: |
| [![54 km trip with 13 km above reserve](docs/dashboard.png)](docs/dashboard.png) | [![Charge from 76 to 90 percent in an estimated 45 minutes](docs/charge.png)](docs/charge.png) | [![Two logged rides totalling 23 km](docs/rides.png)](docs/rides.png) | [![Range, battery and tariff settings](docs/scooter.png)](docs/scooter.png) |

<details>
<summary>View dark mode and battery gains</summary>

| Riding modes | Charge timer and battery gains |
| --- | --- |
| [![Dark dashboard with mode estimates](docs/dark.png)](docs/dark.png) | [![Estimated charge time and manual battery gains](docs/gains.png)](docs/gains.png) |

</details>

Select a screen to view it at full size. The screenshots show the bundled interface in Chromium with sample readings and rides.

## New in 1.1.0

- **Riding modes** · Select **Set ranges** to enter your full-charge distances for Eco, Ride and Sport. For example, 120, 100 and 80 km at full charge become 91, 76 and 60 km at 76%. These figures are independent of the main ride budget.
- **Battery trend** · Save two or more readings in a day to see a bar chart. Each bar represents a saved reading. Spacing follows entry order, not elapsed time. The change is in percentage points.
- **Battery gains** · Consecutive increases in manual readings appear together in Charge. A gain may span several charging stops if you skip readings.
- **Weekly insights** · Rides shows distance, combined distance divided by combined ride time, and estimated daily battery use over the last seven days. Days without rides count toward the seven-day average.
- **Appearance** · Choose System, Light or Dark in Scooter. The choice persists when you reopen the app.

### Save your parking spot

On Android, open **Overview → Find my scooter → Save parking** while standing beside the scooter. Allow location access, review the reported accuracy and confirm. This saves one phone position and timestamp. It cannot follow a moving scooter.

Use **Open in Maps** to pass the saved coordinates to a compatible map app. **Replace pin** requests a new fix. **Forget pin** deletes the stored location after confirmation. **Find chargers** opens a search for electric scooter charging stations. Check compatibility and availability with the operator before travelling.


## Install and update

**Requirements** · Android 8.0 or newer, an up-to-date Android System WebView and a GitHub account with access to this private repository.

1. Download the test build above. If the artifact has expired, open [All builds](https://github.com/0xSHSH/volttrail/actions/workflows/android.yml), choose a successful run on `main` and select **VoltTrail-Android** under **Artifacts**.
2. Extract the ZIP. It contains `VoltTrail-debug.apk` and its matching `.sha256` checksum. The source ZIP is for developers.
3. To check the download on Linux, open the extracted folder in a terminal and run `sha256sum -c VoltTrail-debug.apk.sha256`. On Windows, compare `Get-FileHash .\VoltTrail-debug.apk -Algorithm SHA256` with the checksum file.
4. Open the APK on your Android device. If prompted, allow installation from the file manager you used. You can revoke that permission afterward.

This is a debug build. Updates are manual. Android may reject a replacement APK if a new build machine used a different signing key. **Uninstalling deletes local history.** Record any important rides and settings first. There is no built-in export or restore.

## Plan your first ride

Open **My scooter** at the top of the screen or **Scooter** in the bottom navigation. Choose **Edit range** and **Edit charging** to replace the sample values.

| Setting | Example | What to enter |
| --- | ---: | --- |
| Range at full charge | 110 km | Distance you normally cover on a full charge in similar riding conditions |
| Battery reserve | 15% | Share of the full battery you want left at the end of the ride |
| Usable capacity | 3.7 kWh | Energy your battery can supply, from the scooter specifications |
| Charging power | 0.7 kW | Charger output in kilowatts. A 700 W charger is 0.7 kW |
| Electricity price | ₹8/kWh | Price per unit on your electricity bill |

### Check the round trip

1. In **Overview**, tap **Update level**, enter `76` and save. The sample label changes to a timestamped manual reading.
2. The large number shows **83 km** of estimated range. The smaller **Ride budget** shows **67 km** available while keeping the reserve.
3. For a 27 km commute each way, enter `54` in **Trip distance**. The planner shows **13 km** left above the reserve. Include any detours in the distance.
4. Try `75` instead. The planner reports an **8 km** shortfall against your budget. Consider a charging stop or a shorter route.

After riding, enter a new battery reading. Logging a ride does not change the battery level. The history keeps the 30 most recent manual readings with their entry times.

### Estimate a top-up

Open **Charge** and drag the slider to 90%. With the sample settings and a starting level of 76%, the estimate is **45 minutes** and **₹4.14**. Change **Edit power & tariff** when using a different charger or electricity rate.

A target at or below the current reading produces zero additional time and cost. After saving a battery reading, tap **Set charge timer in Clock**. Confirm the estimated time and check that the timer starts in your Android clock app. The supported duration is one minute to 24 hours. Changing the target later does not update a timer already sent to Clock. The reminder cannot stop charging.

### Track rides

Open **Rides → Log a ride** and enter distance in kilometres and duration in minutes. A 15 km ride taking 35 minutes gives an average speed of 25.7 km/h. Add another 8 km in 20 minutes to reproduce the screenshot totals of 23 km and 55 minutes.

The newest entry appears first. Its timestamp is when you saved it. To correct a mistake, tap **Delete**, confirm and log the corrected numbers. Totals update when an entry is added or removed.

## How the estimates work

The [calculation module](android/app/src/main/assets/calc.js) assumes range scales linearly with battery level. It rounds distances down to whole kilometres and charging time up to whole minutes.

| Result | Calculation with the sample settings |
| --- | --- |
| Estimated range | 110 × 76 ÷ 100 = 83.6 km, displayed as 83 km |
| Ride budget | 110 × (76 − 15) ÷ 100 = 67.1 km, displayed as 67 km |
| Energy to add | 3.7 × (90 − 76) ÷ 100 = 0.518 kWh |
| Charging time | 0.518 ÷ 0.7 × 60 = 44.4 minutes, displayed as 45 minutes |
| Energy cost | 0.518 × ₹8 = ₹4.144, displayed as ₹4.14 |

Below the reserve, the ride budget stays at zero. Range varies with traffic, hills, speed, load, temperature and battery condition. Charging can slow near full capacity. The estimate excludes conversion losses, taxes and fixed session fees. Check the scooter display before riding and follow the manufacturer's charging guidance.

## Home-screen widget

1. Save a manual reading in the Android app.
2. Long-press an empty area of the Android home screen and select **Widgets**.
3. Find **VoltTrail** and place the widget. Tap it to reopen the app.

The widget shows your last saved percentage and estimated total range. It refreshes when you save a reading or change settings after the first reading. It does not poll the vehicle. Check **Overview** for the reading time.

## Privacy and project history

VoltTrail reworks the [Athr+](https://github.com/karmugilen/athr-plus) companion concept. The original project reports that its sign-in API stopped working. This edition works independently of that service. It has no account login, continuous GPS tracking, built-in live maps, remote charging or vehicle synchronization. VoltTrail is independent of Ather Energy.

The [Android manifest](android/app/src/main/AndroidManifest.xml) requests no internet permission. Location is optional and used only when you ask to save or replace a parking spot. The request ends after a fix, after 30 seconds or when the activity stops. A saved pin stays on the device until you replace it, forget it or clear storage. The alarm permission lets VoltTrail request a timer in Clock. External map apps may use the network and retain searches or coordinates under their own policies. The interface stores settings, readings and rides locally in WebView storage. The widget reads a separate local copy of the latest battery and range estimate. Anyone who can see your home screen can see those two values. Clearing app storage removes the records.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| The dashboard still says “Sample reading” | Save a battery level, even if the example percentage happens to match yours. |
| The widget shows an old value | Enter a fresh reading in the Android app. Browser previews have separate storage. |
| Range looks optimistic | Use the full-charge distance you actually achieve on your route and increase your reserve. |
| The charger estimate is far too short | Check watts versus kilowatts and confirm the starting battery percentage. |
| Parking times out | Check that phone location is enabled, grant precise access for GPS and try again outdoors. |
| Clock or Maps does not open | Use the Android build with a compatible clock or map app installed. Browser previews cannot launch these integrations. |
| The interface is blank | Update Android System WebView and relaunch. Avoid clearing storage unless you can lose your records. |
| The download returns 404 | Sign in with repository access and check whether the workflow artifact has expired. |

## Build and test

Use JDK 17, Android SDK 35, the included Gradle wrapper and Node.js 20 or newer. Set `ANDROID_HOME` to the SDK directory. Run from the repository root.

```sh
node --check android/app/src/main/assets/app.js
node tests/estimate.js
./android/gradlew -p android :app:assembleDebug
```

On Windows use `.\android\gradlew.bat -p android :app:assembleDebug`. The APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`.

The [build workflow](.github/workflows/android.yml) checks JavaScript syntax, runs [calculation tests](tests/estimate.js), assembles the APK and verifies its signature. The tests cover the example figures, a battery below reserve, a target already reached and budget bounds from 0% to 100%.

### Preview the interface

```sh
python3 -m http.server 8231 --bind 127.0.0.1 --directory android/app/src/main/assets
```

Open http://127.0.0.1:8231. Try the trip example, change the target, save a ride and reload to check persistence. The [Android host](android/app/src/main/java/dev/volttrail/app/MainActivity.java) and [widget](android/app/src/main/java/dev/volttrail/app/Meter.java) need a device or emulator. Physical-device verification is pending.
