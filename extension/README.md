# TapDrop Chrome extension

Makes a TapDrop link and QR code from a side panel: drop or paste files, right-click a picture,
or screenshot the page you are on. No account; same guest limits as the site (25 MB a link).

    npm run extension

- `build/extension/`: load it in `chrome://extensions` with Developer mode, "Load unpacked".
- `build/tapdrop-extension-<version>.zip`: upload it in the Chrome Web Store developer dashboard.

`api.js` writes the same link record as `src/lib/cloud.js`. If the record or `firestore.rules`
changes, update it too. Raise `version` in `manifest.json` for every store upload.
