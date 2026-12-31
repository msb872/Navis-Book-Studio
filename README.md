# Navis Book Studio

A responsive Persian/English multimedia book-authoring studio.

## Current features
- Responsive RTL Persian and LTR English interface
- Book metadata, cover image and theme color
- Multiple independent books in an in-app library
- Open and edit previously created books
- Duplicate, delete and switch between books
- Chapters and one-level subchapters
- Text, image, audio and video content
- Reader preview
- IndexedDB persistence for book content and embedded media
- Automatic migration of the previous `navis-book` project into the new library
- Per-book JSON backup and restore
- Full-library JSON backup and restore
- Standalone HTML export with embedded media
- Print-ready reader view; use the browser's **Save as PDF** option

## Data and migration
The app now stores book records in IndexedDB instead of relying on the small localStorage quota for the complete project. On first launch after this update, an existing project saved under `navis-book` is imported into the new library. The original localStorage entry is retained as a fallback. Users should still export a library backup before clearing browser/app data or uninstalling the app.

## Run locally
Open `index.html` in a modern browser or serve the repository with a static web server.

## GitHub Pages
The workflow in `.github/workflows/pages.yml` publishes the static app from the repository root.

## Android Studio app
The Capacitor wrapper builds the Navis Book Studio authoring app. The workflow in `.github/workflows/android-apk.yml` creates a debug APK artifact for the studio.

## Per-book Android APK workflow
A dedicated offline Android reader template and GitHub Actions workflow are now included.

1. In the app's **Output & Publish** tab, choose **Download book file for APK**.
2. Upload the downloaded JSON backup into the repository's `books/` folder (for example, `books/my-book.json`).
3. Open **Actions → Build Android APK for a Book → Run workflow**.
4. Enter the JSON path, a unique Android application ID, the display name and version code.
5. When the workflow completes, download the APK from its **Artifacts** section.

The generated reader packages the book text and embedded media for offline reading. The public Pages app does not contain a GitHub token; the upload and workflow start are deliberately performed through the authenticated GitHub interface.

The current workflow creates a debug-signed APK. For reliable updates to an already-installed book, a protected release keystore and signing configuration are still required. Keep the same application ID and signing key for that book, and increase the version code for each update. Do not commit a keystore or access token.

## Publishing features
- Per-book JSON package for Android builds
- GitHub Actions build workflow for standalone offline reader APKs
- EPUB export with chapter text, cover and embedded media
- Print-ready HTML opened separately for complete-book printing / Save as PDF
- Standalone HTML export with embedded media
- Per-book and full-library JSON backup / restore


## Build notes
Never commit a release keystore or access token. The current Android workflow produces a debug APK; a distributable signed release requires a protected signing setup.
