# Nuer SDA Hymnal Android

## Latest: 1.5.5

Download: `Nuer-SDA-Hymnal-1.5.5.apk`

SHA-256: `6FA0AB104797492317FD48B4F022381A496662C322ACE21CBFC76EFDDA372A5C`

Size: 27,822,418 bytes (26.53 MiB)

Version 1.5.5 uses versionCode 12 and embeds the complete 711-hymn offline catalog in the startup bundle so the hymns are available immediately. It preserves existing locally stored app data.

## Previous: 1.5.1

Download: `Nuer-SDA-Hymnal-1.5.1.apk`

SHA-256: `C5EBFE29C9A77D56F9FC2EF6336B72C928A4D4714C2C13B37908879D9AB7A176`

Size: 27,365,830 bytes (26.10 MiB)

Version 1.5.1 uses versionCode 8 and can be installed as an update to version 1.5.0 or earlier. It displays the full matching hymn list together and includes the OTA updater. It includes 711 published hymns and packaged public content for offline use. Existing locally stored app data is preserved.

## Previous: 1.5.0

Download: `Nuer-SDA-Hymnal-1.5.0.apk`

SHA-256: `1142093ADB4350AA95AC0F5391622505C7CA9413BB5E610DB61148753CBF7B25`

Size: 27,814,486 bytes (26.53 MiB)

Version 1.5.0 uses versionCode 7 and is the transition APK that introduced the OTA updater.

## Previous: 1.4

Download: `Nuer-SDA-Hymnal-1.4.apk`

SHA-256: `1B56717F44634771D06629E009CBE89B07C7147AC1C528E2237BE5EF9CB0F4F2`

Version 1.4 uses versionCode 6 and can be installed as an update to version 1.3. Versions 1.1 through 1.3 have been retired; their features are included in version 1.4.

## Earlier: 1.0

Download: `Nuer-SDA-Hymnal-1.0.apk`

SHA-256: `B01BE0F9C1F1CA462A97B88462C6AE791A0B982E6DCB2E043B06C331618FD72E`

Android installation:

1. Download the APK.
2. Open it from Files or Downloads.
3. Allow installation from this browser or file manager.
4. Tap Install.

These are installable debug builds for direct sharing. For stable future updates, build and distribute a release APK signed with a securely backed-up private keystore and update `versionCode` and `versionName` for each release.

## OTA updates

Install version 1.5.1 (`versionCode` 8) to receive OTA bundles targeting version 1.5.1 or later. It keeps the application ID and signing certificate used by earlier releases. The OTA updater replaces only web assets; native Android code and permissions still require a new APK.

Frontend changes pushed to `main` run the separate Android OTA workflow. It publishes a signed, encrypted bundle as a GitHub Release. The app checks at startup and when it reconnects, shows an in-app prompt with release notes, and downloads only after the user chooses. This is not an Android push notification; users see it the next time they open the app online.

Before the first workflow run, add the locally generated OTA private key as the repository Actions secret `OTA_PRIVATE_KEY`. Never commit that key or paste it into source code. The key is separate from the Android APK signing key.

The OTA build embeds the offline hymn catalog in a startup script so hymns can render before IndexedDB initialization, and packages the public configuration and media assets. The catalog is extracted from the transition APK in the GitHub workflow because generated Android assets are not tracked separately. Existing IndexedDB, localStorage, and Cache Storage data are preserved. Audio tracks remain separately downloaded and cached; they are not all embedded in the APK. The packaged public configuration is a snapshot: future admin changes are fetched and cached when a device reconnects, and are not retroactively added to an already distributed APK.

Build the transition APK locally with `npm run android:transition-apk`. This uses the existing Android debug signing key that matches the distributed APK. That debug key is not suitable as a long-term production signing identity. The configured release keystore has a different certificate and cannot update version 1.4 installations.
