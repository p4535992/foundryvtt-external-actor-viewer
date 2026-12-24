# Tracking template updates

External Actor Viewer started from [revision fbb5cc1 of the JavaScript template](https://github.com/p4535992/foundryvtt-module-template/tree/fbb5cc17f1a8aaedd3f33547755a97b479c72468). To compare the recorded files with the template's current `main` branch, run the following command.

```sh
npm run upstream:check
```

The command reads the files listed in `upstream.json` through the GitHub contents API and compares their Git blob hashes with the recorded baseline. It reports each file as unchanged, changed, or removed. Review a changed file before applying it to your module. After reviewing it, update its recorded hash. Keep the template repository as the comparison source when renaming a derived module.

Run `npm run upstream:check -- --offline` to validate the baseline locally. Add `--json` to a comparison for machine-readable results. Exit code 0 means every file matches, 2 means at least one file changed or was removed, and 1 means the comparison could not complete. An optional `GITHUB_TOKEN` can be used for GitHub API rate limits.

The `actionPins` entries record the revisions used by the GitHub workflows. Review these separately when updating an action.
