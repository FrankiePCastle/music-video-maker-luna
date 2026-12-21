# Music Video Maker by FrankiePCastle

A third-party LUNA add-on for editing video against a LUNA session, adding beat-reactive motion, and exporting a 1080p MP4 with the session mix. FrankiePCastle is the creator name and current GitHub handle (formerly Slimmatic). Suilife Productions is the publisher named in the manifest.

## Screenshot guide

[See all 14 screenshot cards](docs/screenshots/README.md), including where to drop clips, how to load Beat Reaction Motion, and what each effect does. [Read the PDF](docs/screenshots/screenshot-guide.pdf) or [download the individual PNGs](docs/screenshots/png-cards.zip?raw=true).

### Beat Reactor in 0.2.29

![Beat Reactor: six character controls in Slot 1](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/beat-reactor-0.2.29.jpg)

Choose a video lane, open Slot 1, and load **Beat Reaction Motion**. Click a character to turn on its effect. Set its strength and choose what it follows. **Clear All** resets the selected lane’s motion settings without removing clips or saved presets.

### Illustrated guide

These earlier cards show the editor, where to drop media, each motion effect, and the MP4 workflow. The motion controls look different in 0.2.29, but the six effects work the same way.

**Editor overview**

![Editor overview](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/01-editor.png)

**Where clips go**

![Where clips go](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/02-video-lanes.png)

**Clip controls**

![Clip controls](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/03-clip-controls.png)

**Backgrounds**

![Backgrounds](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/04-backgrounds.png)

**Where Beat Reaction Motion goes**

![Where Beat Reaction Motion goes](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/05-insert-slots.png)

**Assigning a source and strength**

![Assigning a source and strength](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/06-follow-and-strength.png)

**Bounce: zooms in on a beat**

![Bounce: zooms in on a beat](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/07-bounce.png)

**Shake: shakes the frame**

![Shake: shakes the frame](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/08-shake.png)

**Twist: rotates the frame**

![Twist: rotates the frame](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/09-twist.png)

**Flash: adds a pulse of light**

![Flash: adds a pulse of light](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/10-flash.png)

**Slide: moves the frame in a chosen direction**

![Slide: moves the frame in a chosen direction](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/11-slide.png)

**Swell: warps outward from the center**

![Swell: warps outward from the center](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/12-swell.png)

**Presets and bypass**

![Presets and bypass](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/13-presets-and-bypass.png)

**Render and save an MP4**

![Render and save an MP4](https://raw.githubusercontent.com/FrankiePCastle/music-video-maker-luna/main/docs/screenshots/14-render-mp4.png)

## Install and test (macOS, LUNA 3.1.2 or later)

1. Download the `.lunaaddon` installer from [Releases](https://github.com/FrankiePCastle/music-video-maker-luna/releases) and double-click it. In a LUNA session, choose **Add Ons → Editors → Music Video Maker by FrankiePCastle**.
2. In a scratch session with an audible drum loop, add a built-in still from **Backgrounds**. Load **Beat Reaction Motion** in Slot 1 on its lane, click **Bounce**, and set **Follow** to **Main Output**. Click **Back to Timeline** to preview.
3. Play the test section through once so the add-on captures the preview motion. Stop, click **Render & Save MP4**, then **Save MP4** in Safari on the same Mac. Allow the declared HTTPS connection if LUNA asks.
4. Open the saved MP4. It should have the LUNA mix and the same bounce timing you saw in the editor. No separate save helper is required.

The add-on stores editable timelines locally. Export or finish any work you need before replacing an installed copy; an update can clear add-on storage.

## Export and assets

- [Export service source and data flow](export-service/README.md)
- [Background asset provenance](BACKGROUND-ASSETS.md)

Not an official Universal Audio product.
