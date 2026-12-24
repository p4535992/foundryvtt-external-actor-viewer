# Changelog

## [Unreleased]

## [14.0.0] - 2026-12-24

This first stable release lets a GM share a full-screen character sheet in a running Foundry VTT 14 world. Players sign in with their world account. Foundry ownership determines whether they can view the sheet or use abilities and spend resources.

If you installed the alpha, install the `module.json` attached to this release once to receive future stable updates.

### Added

- Recommend VE Mobile 1.2.2 or later for phone users. External Actor Viewer still works without additional modules.

### Fixed

- Scope sheet layouts to the active Foundry system and limit Spell Book cleanup to D&D 5e.
- Keep the linked sheet visible in VE Mobile’s Phone mode and the bottom tabs within reach when Swipe scales windows.
- Explain Swipe’s per-character sheet setting to GMs and dismiss its matching character drawer when access is revoked in the viewer.
- Enlarge the D&D 5e bottom tabs and keep ability scores visible on narrow screens.
- Show sharing and full-screen controls on legacy actor sheets such as Pathfinder Second Edition.
- Keep Pathfinder tabs, the Tidy 5e spell list and Spell Book controls accessible on narrow screens.
- When the GM revokes access, close the viewer without submitting the form and close any Spell Book windows for the same character.

## [14.0.0-alpha.1] - 2026-12-24

### Added

- Add client diagnostics, a settings window and a read-only status API for Foundry VTT 14.
- Share world actor links and configure ownership from the Actors directory or the sheet menu.
- Open the native sheet full screen after login, with live updates and actions governed by Foundry permissions.
- Add English and Italian text and keep D&D 5e sheet tabs accessible on narrow screens.
- Hide Foundry’s resolution and hardware acceleration banners while a sheet is full screen.
- Build and test the JavaScript module from the repository root.
