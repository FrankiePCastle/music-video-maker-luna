# Music Video Maker by FrankiePCastle

A third-party LUNA add-on for editing video against a LUNA session, adding beat-reactive motion, and exporting a 1080p MP4 with the session mix. FrankiePCastle is the creator name and current GitHub handle (formerly Slimmatic). Suilife Productions is the publisher named in the manifest.

## Screenshot guide

[See all 14 screenshot cards](docs/screenshots/README.md), including where to drop clips, how to load Beat Reaction Motion, and what each effect does. [Read the PDF](docs/screenshots/screenshot-guide.pdf) or [download the individual PNGs](docs/screenshots/png-cards.zip?raw=true).

## Install and test (macOS, LUNA 3.1.2 or later)

1. Download the `.lunaaddon` installer from [Releases](https://github.com/FrankiePCastle/music-video-maker-luna/releases) and double-click it. In a LUNA session, choose **Add Ons → Editors → Music Video Maker by FrankiePCastle**.
2. In a scratch session with an audible drum loop, add a built-in still from **Backgrounds**. Enable **Beat Reaction Motion → Bounce** on its lane and set **Follow** to **Main Output**.
3. Play the test section through once so the add-on captures the preview motion. Stop, click **Render & Save MP4**, then **Save MP4** in Safari on the same Mac. Allow the declared HTTPS connection if LUNA asks.
4. Open the saved MP4. It should have the LUNA mix and the same bounce timing you saw in the editor. No separate save helper is required.

The add-on stores editable timelines locally. Export or finish any work you need before replacing an installed copy; an update can clear add-on storage.

## Export and assets

- [Export service source and data flow](export-service/README.md)
- [Background asset provenance](BACKGROUND-ASSETS.md)

Not an official Universal Audio product.
