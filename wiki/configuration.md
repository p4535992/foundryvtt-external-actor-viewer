# Configuration

## Module identity

The manifest in `src/module.json` defines External Actor Viewer. Keep the ID `external-actor-viewer` in the manifest, the package name, `MODULE_ID` in `src/scripts/constants.js`, and the root key of each file in `src/lang/`.

When changing the development version, update the manifest, `package.json` and `MODULE_VERSION` together. Keep `MODULE_TITLE` equal to the manifest title. Run `npm install --package-lock-only` after package changes and check the result with `npm run check`.

## Local Foundry configuration

Use [foundryconfig.example.json](../foundryconfig.example.json) as the starting point for a local `foundryconfig.json` at the repository root. This file is ignored by Git. Production builds and automated tests run without it.

- Set `dataPath` to the absolute path of your test installation's `Data` directory. The link command uses its `modules` subdirectory.
- Set `foundryUrl` to the running server's URL. Vite listens locally on `vitePort`, which defaults to `30001`.
- To launch the Node distribution, set `versions.14.entry` to its absolute JavaScript entry path. To launch the desktop application, set `versions.14.executable` to its path and omit `entry`.
