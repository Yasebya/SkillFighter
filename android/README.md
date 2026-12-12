# Animal Crush Android project

This Android Studio project wraps the game as an offline WebView app. The game files are bundled in `app/src/main/assets`, so the installed app does not need a web server or internet access.

## Build an APK

1. Install Android Studio with Android SDK Platform 35 and a Java 17 JDK.
2. Open this `android` folder in Android Studio and allow Gradle sync to finish.
3. Select **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
4. Android Studio places the debug APK at `app/build/outputs/apk/debug/app-debug.apk`.
5. Copy that APK to your Android phone, open it, and approve installing apps from that source if Android asks.

The project source is provided here; an APK has not been built in this environment because Android SDK and Gradle are unavailable.

The first-launch intro starts visually on its own. If automatic sound is
restricted, tap TAP FOR SOUND; TAP TO SKIP is always available. WATCH INTRO
replays it from Settings. Use SETTINGS to mute audio or adjust
music and effects separately. Gameplay pauses while Settings is open. Audio
preferences are stored on the device. The soundtrack and effects are
synthesized offline, without downloads.
