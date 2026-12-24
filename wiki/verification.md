# Verification

Run `npm run check` at the repository root. This checks JavaScript, JSON, formatting, type declarations, API documentation, Node tests, the production build and the installable files. Use the [release checks](releasing.md) to verify a packaged ZIP and its matching manifest.

## Foundry runtime validation

The preview targets Foundry generation 14. Runtime verification in a world is pending. Leave the manifest's `compatibility.verified` field unset until the installed build has been tested.

Run the [runtime smoke test](runtime.md#runtime-smoke-test) and [socket checks](socketlib-migration.md#runtime-validation) with a GM and a player. Record the module version, Foundry build, system, client roles and outcomes here.
