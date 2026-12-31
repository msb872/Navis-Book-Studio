# Navis Book Studio

Multilingual Persian/English multimedia ebook authoring studio.

## First release
- Responsive web authoring interface
- Book metadata, cover and theme color
- Chapters and one-level subchapters
- Text editing and image/audio/video attachments
- Reader preview
- Local browser persistence
- JSON project backup and restore
- RTL Persian and LTR English interface direction

## Run
Open `index.html` in a modern browser or serve the repository with a static web server.

## GitHub Pages
The workflow in `.github/workflows/pages.yml` publishes the static app from the repository root.

## Android wrapper
Capacitor configuration is included. After installing dependencies:
```bash
npm install
npx cap add android
npx cap sync android
npx cap open android
```
Build and sign the Android app in Android Studio. Never commit a release keystore.

## Roadmap
1. IndexedDB media storage for large assets
2. Unlimited nested chapters and drag-and-drop sorting
3. Rich text editor, tables, footnotes and hyperlinks
4. EPUB and PDF export
5. Dedicated Android reader shell for imported book packages
6. Automated per-book APK generation pipeline
7. Search, bookmarks, reading progress, accessibility and offline media

**Status:** starter authoring app. Per-book APK generation and EPUB/PDF publishing are not implemented yet.
