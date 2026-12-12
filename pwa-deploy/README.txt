Animal Crush PWA deployment

The GitHub Pages workflow publishes the root game files from the main branch.
An administrator must select GitHub Actions under repository Settings > Pages.
Private repositories require a GitHub plan that supports Pages. The published
site can be public even when the repository is private. Verify what will be
published before enabling it.

Expected project address: https://yasebya.github.io/SkillFighter/
Use the URL shown in Pages settings if a custom domain is configured.

On iPhone or iPad, open the HTTPS address in Safari, tap Share, choose Add to
Home Screen, enable Open as Web App if offered, and tap Add. Launch the new
icon while online once before testing offline. Menu names vary by iOS version.
On Android, use Chrome's Install app or Add to Home screen menu.

After an online load and successful service-worker installation, the game
files can be reopened offline. Browsers may evict site data. Saved profiles
are local to each browser or app installation; localhost and the Pages site
do not share progress. Campaign progress is not saved across reloads.

The first-launch intro starts visually on its own; if automatic audio is
blocked, use TAP FOR SOUND. TAP TO SKIP is always available, and WATCH INTRO
replays the sequence from Settings. Tap or press a key to start other audio
when the browser requires a user gesture.
SETTINGS provides mute and separate Music and Sound Effects sliders, and
pauses gameplay while open. Settings are saved locally for each installation. Music
and effects are synthesized locally, with no audio downloads or network use.
Audio pauses while the app is in the background. On iPad, check the device's
silent mode and volume if sound cannot be heard.

Root files are the deployment source of truth. Keep this package's copies of
the game files and icons synchronized when changing them. For each release,
update the service-worker cache version and any changed versioned asset URLs.
