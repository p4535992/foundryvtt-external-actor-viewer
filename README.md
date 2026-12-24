# External Actor Viewer

External Actor Viewer aims to make character sheets available while their Foundry VTT world is offline.

**This is an early preview for Foundry VTT 14.** You can check module status and configure diagnostics. Viewing, exporting and sharing actors are still in development.

## Try the preview

Use a Foundry VTT 14 test world. The preview requires no additional modules.

1. Extract the preview’s `module.zip` into your Foundry user data directory under `Data/modules/`. Check that `Data/modules/external-actor-viewer/module.json` exists.
2. Restart Foundry, open your test world and enable **External Actor Viewer** under **Manage Modules**.
3. Open **Configure Settings → External Actor Viewer** to toggle **Enable debug logging** for your client. A GM can also select **Reset settings to default**.

For local builds, see the [development guide](wiki/development.md). For macro examples, see the [API guide](wiki/api/api.md).

## Support

[Report an issue](https://github.com/p4535992/foundryvtt-external-actor-viewer/issues) with your Foundry build, game system and module version. You can also use **Report an issue** in the module settings.

[Support p4535992 on Patreon](https://www.patreon.com/p4535992)

## License and credits

The module uses the [Foundry VTT JavaScript template](https://github.com/p4535992/foundryvtt-module-template). See the [MIT license](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md) for the template, libWrapper shim and Foundry terms.
