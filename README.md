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

## Dedicated APK for each authored book
Per-book APK generation is a separate build pipeline and is not yet enabled by this commit. The required next stage is an Android reader template that packages one exported book and its media offline, with a unique Android application ID per book. A secure build broker or authenticated service is required to trigger remote builds; a GitHub token must never be embedded in the public GitHub Pages JavaScript. Updates to an already-published book must preserve its package ID, signing identity and versioning so Android can install them as updates.

## Next stages
1. Rich text editing, tables, links, footnotes and nested chapter reordering
2. EPUB export and improved print/PDF layout
3. Dedicated offline Android reader template
4. Secure per-book APK build requests and artifact delivery
5. Signing and stable update workflow for each book

## Build notes
Never commit a release keystore or access token. The current Android workflow produces a debug APK; a distributable signed release requires a protected signing setup.
