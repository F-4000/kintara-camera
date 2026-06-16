#!/usr/bin/env node
// Builds Extension/content.js from the hardened userscript so the camera engine + control
// panel never drift between the two form factors. The ONLY thing unique to the extension is
// the loader below (game.js is blocked by rules.json at the network layer, so we fetch + patch
// + inject ourselves instead of the userscript's MutationObserver approach).
//
// Re-run after editing ../kintara-camera.user.js:
//     node Extension/build-content.js
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const us = fs.readFileSync(path.join(root, 'kintara-camera.user.js'), 'utf8');

function need(marker) {
  const i = us.indexOf(marker);
  if (i === -1) throw new Error('marker not found in userscript: ' + JSON.stringify(marker));
  return i;
}

// Shared engine = absolutizeImports + kxSoftReplaceAll + patchGameSource (everything from the
// first shared function up to the userscript-only loader).
const prelude = us.slice(need('  function absolutizeImports(src) {'), need('  function loadOriginal(url) {'));
// Shared UI = mountPanel through the end of the outer IIFE (its trailing "})();" closes the
// IIFE we open in the header below).
const panel = us.slice(need('  function mountPanel() {'));

const header = `// KinCam Cinematic Camera - Chrome extension content script (MAIN world, document_start).
// GENERATED from ../kintara-camera.user.js by build-content.js - DO NOT EDIT BY HAND.
// Edit the userscript, then re-run "node Extension/build-content.js" so the engine never drifts.
(function () {
  'use strict';
  if (window.__kxExt) return;
  window.__kxExt = true;

`;

// Extension-only loader. rules.json blocks https://kintara.gg/game.js as a "script" resource so
// the original module never executes (no timing race); a fetch() is a different resource type and
// is NOT blocked, so we fetch the source ourselves, patch in the camera, and inject the patched
// module. Hardened to match the userscript: revoke the blob URL after load, fall back to the
// unmodified game if patching ever fails, and warn (instead of failing silently) on timeouts.
const loader = `  function injectPatched(out) {
    function go() {
      var blob = new Blob([out], { type: 'text/javascript' });
      var url = URL.createObjectURL(blob);
      var s = document.createElement('script'); s.type = 'module'; s.src = url;
      // free the object URL once the module has loaded (or failed) so it doesn't leak for the page's lifetime
      s.onload = s.onerror = function () { try { URL.revokeObjectURL(url); } catch (e) {} };
      (document.head || document.documentElement).appendChild(s);
      whenReady();
    }
    // our content script runs very early; make sure the page's importmap is in the DOM before our
    // module tries to resolve bare imports like 'three'.
    if (document.querySelector('script[type="importmap"]')) { go(); return; }
    var t = 0;
    var iv = setInterval(function () {
      if (document.querySelector('script[type="importmap"]')) { clearInterval(iv); go(); }
      else if (++t > 500) { clearInterval(iv); console.warn('[KinCam] no <script type=importmap> after ~4s; injecting anyway (bare imports like \\'three\\' may not resolve).'); go(); }
    }, 8);
  }

  fetch(location.origin + '/game.js', { cache: 'no-store' })
    .then(function (r) { return r.text(); })
    .then(function (code) {
      var out;
      try { out = absolutizeImports(patchGameSource(code)); }
      catch (e) {
        // patch failed (the game bundle changed) -> load the game UNMODIFIED so it still works,
        // just without the camera. The original is network-blocked, so we must re-inject it ourselves.
        console.warn('[KinCam] patch failed, loading the game unmodified: ' + e.message);
        try { out = absolutizeImports(code); } catch (e2) { console.warn('[KinCam] could not load original game code: ' + e2.message); return; }
      }
      injectPatched(out);
    })
    .catch(function (e) { console.warn('[KinCam] could not fetch game code (the game may not start): ' + e.message); });

  function whenReady() {
    var tries = 0;
    var iv = setInterval(function () {
      if (typeof window.__kintaraCameraMode === 'function') { clearInterval(iv); mountPanel(); }
      else if (++tries > 800) { clearInterval(iv); console.warn('[KinCam] camera engine did not initialize within ~80s; the control panel will not appear. Try refreshing the page.'); }
    }, 100);
  }

`;

const outFile = path.join(__dirname, 'content.js');
const content = header + prelude + loader + panel;
fs.writeFileSync(outFile, content);
console.log('Wrote ' + outFile + ' (' + content.length + ' bytes)');
