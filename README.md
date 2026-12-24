# External Actor Viewer

Send a player a link that opens a character sheet full screen in a running Foundry VTT 14 world. The player signs in with their usual Foundry account. The GM can disconnect while the world stays online.

The module opens the sheet registered by the game system and loads the world's enabled modules. Changes to the character are live. There is no separate export, password store or web service.

## Install the preview

1. Extract the preview’s `module.zip` into your Foundry user data directory under `Data/modules/`. Check that `Data/modules/external-actor-viewer/module.json` exists.
2. Restart Foundry, launch the world and enable **External Actor Viewer** under **Manage Modules**. The viewer has no required add-ons.

## Share a character

1. As GM, right-click a world actor in the Actors directory and select **Share actor sheet**. You can also find this command in the sheet's header menu.
2. Choose **Configure Ownership** to review access. Give the player **Observer** to view the sheet or **Owner** to edit the character and use its abilities. **Limited** follows the system's limited sheet rules.
3. Open **Share actor sheet** again. Choose the current browser address or one of Foundry’s available LAN or Internet addresses, then **Copy link**. A link starting with `localhost` or `127.0.0.1` only works on that computer. If your public address is missing, open Foundry through the player-facing address before copying the link.
4. The player opens the link and signs in. Close the sheet to return to the tabletop. Players already in the world can select **Open full-screen sheet** from the sheet menu.

The link contains the world and actor IDs. For an outside guest, create a dedicated **Player** user in the world and give that user the intended permissions. Send their credentials separately. To revoke access, change the actor's ownership to **None** for that player. Hiding the tabletop is a display preference. Normal world permissions remain in effect, including access to other documents.

The viewer requires the world to stay active. Abilities, resource consumption and automation follow the game system and installed modules. Some workflows may require a connected GM or an active canvas. The viewer leaves the client's canvas setting unchanged.

In full-screen sheet mode the viewer hides Foundry’s resolution and hardware acceleration banners. Other notifications stay visible. Returning to the tabletop restores any display warnings that still apply.

For Foundry 14.371, keep the canvas enabled if the GM will change permissions during play. With the canvas disabled, Foundry can report a token error during a live permission change. See [viewer verification](wiki/verification.md) for the tested combinations and small-screen limits.

For local builds, see the [development guide](wiki/development.md). For macro examples, see the [API guide](wiki/api/api.md).

## Support

[Report an issue](https://github.com/p4535992/foundryvtt-external-actor-viewer/issues) with your Foundry build, game system and module version. You can also use **Report an issue** in the module settings.

[Support p4535992 on Patreon](https://www.patreon.com/p4535992)

## License and credits

The module uses the [Foundry VTT JavaScript template](https://github.com/p4535992/foundryvtt-module-template). See the [MIT license](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md) for the template, libWrapper shim and Foundry terms.
