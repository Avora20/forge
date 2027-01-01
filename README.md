# FORGE 0.2.3 — Android Workspace Foundation

FORGE is a local-first Android development workspace. This release builds on the 0.1.0 Android/WebView foundation and introduces a real user-selected project-folder workflow through Android's Storage Access Framework (SAF).

## Release identity

- Product: FORGE Android
- Version name: `0.2.3`
- Version code: `6`
- Build label: `build-6`
- Application ID: `com.codecraft.forge`
- Minimum Android: Android 10 (API 29)
- Compile/target SDK: 35
- Java: 17
- Android Gradle Plugin: 8.7.3
- Gradle: 8.9

The About screen and navigation drawer display the version. The Android package metadata also carries version name and version code.

## Included in 0.2.3

### Welcome workspace and projects
- First launch opens an empty Welcome Workspace; FORGE does not create a project automatically.
- Actions: Create New Project, Open Existing Project, and three built-in practice projects.
- New projects are created as named folders inside a user-selected storage location.
- Duplicate project folder names receive the next available suffix (`My Website`, `My Website-1`, `My Website-2`, ...).
- The last opened project is restored on the next launch when its folder remains accessible.
- A recent-project list allows previously opened folders to be selected again or removed from the list without deleting phone files.
- Project files remain in the user-selected phone storage folder, not WebView localStorage or app-private project storage.
- Removing a project from FORGE clears its project reference only; it does not delete the phone folder.
- If a previously opened folder is unavailable, FORGE reports “Project folder not found” and asks the user to select another folder.

### Practice projects
Three short, editable starter projects:
1. HTML Foundations — a mini profile webpage.
2. CSS Playground — visual styling and hover effects.
3. JavaScript Lab — an interactive counter.

Starter projects are copied into a new user-selected project folder. The embedded examples are not modified by the learner's edits.

### Workspace
- Independent file explorer scrolling.
- Editor and lower output panel occupy separate allocated areas; adding files does not push the output panel off-screen.
- Nested folder listing and file creation.
- File and folder creation, rename, and deletion.
- Multiple open editor tabs with horizontal scrolling.
- Unsaved indicators and debounced automatic saving to the selected device file, plus a manual Save action.
- Root `index.html` is the default preview entry point.
- Preview in the lower panel, with Preview / Terminal / Console views.
- Full HTML documents retain their document head and metadata. Local external scripts are inlined while preserving script attributes such as `type="module"`; relative imports inside modules still require a future bundling step.
- Large documents switch to plain-text rendering above the highlighting threshold to avoid repeated expensive syntax-colouring passes.
- Explorer width and lower-panel height can be resized; explorer and output can be collapsed; editor and output can be maximised.
- Basic language labels, line numbers, lightweight token colouring, indentation and tab insertion.
- Navigation drawer and About/version information.

### Native storage layer
- Android Storage Access Framework folder picker.
- Persisted read/write folder permission where the storage provider supports it.
- Native document operations for listing, reading, writing, creating, renaming and deleting documents.
- The WebView/native bridge uses a per-launch random token; the preview iframe does not receive the token.
- Project data is not stored solely in app-private storage.
- Removing a project from FORGE does not delete its folder.

## Honest limitations in this build

This is a meaningful workspace foundation, not yet a full IDE.

- The editor includes lightweight in-app highlighting and line numbers; it is not CodeMirror/Monaco and does not yet provide full language intelligence, bracket matching, advanced refactoring or language-server support.
- The preview combines project HTML with local linked CSS, classic JavaScript and supported JavaScript modules. It is an embedded preview, not a full local development server. External network resources still depend on connectivity and browser policy; complex module graphs and URL/path cases may need additional support.
- The Terminal view explicitly identifies that a real process runtime is not included. It is not a simulated shell.
- Console captures basic browser console messages and runtime errors from the preview. There is no breakpoint debugger, call stack or variable inspector yet.
- Python, PHP, TypeScript/TSX, React, SQL, Node.js/npm and Git execution are not included in this release. Syntax recognition alone must not be interpreted as runtime support.
- File and folder deletion removes the selected item from the actual phone storage location. There is no FORGE-managed trash or recovery area.
- SAF providers differ. Some may not support every rename/delete operation or may have provider-specific limitations. FORGE reports operation failure rather than claiming success.
- Android can terminate an app without a final exit callback. Debounced autosave and explicit Save reduce risk, but users should wait for the Saved indicator before force-stopping or powering down.
- Persisted folder access generally survives normal app restarts, but Android may require the user to select the folder again after uninstall/reinstall or if a provider revokes access.

## Build with GitHub Actions

The workflow at `.github/workflows/android-build.yml` builds a debug APK on pushes to `main` or via manual workflow dispatch.

1. Push the project contents to the repository root.
2. Open GitHub Actions.
3. Run **FORGE Android Build**, or push a commit to `main`.
4. Download the artifact named `FORGE-0.2.3-build-6`.
5. Install `FORGE-0.2.3-build-6.apk` on an Android 10+ device.

For another build of the same release, increment `versionCode` and the build label so APKs remain distinguishable. Keep `versionName` at `0.2.3` for this release.

## 0.2.3 focused validation status

The source changes implement the five scoped corrections. In the inspected preview code, local external module entrypoints were converted to `data:` URLs inside a sandboxed `srcdoc` iframe; this release inserts those entrypoints as inline module scripts instead. That removes the entry-module URL fetch path, but the diagnosis and behavior still require Android runtime validation. The Explorer now owns project actions and explicit root creation; drag handling uses pointer capture and cancellation cleanup; editor layers have an additional `4ch` right inset while retaining horizontal overflow. These are source-level corrections, not proof of Android runtime behavior.

## Validation still required

Static checks completed for this source package: `node --check` on `app.js`, Android XML well-formedness checks, unique HTML ID checks, and a clean patch-application check against the uploaded source archive. An Android Gradle build and device runtime checks have not been completed. Android runtime behavior has not been verified until an APK is built and installed. The five acceptance tests are:
1. Verify inline, external and module JavaScript in a non-starter project.
2. Verify lower-panel dragging up and down.
3. Verify root file and folder creation in an existing project.
4. Create a new project and verify root file and folder creation.
5. Verify the editor's right-side spacing.
