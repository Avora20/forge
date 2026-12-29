# FORGE 0.1.0 — Android Foundation

This is the first Android application foundation for FORGE. It is a native Android shell hosting a local, offline-first HTML/CSS/JavaScript workspace.

## Included in this build

- Android application ID: `com.codecraft.forge`
- Minimum Android version: Android 10 (API 29)
- Touch-first workspace layout
- Project starter files: `index.html`, `styles.css`, `app.js`
- File switching and creation for the in-app starter workspace
- Local save using WebView DOM storage
- Integrated preview panel
- Preview / Terminal / Console panel selector
- GitHub Actions workflow to build and upload a debug APK

## Honest scope

This is the first foundation, not a finished IDE. The editor is currently a plain text editor, and the project files are stored in the app's local WebView storage. The Terminal and Console panels are interface placeholders; no shell, Node.js runtime, package manager, native file picker, syntax highlighting, or debugger is implemented yet.

The current preview runs the starter HTML/CSS/JavaScript in an embedded iframe. This is the first browser-execution step, not a full local development server.

## Build with Android Studio

1. Install Android Studio with Android SDK Platform 35 and JDK 17.
2. Extract this project.
3. Open the extracted `FORGE-0.1.0-Android-Foundation` folder as a project.
4. Allow Gradle sync to complete.
5. Select the `app` configuration and run it on an Android 10+ device or emulator.

The project uses Android Gradle Plugin 8.7.3 and Gradle 8.9.

## Cloud build with GitHub Actions

1. Create a private GitHub repository named `FORGE`.
2. Upload the contents of this folder to the repository root (not the enclosing ZIP folder).
3. Ensure the default branch is named `main`.
4. Open the repository's Actions tab and enable Actions if prompted.
5. Push a commit or manually run **FORGE Android Build**.
6. Open the completed workflow run and download the `FORGE-debug-apk` artifact.
7. Extract the artifact ZIP to obtain `app-debug.apk`.

This workflow produces a debug APK for testing. A production release needs a deliberate signing and release process.

## Important next milestone

Replace the text area with a proper code editor, move project storage to Android-managed files, and validate APK installation and workspace behavior on the minimum target device profile.
