# Book APK source files

Upload each book backup exported by Navis Book Studio into this folder, for example:

`books/my-book.json`

Then open **Actions → Build Android APK for a Book → Run workflow** and enter:

- **book_file:** `books/my-book.json`
- **app_id:** a unique ID such as `com.msb872.books.mybook`
- **app_name:** the name displayed on the Android launcher
- **version_code:** start at `1`; increase it for each update

The workflow builds an offline reader APK and publishes it as a downloadable Actions artifact.

Keep the same application ID and signing identity for updates. The current workflow creates a debug-signed APK; debug signing is not a reliable update-signing strategy across separate builds. A protected release keystore and signing configuration must be added before distributing updateable release APKs. Never commit a keystore or access token.
