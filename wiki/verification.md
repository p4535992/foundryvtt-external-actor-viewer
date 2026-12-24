# Verification

Run `npm run check` at the repository root. This checks JavaScript, JSON, formatting, type declarations, API documentation, Node tests, the production build and the installable files. Use the [release checks](releasing.md) to verify a packaged ZIP and its matching manifest.

## Foundry runtime validation

On 2026-12-24 the viewer passed a Chromium run with External Actor Viewer 14.0.0-alpha.1, Foundry 14.371 and D&D 5e 6.1.2. The test world had libWrapper, socketlib, Item Piles, its D&D 5e integration and Monk’s Active Tile Triggers enabled.

The [lab scenario](../tests/lab/actor_sheet.py) opens a temporary character as an Observer. The GM grants Owner while the sheet stays open. The player casts a first-level spell, both clients see one of two slots remaining, and revocation closes the sheet. The scenario removes its character and associated chat messages.

To repeat this check, use a disposable `lab-dnd5e` world in the private Foundry module lab with the current distribution installed and enabled. From the lab root, using its Python environment, substitute the paths to the prepared state and this repository.

```sh
python smoke.py dnd5e --state "<lab-state>" --port 31147 --start --trace off --scenario "<repository>/tests/lab/actor_sheet.py"
```

In a separate browser run, a player opened a GM-generated link from a fresh login after the GM had disconnected. The player cast a spell with the native activity dialog and the sheet showed a spent slot. The GM's sharing commands, ownership editor and local address selector were also exercised. Internet address generation uses unit tests with example hosts. Public network connectivity and other game systems remain untested.

### Canvas and screen size

The viewer hides the two permanent Foundry banners for insufficient resolution and hardware acceleration. In Chromium, the banners stayed hidden after resizing from 412 × 864 to 390 × 810 and after reloading the full-screen sheet. An unrelated warning and error remained visible. Closing the sheet restored both banners on the tabletop.

With the client setting `core.noCanvas` enabled, a player opened the link without a connected GM. In a 412 × 864 Chromium viewport the player used the bottom navigation to cast a spell and saw one of two slots remaining. The spent slot persisted after reload. Closing the sheet restored the interface. Opening the sheet from the tabletop menu also worked. Physical phones and other browsers remain untested.

On Foundry 14.371 with the canvas disabled, changing ownership on an open actor triggered a core `Actor._onUpdate` error when it called `canvas.tokens.cycleTokens`. The Owner change took effect, revocation closed the sheet and the same link was denied on reopening. Leave the canvas enabled when changing permissions during play. The viewer never changes that preference or patches core token handling.

### Template services

Use the [runtime smoke test](runtime.md#runtime-smoke-test) and [socket checks](socketlib-migration.md#runtime-validation) for the template services. The sheet scenario covers the viewer workflow only.
