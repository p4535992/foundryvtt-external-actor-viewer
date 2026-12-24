# Verification

Run `npm run check` at the repository root. This checks JavaScript, JSON, formatting, type declarations, API documentation, Node tests, the production build and the installable files. Use the [release checks](releasing.md) to verify a packaged ZIP and its matching manifest.

## Foundry runtime validation

On 2026-12-24 the viewer passed a Chromium run with External Actor Viewer 14.0.0-alpha.1, Foundry 14.371 and D&D 5e 6.1.2. The test world had libWrapper, socketlib, Item Piles, its D&D 5e integration and Monk’s Active Tile Triggers enabled.

To repeat the check, use two browser sessions in a test world. As GM, share a character with two first-level spell slots and give the player Observer access. Have the player open the link, then grant Owner access while the sheet stays open. After the player casts a first-level spell, both clients should show one slot remaining. Set ownership to None and check that the player's sheet closes.

In a separate browser run, a player opened a GM-generated link from a fresh login after the GM had disconnected. The player cast a spell with the native activity dialog and the sheet showed a spent slot. The GM's sharing commands, ownership editor and local address selector were also exercised. Internet address generation uses unit tests with example hosts. Public network connectivity remains untested.

### Additional character sheets and spell preparation

All four configurations passed on Foundry 14.371 with separate GM and player sessions in Chromium and the canvas enabled on both clients. The player opened the GM’s link at 412 × 864 as an Observer. The GM granted Owner on the open sheet and later revoked access. Both clients reflected the resource change.

| System                          | Sheet and add-ons                                          | Player action and expected result                     |
| ------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------- |
| Pathfinder Second Edition 8.7.2 | System character sheet                                     | Open three tabs and increase hero points from 1 to 2. |
| D&D 5e 6.1.2                    | Tidy 5e Sheet 15.2.0                                       | Cast a first-level spell and spend one of two slots.  |
| D&D 5e 6.1.2                    | Standard sheet, Spell Book 2.8.3 and 3DS Atlas 1.8.0       | Spend one slot and prepare Bless.                     |
| D&D 5e 6.1.2                    | Tidy 5e Sheet 15.2.0, Spell Book 2.8.3 and 3DS Atlas 1.8.0 | Spend one slot and prepare Bless.                     |

The PF2e check covered the legacy title bar controls, the Inventory, Spellcasting and Character tabs, and a hero point change. On the normal GM tabletop, dismiss Chromium’s hardware acceleration warning if it covers the title bar. Casting a PF2e spell remains untested.

The D&D 5e checks used a level 1 cleric, the English SRD cleric spell list and a first-level test spell. [Spell Book](https://github.com/Sayshal/spell-book) requires 3DS Atlas.

Spell Book 2.8.3 updates the actor before it finishes saving the selection. Closing the book immediately after the actor update caused a `querySelectorAll` error in Spell Book during one Tidy run. Wait for the save confirmation. The test waits for the saved checkbox state, closes and reopens the book, then checks that revoking access closes both windows.

The final runs recorded no uncaught page errors. Console warnings included Item Piles accessing the legacy `TokenLayer` global on both systems, plus deprecated context menu properties and the `renderChatMessage` hook in the D&D 5e world. On machines using software rendering, reduce the client graphics settings if the second canvas loads slowly.

### Phone touch tests

All eight combinations passed on Foundry 14.371 with a signed-in player and a separate GM. The mobile check used Chromium with Android touch emulation at 390 × 844 CSS pixels. Both clients had the canvas enabled. Each row ran separately on the standard D&D 5e 6.1.2 and PF2e 8.7.2 character sheets.

| Mobile add-on                                                          | Configuration and checks                                                                                                                                                               |
| ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| None                                                                   | Open the linked sheet directly and reach the tabs by touch.                                                                                                                            |
| [VE Mobile](https://foundryvtt.com/packages/ve-mobile) 1.2.2           | Choose **Phone**. The requested native sheet should stay in front. Closing the viewer should restore VE Mobile.                                                                        |
| [Swipe – Mobile VTT](https://foundryvtt.com/packages/swipe-vtt) 2.14.2 | Enable socketlib. Choose **Disable Swipe sheet** for the test actor and accept the suggested performance profile. Check that Swipe's controls leave the sheet and its tabs accessible. |
| [TouchVTT](https://foundryvtt.com/packages/touch-vtt) 2.3.13           | Test ordinary taps in the sheet. The package lists 13.351 as its last verified build.                                                                                                  |

Start as an Observer. Check the linked sheet fills the phone and is read-only. Grant Owner while it stays open. On D&D 5e, tap the Spells tab and cast a first-level spell. Both clients should show one slot left out of two. On PF2e, visit Inventory, Spellcasting and Character, then increase hero points from one to two. Revoke ownership and check that the viewer closes, the URL is cleared of viewer parameters and the character is absent from Swipe’s drawer.

Swipe can replace the system sheet on a permission change. On D&D 5e this closed the linked sheet. On PF2e the extra drawer could still show the character after revocation. The GM can prevent that replacement by right-clicking the actor and selecting **Disable Swipe sheet**. This changes Swipe’s behavior for that actor across users. The viewer leaves the choice to the GM. When the viewer is active, it hides the extra controls and dismisses a matching drawer on revocation.

TouchVTT logged a warning about the deprecated ApplicationV1 framework. No uncaught JavaScript errors occurred in these runs. This test covers taps in the sheet on v14. Physical phones, Safari, map gestures, combinations of mobile add-ons and Swipe’s subscriber features remain untested. On a fresh sign-in, a Foundry warning may cover the join button before the viewer loads. Tap the warning to dismiss it.

### Canvas and screen size

The viewer hides the two permanent Foundry banners for insufficient resolution and hardware acceleration. In Chromium, the banners stayed hidden after resizing from 412 × 864 to 390 × 810 and after reloading the full-screen sheet. An unrelated warning and error remained visible. Closing the sheet restored both banners on the tabletop.

With the client setting `core.noCanvas` enabled, a player opened the link without a connected GM. In a 412 × 864 Chromium viewport the player used the bottom navigation to cast a spell and saw one of two slots remaining. The spent slot persisted after reload. Closing the sheet restored the interface. Opening the sheet from the tabletop menu also worked. Physical phones and other browsers remain untested.

On Foundry 14.371 with the canvas disabled, changing ownership on an open actor triggered a core `Actor._onUpdate` error when it called `canvas.tokens.cycleTokens`. The Owner change took effect, revocation closed the sheet and the same link was denied on reopening. Leave the canvas enabled when changing permissions during play. The viewer never changes that preference or patches core token handling.

### Template services

Use the [runtime smoke test](runtime.md#runtime-smoke-test) and [socket checks](socketlib-migration.md#runtime-validation) for the template services. The sheet scenario covers the viewer workflow only.
