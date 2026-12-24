# Preparing a release

Use the [development setup](development.md#local-setup) and run `npm run check`. Add one dated section for the intended version in [CHANGELOG.md](../CHANGELOG.md). Use an unprefixed semantic version and at least one change under a heading such as `### Added`.

## Local preview

These commands build and verify the first alpha locally. They leave the source manifest unchanged and do not publish anything.

```sh
npm run release:prepare -- --tag 14.0.0-alpha.1 --repository p4535992/foundryvtt-external-actor-viewer
npm run verify:package -- --artifacts artifacts --tag 14.0.0-alpha.1 --repository p4535992/foundryvtt-external-actor-viewer
```

The installable files are `artifacts/module.json` and `artifacts/module.zip`. The archive contains a single `external-actor-viewer/` directory. Its manifest must match the standalone manifest byte for byte. Extract the archive under `Data/modules/` in a separate Foundry test installation for [runtime validation](verification.md).

## GitHub workflows

**Check** runs the automated checks on demand. **Create Release** runs the checks, verifies the archive, creates a tag and publishes the selected version. Only run it when ready to publish. Choose `prerelease` for an alpha or release candidate and `stable` for a final version.

The prerelease manifest stays pinned to its own tag. Stable releases use the latest stable manifest as the update feed. Both channels point to the ZIP for the exact tag.
