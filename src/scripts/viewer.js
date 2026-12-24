/**
 * Open the world's registered Actor sheet using the signed-in user's permissions.
 * @module
 */

import { MODULE_ID, translationKey } from "./constants.js";
import { reportError } from "./logger.js";
import { closeSpellBooks } from "./systems/dnd5e/spell-book.js";

const VIEWER_PARAM = "externalActorViewer";
const VIEWER_CLASS = `${MODULE_ID}-active`;
const SHEET_CLASS = `${MODULE_ID}-sheet`;
// Swipe recognizes "mobile-" in a class name as a window with its own responsive layout.
const MOBILE_SHEET_CLASS = `${MODULE_ID}-mobile-sheet`;
const DISPLAY_WARNING_CLASS = `${MODULE_ID}-display-warning`;
let viewerSheet = null;
let restoreDisplayWarnings = null;

/**
 * Generate a link for the current host and Foundry route prefix.
 * @param {string} actorId
 * @returns {string}
 */
export function getViewerLink(actorId) {
  const url = new URL(foundry.utils.getRoute("game"), window.location.origin);
  url.searchParams.set(VIEWER_PARAM, "true");
  url.searchParams.set("worldId", game.world.id);
  url.searchParams.set("actorId", actorId);
  return url.href;
}

/**
 * Offer the current browser address and any distinct invitation addresses Foundry knows.
 * @param {string} actorId
 * @returns {Map<string, string>} Localization keys mapped to complete sheet links.
 */
export function getViewerLinks(actorId) {
  const current = getViewerLink(actorId);
  const links = new Map([[translationKey("Viewer.Current"), current]]);
  const addresses = game.data?.addresses;
  for (const [field, label] of [
    ["local", "INVITATIONS.Local"],
    ["remote", "INVITATIONS.Internet"],
    ["remote6", "INVITATIONS.InternetV6"],
  ]) {
    const address = addresses?.[field];
    if (!address || !URL.canParse(address)) continue;
    const server = new URL(address);
    if (!["http:", "https:"].includes(server.protocol) || server.username || server.password) continue;
    const route = server.pathname.replace(/\/(?:join|game)\/?$/, "").replace(/\/$/, "");
    const target = new URL(current);
    const link = new URL(server.origin);
    link.pathname = route ? `${route}/game` : target.pathname;
    link.search = target.search;
    if (![...links.values()].includes(link.href)) links.set(label, link.href);
  }
  return links;
}

/**
 * Identify an explicit viewer request without falling back to another character.
 * @param {URL} url
 * @param {string} worldId
 * @returns {string | null} Actor ID, empty for an invalid link, null for a regular game.
 */
export function requestedActorId(url, worldId) {
  const params = url.searchParams;
  if (params.get(VIEWER_PARAM) !== "true") return null;
  if (params.has("worldId") && params.get("worldId") !== worldId) return "";
  const id = params.get("actorId") ?? "";
  return /^[a-zA-Z0-9_-]{1,64}$/.test(id) ? id : "";
}

/**
 * Discard only the viewer's query parameters when returning to the tabletop.
 */
function clearLink() {
  const url = new URL(window.location.href);
  for (const key of [VIEWER_PARAM, "actorId", "worldId"]) url.searchParams.delete(key);
  window.history.replaceState(window.history.state, "", url);
}

/**
 * Respect the sheet's own view threshold, including system-specific limited sheets.
 * @param {object} actor
 * @returns {boolean}
 */
function canView(actor) {
  return Boolean(actor?.testUserPermission(game.user, "LIMITED") && actor.sheet && actor.sheet.isVisible !== false);
}

/**
 * Foundry recreates the resolution banner on resize. Match the current localized
 * issues and leave the notification queue and its dismissal handlers intact.
 * @returns {(() => void) | null} Restore the normal display on exit.
 */
function watchDisplayWarnings() {
  const list = document.getElementById("notifications");
  if (!list || !game.issues?.usabilityIssues) return null;

  const refresh = () => {
    const { resolutionTooLow, hardwareAccel } = game.issues.usabilityIssues;
    const resolution = resolutionTooLow && game.i18n.format(resolutionTooLow.message, resolutionTooLow.params);
    const hardware = hardwareAccel && game.i18n.localize(hardwareAccel.message);
    for (const banner of list.querySelectorAll(".notification.permanent")) {
      const message = banner.querySelector("p")?.textContent.trim();
      const match =
        (banner.classList.contains("error") && message === resolution) ||
        (banner.classList.contains("warning") && message === hardware);
      banner.classList.toggle(DISPLAY_WARNING_CLASS, Boolean(message && match));
    }
  };
  refresh();
  const observer = new MutationObserver(refresh);
  observer.observe(list, { childList: true, subtree: true, characterData: true });
  return () => {
    observer.disconnect();
    for (const banner of list.querySelectorAll(`.${DISPLAY_WARNING_CLASS}`)) {
      banner.classList.remove(DISPLAY_WARNING_CLASS);
    }
  };
}

/**
 * Present just this sheet. Child sheets and activity dialogs retain their own windows.
 * @param {object} app
 */
function focusSheet(app) {
  if (app !== viewerSheet) return;
  const element = app.element?.classList ? app.element : app.element?.[0];
  element.classList.add(SHEET_CLASS);
  if (game.modules?.get("swipe-vtt")?.active) element.classList.add(MOBILE_SHEET_CLASS);
  document.body.classList.add(VIEWER_CLASS);
  restoreDisplayWarnings ??= watchDisplayWarnings();
}

/**
 * Keep the current tab and pending sheet state when entering from the tabletop.
 * @param {object} app
 */
function expandSheet(app) {
  if (viewerSheet || !canView(app.document)) return;
  const url = new URL(window.location.href);
  for (const [key, value] of new URL(getViewerLink(app.document.id)).searchParams) {
    url.searchParams.set(key, value);
  }
  window.history.replaceState(window.history.state, "", url);
  viewerSheet = app;
  focusSheet(app);
}

/**
 * Restore the normal interface and URL on close, including Escape.
 * @param {object} app
 */
function leaveViewer(app) {
  if (app !== viewerSheet) return;
  viewerSheet = null;
  const element = app.element?.classList ? app.element : app.element?.[0];
  element?.classList.remove(SHEET_CLASS);
  element?.classList.remove(MOBILE_SHEET_CLASS);
  document.body.classList.remove(VIEWER_CLASS);
  restoreDisplayWarnings?.();
  restoreDisplayWarnings = null;
  clearLink();
}

/**
 * Stop displaying an actor immediately when its grant is revoked or it is deleted.
 * @param {object} actor
 */
async function checkAccess(actor) {
  if (!viewerSheet || viewerSheet.document !== actor) return;
  if (game.actors.get(actor.id) === actor && canView(actor)) return;
  const sheet = viewerSheet;
  // Swipe can open its own drawer when the player gains ownership.
  try {
    const drawer = globalThis.SwipeVTT?.MobileSheetDrawer;
    if (
      drawer &&
      document.querySelector(".mobile-sheet-carousel .carousel-avatar.selected")?.dataset.actorId === actor.id
    ) {
      drawer.close?.(actor.id);
      drawer.destroyInstance?.();
    }
  } catch (error) {
    reportError("Closing Swipe character drawer", error, { notify: false });
  }
  leaveViewer(sheet);
  await Promise.all([sheet.close({ submit: false }), closeSpellBooks(actor)]);
  ui.notifications.warn(translationKey("Viewer.Unavailable"), { localize: true });
}

/**
 * Open the native sheet after login. No socket query, export or ownership change is required.
 * @returns {Promise<void>}
 */
export async function openLinkedSheet() {
  if (game.view !== "game") return;
  const id = requestedActorId(new URL(window.location.href), game.world.id);
  if (id === null) return;
  const actor = id && game.actors.get(id);
  if (!actor || !canView(actor)) {
    clearLink();
    ui.notifications.warn(translationKey("Viewer.Unavailable"), { localize: true });
    return;
  }
  const sheet = actor.sheet;
  viewerSheet = sheet;
  try {
    await sheet.render({ force: true });
    if (sheet.rendered) focusSheet(sheet);
  } catch (error) {
    leaveViewer(sheet);
    throw error;
  }
}

/**
 * Offer the GM a link and the standard ownership editor, without changing permissions.
 * @param {object} actor
 */
function shareSheet(actor) {
  if (!game.user.isGM || !actor || game.actors.get(actor.id) !== actor) return;
  const links = getViewerLinks(actor.id);
  const content = document.createElement("div");
  if (links.size > 1) {
    const selector = document.createElement("select");
    selector.name = "address";
    selector.setAttribute("aria-label", game.i18n.localize(translationKey("Viewer.Address")));
    for (const key of links.keys()) selector.add(new Option(game.i18n.localize(key), key));
    content.append(selector);
  }
  const label = document.createElement("label");
  label.textContent = actor.name;
  const input = document.createElement("input");
  input.type = "text";
  input.readOnly = true;
  input.name = "link";
  input.setAttribute("value", getViewerLink(actor.id));
  label.append(input);
  const note = document.createElement("p");
  note.textContent = game.i18n.localize(translationKey("Viewer.Hint"));
  content.append(label, note);
  if (game.modules?.get("swipe-vtt")?.active && !actor.getFlag("swipe-vtt", "disableMobileSheet")) {
    const hint = document.createElement("p");
    hint.textContent = game.i18n.format(translationKey("Viewer.SwipeHint"), {
      action: game.i18n.localize("SWIPE_VTT.Sheets.DisableMobileSheet"),
    });
    content.append(hint);
  }

  const dialog = new foundry.applications.api.DialogV2({
    window: { title: translationKey("Viewer.Share"), icon: "fa-solid fa-link" },
    position: { width: 500 },
    content,
    buttons: [
      {
        action: "permissions",
        label: "OWNERSHIP.Configure",
        icon: "fa-solid fa-user-lock",
        callback: () =>
          new foundry.applications.apps.DocumentOwnershipConfig({ document: actor }).render({ force: true }),
      },
      {
        action: "copy",
        label: translationKey("Viewer.Copy"),
        icon: "fa-solid fa-copy",
        default: true,
        callback: async (_event, button) => {
          await game.clipboard.copyPlainText(button.form.elements.namedItem("link").value);
          ui.notifications.info(translationKey("Viewer.Copied"), { localize: true });
        },
      },
    ],
  });
  dialog.addEventListener("render", () => {
    const selector = dialog.element.querySelector('select[name="address"]');
    const link = dialog.element.querySelector('input[name="link"]');
    selector?.addEventListener("change", () => {
      link.value = links.get(selector.value);
    });
    link.addEventListener("click", () => link.select());
  });
  return dialog.render({ force: true });
}

/**
 * Share the same actions between ApplicationV2 and legacy sheets such as PF2e.
 * @param {object} app
 * @returns {object[]}
 */
function sheetControls(app) {
  const actor = app.document;
  if (!actor || game.actors.get(actor.id) !== actor) return [];
  const controls = [];
  if (game.user.isGM) {
    controls.push({
      action: `${MODULE_ID}-share`,
      label: translationKey("Viewer.Share"),
      icon: "fa-solid fa-link",
      onClick: () => shareSheet(actor),
    });
  }
  if (!viewerSheet) {
    controls.push({
      action: `${MODULE_ID}-open`,
      label: translationKey("Viewer.Open"),
      icon: "fa-solid fa-expand",
      onClick: () => expandSheet(app),
    });
  }
  return controls;
}

/**
 * Register the GM sharing controls and native sheet lifecycle listeners.
 */
export function registerViewerHooks() {
  Hooks.on("getActorContextOptions", (directory, options) => {
    if (!game.user.isGM || directory.collection !== game.actors) return;
    options.push({
      label: translationKey("Viewer.Share"),
      icon: "fa-solid fa-link",
      onClick: (_event, entry) => shareSheet(game.actors.get(entry.dataset.entryId)),
    });
  });
  Hooks.on("getHeaderControlsActorSheetV2", (app, controls) => controls.push(...sheetControls(app)));
  Hooks.on("getActorSheetHeaderButtons", (app, buttons) => {
    const legacy = sheetControls(app).map(({ action, label, icon, onClick }) => ({
      class: action,
      label,
      icon,
      onclick: onClick,
    }));
    buttons.unshift(...legacy);
  });
  for (const name of ["ActorSheetV2", "ActorSheet"]) {
    Hooks.on(`render${name}`, focusSheet);
    Hooks.on(`close${name}`, leaveViewer);
  }
  Hooks.on("updateActor", checkAccess);
  Hooks.on("deleteActor", checkAccess);
  Hooks.once("ready", () => openLinkedSheet().catch((error) => reportError("Opening actor sheet", error)));
}
