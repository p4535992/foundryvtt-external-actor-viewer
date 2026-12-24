# Develop External Actor Viewer

The Foundry VTT 14 module lives in `src/`. Start in `src/module.js` for lifecycle registration and [the runtime guide](runtime.md) for the application, settings and API.

## System-specific changes

Use the Foundry system ID for the directory and CSS scope. Put character sheet styles in `src/styles/systems/<id>/character.scss` and system-specific add-ons in sibling files. Import each stylesheet from `src/module.js`. For example, D&D 5e, Tidy and Spell Book use `body.system-dnd5e.#{$module-id}-active`. Pathfinder Second Edition uses `body.system-pf2e.#{$module-id}-active`.

Keep system-specific JavaScript under `src/scripts/systems/<id>/` and check `game.system.id` before acting. Shared viewer styles stay in `src/styles/module.scss`. Cross-system modules such as VE Mobile and Swipe use `src/styles/integrations/<module-id>.scss` with both the viewer and add-on active.

## README guidelines

Write the [project README](../README.md) for GMs and players. Keep the two badge rows from the JavaScript template, followed by Summary, Features, Installation, Issues and License. Use the GitHub repository name for releases and downloads, and the Foundry package ID for Forge and Foundry Hub. Check the version fields against [the manifest](../src/module.json).

Keep sharing instructions, permissions, support links and license notices in the README. Keep local setup, builds, tests and publishing instructions in the [guides](README.md).

## Local setup

From the repository root, use Node.js 24.24.0 (`.nvmrc`) and npm 11.21.3 (`packageManager` in `package.json`).

```sh
npm ci
npm run check
```

The production build is in `dist/external-actor-viewer/`. To rebuild without the complete test suite, run `npm run build`. To run just the module tests, use `npm test`. See [verification](verification.md) for the full check and [releasing](releasing.md) for ZIP packaging.

## Test with Foundry

Set up [foundryconfig.json](configuration.md) for your Foundry VTT 14 test installation before linking the build.

```sh
npm run dev
npm run link
npm run foundry -- --version 14
```

The link points `Data/modules/external-actor-viewer` at the local build. The link command refuses to overwrite an existing installation. Skip the launcher if you start Foundry separately.

Enable the module in a test world. In the browser console, check readiness and open the settings window.

```js
const api = game.modules.get("external-actor-viewer").api;
await api.whenReady;
console.log(api.getStatus());
await api.openSettings();
```

Use `npm run watch` to rebuild files while editing or `npm run hot` for the Vite proxy. See the [build command reference](../build/README.md) for other tasks.
