# External Actor Viewer

![Latest Release Download Count](https://img.shields.io/github/downloads/p4535992/foundryvtt-external-actor-viewer/latest/module.zip?color=2b82fc&label=DOWNLOADS&style=for-the-badge)
[![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Fexternal-actor-viewer&colorB=006400&style=for-the-badge)](https://forge-vtt.com/bazaar#package=external-actor-viewer)
![Minimum Foundry Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fp4535992%2Ffoundryvtt-external-actor-viewer%2Fmain%2Fsrc%2Fmodule.json&label=Foundry%20Version&query=$.compatibility.minimum&colorB=orange&style=for-the-badge)
![Module Version](https://img.shields.io/badge/dynamic/json.svg?url=https%3A%2F%2Fraw.githubusercontent.com%2Fp4535992%2Ffoundryvtt-external-actor-viewer%2Fmain%2Fsrc%2Fmodule.json&label=Module%20Version&prefix=v&query=$.version&colorB=red&style=for-the-badge)
[![Foundry Hub Endorsements](https://img.shields.io/endpoint?logoColor=white&url=https%3A%2F%2Fwww.foundryvtt-hub.com%2Fwp-json%2Fhubapi%2Fv1%2Fpackage%2Fexternal-actor-viewer%2Fshield%2Fendorsements&style=for-the-badge)](https://www.foundryvtt-hub.com/package/external-actor-viewer/)
![GitHub all releases](https://img.shields.io/github/downloads/p4535992/foundryvtt-external-actor-viewer/total?style=for-the-badge)

[![JavaScript](https://img.shields.io/badge/source-JavaScript-f7df1e)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Vite](https://img.shields.io/badge/build-Vite-646cff)](https://vite.dev/guide/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

<!--
Maintainers and AI assistants, keep this README focused on using the module.
Follow wiki/development.md#readme-guidelines when updating this page.
-->

## Summary

External Actor Viewer lets a GM share a direct link to a character sheet in a running Foundry VTT 14 world. The player signs in with a world account and opens the game system’s own sheet full screen. The GM can disconnect while the world stays online.

External Actor Viewer requires no additional modules or web services. It has been tested with Foundry 14.371, D&D 5e 6.1.2 and Pathfinder Second Edition 8.7.2.

[Install the module](#installation) · [Share a character](#share-a-character) · [Browse the guides](wiki/README.md) · [Explore the API](wiki/api/api.md)

## Features

- **Share a character sheet.** Choose the current browser address or an available LAN or Internet address from Foundry.
- **Control access.** Use Foundry’s ownership settings to let players view a character or use its abilities. Revoking access closes the open sheet.
- **Play from the sheet.** The game system and enabled modules handle rolls, spells and resource use. When a player spends a spell slot, everyone viewing the character sees the change.
- **Use a smaller screen.** D&D 5e character tabs move to the bottom on narrow displays. Full-screen mode hides Foundry’s resolution and hardware acceleration banners. Other notifications stay visible.
- **Return to the tabletop.** Close the sheet to restore the normal interface and any display warnings that still apply.

## Installation

1. Open [External Actor Viewer releases](https://github.com/p4535992/foundryvtt-external-actor-viewer/releases) and copy the link to the `module.json` asset attached to the version you want.
2. Open **Setup → Add-on Modules → Install Module** in Foundry.
3. Paste the link into **Manifest URL** and select **Install**.
4. Open your world and enable **External Actor Viewer** under **Manage Modules**.

If you installed the alpha, repeat the installation with the stable release’s `module.json` to receive future stable updates.

For a manual installation, extract `module.zip` into your Foundry user data directory under `Data/modules/`. Check that `Data/modules/external-actor-viewer/module.json` exists. Restart Foundry and enable the module in your world.

For a local build, see the [development guide](wiki/development.md).

### Share a character

1. As GM, right-click a world actor in the Actors directory and select **Share actor sheet**. You can also use the sheet’s header menu.
2. Choose **Configure Ownership**. Give the player **Observer** to view the sheet or **Owner** to edit the character and use its abilities. **Limited** follows the system’s limited sheet rules.
3. Open **Share actor sheet** again, choose an address the player can reach and select **Copy link**. A link starting with `localhost` or `127.0.0.1` works only on your computer. If your public address is missing, open Foundry through the player-facing address before copying the link.
4. Send the link to the player. They sign in with their world account. Players already in the world can choose **Open full-screen sheet** from the sheet menu.

The link contains the world and actor IDs. For an outside guest, create a dedicated **Player** user and send the credentials separately. Normal world permissions remain in effect, including access to other documents. To revoke access to the character, set that player’s ownership to **None**.

### Compatibility

Keep the world active. Some abilities and automations require a connected GM or an active canvas. The viewer leaves the client’s canvas setting unchanged.

On Pathfinder Second Edition sheets, the sharing and full-screen controls appear in the title bar. On narrow screens, scroll down for the sidebar and swipe horizontally to reach wide fields.

On Foundry 14.371, keep the canvas enabled if the GM will change permissions during play. With the canvas disabled, Foundry can report a token error during a live permission change. See [viewer verification](wiki/verification.md) for tested combinations and small-screen limits.

### Using a phone

Open the shared link in your phone’s browser. No mobile add-on is required. If a resolution warning covers **Join Game**, tap the warning to dismiss it. The viewer takes over after sign-in.

### Recommended Modules

We recommend [VE Mobile](https://foundryvtt.com/packages/ve-mobile) **1.2.2 or later** for players who also use the tabletop on a phone. Choose **Phone** during setup. The link opens the requested character’s native sheet. Close it to return to VE Mobile. You can skip VE Mobile if you only need the shared sheet.

### Supported Integrations

- [Swipe – Mobile VTT](https://foundryvtt.com/packages/swipe-vtt) requires socketlib. To keep the native sheet, the GM should right-click the character in **Actors** and choose **Disable Swipe sheet** before sharing. This affects everyone using that character. Otherwise Swipe can switch to its own drawer when permissions change.
- [TouchVTT](https://foundryvtt.com/packages/touch-vtt) support on Foundry 14 is **experimental**. Its published verification stops at 13.351. Sheet taps passed our [touch tests](wiki/verification.md#phone-touch-tests) on 14.371. Map gestures remain untested.
- [Tidy 5e Sheet](https://github.com/kgar/foundry-vtt-tidy-5e-sheets) opens in the viewer when selected as the character’s D&D 5e sheet.
- [Spell Book](https://github.com/Sayshal/spell-book) works with the standard D&D 5e sheet and Tidy. Enable [3DS Atlas](https://github.com/Sayshal/3ds-atlas) and check that the character’s class has a spell list. On narrow screens the list appears below the search and save controls. Wait for the save confirmation before closing the book.

## Issues

To report a bug or request a feature, visit the project’s [GitHub Issues page](https://github.com/p4535992/foundryvtt-external-actor-viewer/issues) and search for similar issues. If you don’t find a match, select **New issue**.

Choose **Bug report** or **Feature request**. You can also open GitHub Issues from **Configure Settings → External Actor Viewer → Report an issue**.

For a bug, include the steps to reproduce it, the expected and actual results, your Foundry build, module version, game system and version, browser or desktop client, and user role. If relevant, include the actor’s ownership level. Remove private data from screenshots and console messages before posting.

[Support p4535992 on Patreon](https://www.patreon.com/p4535992)

## License

See **[Third-party notices](THIRD_PARTY_NOTICES.md)** for the shim’s MIT notice, the optional module’s LGPLv3 license, and Foundry’s platform terms.

- **External Actor Viewer** — MIT License. Copyright (c) 2025 p4535992. See the [project license](LICENSE).
- **[Foundry VTT JavaScript module template](https://github.com/p4535992/foundryvtt-module-template)** — MIT License. Copyright (c) 2025 Derek Fredrickson.
- **Bundled libWrapper shim** — MIT License. Copyright © 2021 fvtt-lib-wrapper Rui Pinheiro. See the [upstream shim license](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/shim/LICENSE).
- **Optional libWrapper module** — the separately installed library uses the GNU Lesser General Public License, version 3. See the [libWrapper project](https://github.com/ruipin/fvtt-lib-wrapper) and its [license](https://github.com/ruipin/fvtt-lib-wrapper/blob/master/LICENSE).
- **Foundry Virtual Tabletop** — the platform has its own [End User License Agreement](https://foundryvtt.com/article/license/), including the Limited License for Package Development.

Keep the licenses and attribution notices with any copy you distribute.

### MIT terms for the template and bundled shim

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
