# Security Policy

## What KinCam is, and its trust model

KinCam is a Tampermonkey-style **userscript**. On `kintara.gg` it intercepts the
game's `game.js` module, rewrites the source to add cinematic-camera features,
and re-injects it. It runs in the page's **main world** (`@grant none`) at
`document-start`.

Consequence: like *every* userscript, KinCam runs with the **full privileges of
the kintara.gg page** it loads on. The published version does **not** read your
login, cookies, session tokens, or wallet keys, and it sends **no data anywhere**
— but that capability exists by design. Your safety therefore rests on two
things: (1) the source being reviewable, and (2) the update channel being
trustworthy. This document is about (2).

## The auto-update channel (read this)

The script auto-updates through your userscript manager from:

```
https://kincambot.github.io/kintara-camera/kintara-camera.user.js
```

(`@updateURL` / `@downloadURL`). Userscript managers silently install any build
with a **higher `@version`** — there is no Subresource Integrity, no code
signing, and no per-update review. The manager simply trusts that URL plus the
version number.

**This means whoever controls that URL can run code in your browser on
kintara.gg.** A compromised GitHub account, a hostile maintainer, or a namespace
takeover could push a malicious update that reads your session or injects code
into the game. We mitigate this operationally (see the maintainer checklist),
and we disclose it plainly here and on the install page.

If you would rather review **every** update yourself, turn off auto-update for
KinCam in your userscript manager and re-install manually after reading the
diff.

## Verifying the copy you run

Every release's SHA-256 is published in [`CHECKSUMS.txt`](./CHECKSUMS.txt) and on
the GitHub Releases page. To check the file you installed or downloaded:

```bash
# macOS / Linux
shasum -a 256 kintara-camera.user.js
```
```powershell
# Windows (PowerShell)
Get-FileHash kintara-camera.user.js -Algorithm SHA256
```

Compare the output against the entry for that `@version` in `CHECKSUMS.txt`. If
it does not match, **do not run it** and report it (below).

## What KinCam does and does not do

- **Network:** the only request it makes is re-fetching the game's own,
  same-origin `game.js`. No analytics, telemetry, beacons, or third-party calls.
- **Storage:** `localStorage` is used only for camera preferences
  (`kintara.cameraMode`, `kintaraFramings`).
- **Never** reads cookies, auth/session tokens, or wallet objects.
- Photo/clip capture stays entirely on your device.

## Maintainer hardening checklist

These are the real mitigations for the auto-update risk. Keep them all true:

- [ ] **2FA** enabled on the `KinCamBot` GitHub account (this is the top attack
      vector — account compromise).
- [ ] **Branch protection** on the branch GitHub Pages serves from: require pull
      requests, require review, and disallow force-pushes.
- [ ] **Signed, annotated release tags** (`git tag -s vX.Y.Z`).
- [ ] On **every** release: bump `@version`, regenerate the SHA-256, and add it
      to `CHECKSUMS.txt` (and the Releases page).
- [ ] Publish the **donation/tip address** in a second, immutable location so a
      future swap in the script is detectable.

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

- Preferred: open a private **GitHub Security Advisory** on this repository
  (Security → Advisories → Report a vulnerability).
- Or email **rawbotgg@gmail.com**.

We aim to acknowledge reports within a few days and to ship a fix (with a new
`@version` and checksum) as quickly as is practical.
