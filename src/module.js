/**
 * Register the module lifecycle with Foundry.
 * @module
 */

import "./styles/module.scss";
import "./styles/systems/dnd5e/character.scss";
import "./styles/systems/dnd5e/tidy5e-sheet.scss";
import "./styles/systems/dnd5e/spell-book.scss";
import "./styles/systems/pf2e/character.scss";
import "./styles/integrations/ve-mobile.scss";
import "./styles/integrations/swipe-vtt.scss";
import { registerHooks } from "./scripts/hooks/index.js";
import { registerViewerHooks } from "./scripts/viewer.js";

registerHooks();
registerViewerHooks();
