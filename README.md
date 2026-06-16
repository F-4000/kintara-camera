# KinCam: Cinematic Camera for Kintara

First-person, free-cam photos, over-the-shoulder views, and one-click cinematic **HYPE reels** for
[Kintara](https://kintara.gg), right inside your browser, driven by a draggable in-game control panel.

> **Community fan tool, not affiliated with Kintara.** It runs only on `kintara.gg/play`, collects/sends
> no data, and never reads your login or wallet. See [SECURITY.md](SECURITY.md).

## Features

- **Camera modes:** First-person, Play (classic follow), Over-the-shoulder, and a free **Free Cam** to
  orbit and frame your character from any angle.
- **Auto-Pan + HYPE reel:** cinematic auto-moves plus a one-click ~20-second HYPE reel that films and
  saves itself (push-ins, whip-pans, a 360).
- **Capture:** clean photo (PNG) and clip (WebM) export, hide-HUD, crosshair toggle.
- **Saved framings:** name and recall your favourite camera setups.
- Draggable glass panel; press **H** to hide it for clean recordings.

## Install

KinCam ships two ways. Pick **one** (don't run both at once; they'd both patch the game and collide).

### Chrome / Edge / Brave extension
1. Download **[`kincam.zip`](kincam.zip)** and unzip it (remember where the folder lands).
2. Open `chrome://extensions` and turn on **Developer mode** (top-right toggle).
3. Click **Load unpacked** and pick the unzipped folder: the one that contains `manifest.json`.
4. Open [kintara.gg/play](https://kintara.gg/play). The panel appears top-right; click the **KinCam toolbar
   icon** any time to show or hide it.

> Developer mode stays on afterward and lets you load *any* unpacked extension, so only keep ones you trust.
> KinCam isn't on the Chrome Web Store, which is why this manual install is needed.

### Userscript (Tampermonkey / Violentmonkey)
Install **[`kintara-camera.user.js`](kintara-camera.user.js)** in
[Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/), then open
kintara.gg/play. (Violentmonkey is open-source and tends to be the more reliable host.)

## Verify your download

Every released file's SHA-256 is in [`CHECKSUMS.txt`](CHECKSUMS.txt). Check a file before running it:

```sh
shasum -a 256 <file>          # macOS / Linux  (or: sha256sum <file>)
```
```powershell
(Get-FileHash <file> -Algorithm SHA256).Hash.ToLower()   # Windows
```

## Repository layout

| Path | What it is |
|---|---|
| `kintara-camera.user.js` | The userscript: the **single source** of the camera engine + control panel |
| `Extension/` | Unpacked Chrome extension source (`manifest.json`, `content.js`, `popup.*`, `rules.json`, icons) |
| `Extension/build-content.js` | Regenerates `Extension/content.js` from the userscript so the two never drift |
| `kincam.zip` | The packaged extension, built from `Extension/` (what users download) |
| `index.html` | Install / landing page (GitHub Pages) |
| `CHECKSUMS.txt` | SHA-256 of the released files |
| `SECURITY.md` | Trust model, update channel, and how to report issues |

## Build

The camera engine lives in the **userscript**; the extension's `content.js` is generated from it, so edit the
userscript and regenerate:

```sh
node Extension/build-content.js     # rewrites Extension/content.js from kintara-camera.user.js
```

Then repackage the bundle from the `Extension/` files (`manifest.json`, `content.js`, `popup.html`, `popup.js`,
`rules.json`, `icon16/32/48/128.png`) into `kincam.zip`, and refresh the hashes in `CHECKSUMS.txt`.

## How it works

At `document-start` on `kintara.gg/play`, KinCam grabs the game's `game.js` module, rewrites the source to add
the camera engine, and re-injects the patched module. The extension blocks the original request with a
`declarativeNetRequest` rule; the userscript neutralizes the original `<script>` tag. If patching ever fails
(e.g. the game updates and the injection points move), it **falls back to loading the game unmodified** so play
is never broken; you just don't get the camera until KinCam is updated.

## Tip the dev

Free to use. If you enjoy it, KINS / SOL tips are appreciated:

```
F1ULZxHK9PicLNp5Nk6DnS86Rk1Lc37rX6ex7XprACQf
```

---

Not affiliated with Kintara. A community fan tool. Some camera modes add controls that interact with the game;
use it within Kintara's rules.
