/** Test the entry points and permission boundaries of the native sheet viewer. */
import assert from "node:assert/strict";
import test from "node:test";
import { MODULE_ID, translationKey } from "../src/scripts/constants.js";
import { getViewerLink, getViewerLinks, registerViewerHooks, requestedActorId } from "../src/scripts/viewer.js";

const worldId = "test-world";
const actorId = "ABC123";

function setup(t, permission = 2) {
  const hooks = new Map();
  const warnings = [];
  const bodyClasses = new Set();
  const sheetClasses = new Set();
  const classList = (classes) => ({ add: (value) => classes.add(value), remove: (value) => classes.delete(value) });
  const user = { isGM: false, permission };
  const actor = {
    id: actorId,
    testUserPermission(current, level) {
      assert.equal(current, user);
      assert.equal(level, "LIMITED");
      return current.permission >= 1;
    },
  };
  const sheet = {
    document: actor,
    element: { classList: classList(sheetClasses), 0: {} },
    rendered: false,
    isVisible: true,
    async render(options) {
      assert.deepEqual(options, { force: true });
      this.rendered = true;
      hooks.get("renderActorSheetV2")(this);
    },
    async close(options) {
      this.closeOptions = options;
      this.rendered = false;
      hooks.get("closeActorSheetV2")(this);
    },
  };
  actor.sheet = sheet;
  const game = {
    user,
    view: "game",
    system: { id: "dnd5e" },
    world: { id: worldId },
    actors: new Map([[actorId, actor]]),
  };
  const location = new URL("https://example.test:3443/table/game?unrelated=123#chat");
  const globals = {
    game,
    SwipeVTT: undefined,
    window: {
      location,
      history: {
        replaceState: (_state, _title, url) => {
          location.href = url.href;
        },
      },
    },
    document: { body: { classList: classList(bodyClasses) }, getElementById: () => null },
    foundry: { applications: { instances: new Map() }, utils: { getRoute: (route) => `/table/${route}` } },
    ui: { notifications: { warn: (key) => warnings.push(key) } },
    Hooks: { on: hooks.set.bind(hooks), once: hooks.set.bind(hooks) },
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    globalThis[key] = value;
    t.after(() => {
      if (previous) Object.defineProperty(globalThis, key, previous);
      else delete globalThis[key];
    });
  }
  registerViewerHooks();
  return { hooks, warnings, sheet, actor, user, game, location, bodyClasses, sheetClasses };
}

test("links preserve the route prefix and contain only viewer parameters", (t) => {
  setup(t);
  const link = new URL(getViewerLink(actorId));
  assert.equal(
    link.href,
    "https://example.test:3443/table/game?externalActorViewer=true&worldId=test-world&actorId=ABC123",
  );
  assert.equal(requestedActorId(link, worldId), actorId);
  assert.equal(requestedActorId(link, "other-world"), "");
  link.searchParams.delete("worldId");
  assert.equal(requestedActorId(link, worldId), actorId);
  for (const invalid of ["../user", "", "x".repeat(65)]) {
    link.searchParams.set("actorId", invalid);
    assert.equal(requestedActorId(link, worldId), "");
  }
});

test("the GM can choose LAN or Internet invitation addresses without carrying over invitation parameters", (t) => {
  const { game } = setup(t);
  game.data = {
    addresses: {
      local: "http://192.168.1.10:30000/",
      remote: "https://play.example.org/foundry/join?other=skip#fragment",
      remote6: "https://[2001:db8::1]:31415/table/",
    },
  };
  const links = getViewerLinks(actorId);
  const query = new URL(getViewerLink(actorId)).search;
  assert.equal(links.size, 4);
  assert.equal(links.get("INVITATIONS.Local"), `http://192.168.1.10:30000/table/game${query}`);
  assert.equal(links.get("INVITATIONS.Internet"), `https://play.example.org/foundry/game${query}`);
  assert.equal(links.get("INVITATIONS.InternetV6"), `https://[2001:db8::1]:31415/table/game${query}`);
});

test("only distinct HTTP(S) invitation links without credentials are offered", (t) => {
  const { game } = setup(t);
  game.data = {
    addresses: {
      local: "https://example.test:3443/table",
      remote: "file:///test",
      remote6: "https://user:pass@example.org",
    },
  };
  assert.equal(getViewerLinks(actorId).size, 1);
});

test("ordinary game sessions and unrelated windows are untouched", async (t) => {
  const { hooks, location, sheet, warnings, bodyClasses } = setup(t);
  const original = location.href;
  await hooks.get("ready")();
  hooks.get("renderActorSheetV2")(sheet);
  hooks.get("closeActorSheetV2")(sheet);
  assert.equal(location.href, original);
  assert.equal(bodyClasses.size, 0);
  assert.equal(sheet.rendered, false);
  assert.deepEqual(warnings, []);
});

test("the viewer hides only localized display issues and restores them on exit", async (t) => {
  const { hooks, game, location, sheet } = setup(t);
  const marker = `${MODULE_ID}-display-warning`;
  const banner = (type, textContent) => {
    const classes = new Set([type]);
    return {
      querySelector: () => ({ textContent }),
      classList: {
        contains: (value) => classes.has(value),
        toggle: (value, enabled) => (enabled ? classes.add(value) : classes.delete(value)),
        remove: (value) => classes.delete(value),
      },
    };
  };
  const banners = [
    banner("error", "Finestra di 412 pixel"),
    banner("warning", "Accelerazione hardware disattivata"),
    banner("error", "Permesso negato"),
    banner("warning", "Ultimo slot"),
  ];
  const marked = () => banners.map((item) => item.classList.contains(marker));
  const list = { querySelectorAll: () => banners };
  globalThis.document.getElementById = (id) => (id === "notifications" ? list : null);
  const resolutionTooLow = { message: "ERROR.RESOLUTION.Window", params: { curWidth: 412 } };
  const hardwareAccel = { message: "ERROR.NoHardwareAcceleration" };
  game.issues = { usabilityIssues: { resolutionTooLow, hardwareAccel } };
  game.i18n = {
    format: (_key, params) => `Finestra di ${params.curWidth} pixel`,
    localize: () => "Accelerazione hardware disattivata",
  };
  let refresh;
  const disconnect = t.mock.fn();
  const observe = t.mock.fn();
  const previous = globalThis.MutationObserver;
  globalThis.MutationObserver = class {
    constructor(callback) {
      refresh = callback;
      this.observe = observe;
      this.disconnect = disconnect;
    }
  };
  t.after(() => {
    if (previous) globalThis.MutationObserver = previous;
    else delete globalThis.MutationObserver;
  });
  location.href = getViewerLink(actorId);
  await hooks.get("ready")();
  assert.deepEqual(marked(), [true, true, false, false]);
  assert.equal(observe.mock.callCount(), 1);
  resolutionTooLow.params.curWidth = 390;
  banners[0] = banner("error", "Finestra di 390 pixel");
  refresh();
  assert.deepEqual(marked(), [true, true, false, false]);
  await sheet.close();
  assert.equal(disconnect.mock.callCount(), 1);
  assert.deepEqual(marked(), [false, false, false, false]);
});

test("share controls are available only for GMs and world actors", (t) => {
  const { hooks, game, user, sheet } = setup(t);
  const directory = [];
  const header = [];
  const populate = (collection, app) => {
    hooks.get("getActorContextOptions")({ collection }, directory);
    hooks.get("getHeaderControlsActorSheetV2")(app, header);
  };
  populate(game.actors, sheet);
  assert.deepEqual(
    header.map((item) => item.label),
    [translationKey("Viewer.Open")],
  );
  assert.equal(directory.length, 0);
  header.length = 0;
  user.isGM = true;
  populate(new Map(), { document: { id: actorId } });
  assert.equal(header.length + directory.length, 0);
  populate(game.actors, sheet);
  assert.equal(directory[0].label, translationKey("Viewer.Share"));
  assert.equal(header[0].label, translationKey("Viewer.Share"));
});

test("the sheet menu expands the current instance without reloading the game", (t) => {
  const { hooks, location, sheet, sheetClasses } = setup(t);
  const original = location.href;
  const controls = [];
  hooks.get("getHeaderControlsActorSheetV2")(sheet, controls);
  controls[0].onClick();
  assert.ok(sheetClasses.has(`${MODULE_ID}-sheet`));
  assert.equal(requestedActorId(location, worldId), actorId);
  hooks.get("closeActorSheetV2")(sheet);
  assert.equal(location.href, original);
});

test("only the full-screen sheet opts into Swipe's responsive window handling", async (t) => {
  const { hooks, game, location, sheet, sheetClasses } = setup(t);
  const marker = `${MODULE_ID}-mobile-sheet`;
  game.modules = new Map([["swipe-vtt", { active: true }]]);
  location.href = getViewerLink(actorId);
  await hooks.get("ready")();
  assert.ok(sheetClasses.has(marker));
  const other = { element: { classList: { add: t.mock.fn() } } };
  hooks.get("renderActorSheetV2")(other);
  assert.equal(other.element.classList.add.mock.callCount(), 0);
  await sheet.close();
  assert.equal(sheetClasses.has(marker), false);

  game.modules.get("swipe-vtt").active = false;
  location.href = getViewerLink(actorId);
  await hooks.get("ready")();
  assert.equal(sheetClasses.has(marker), false);
  await sheet.close();
});

test("legacy actor sheets support sharing, expanding and closing with their own header API", (t) => {
  const { hooks, location, user, sheet, sheetClasses } = setup(t);
  const original = location.href;
  sheet.element = [sheet.element];
  const buttons = [];
  hooks.get("getActorSheetHeaderButtons")(sheet, buttons);
  assert.deepEqual(
    buttons.map((button) => button.class),
    [`${MODULE_ID}-open`],
  );
  buttons[0].onclick();
  assert.ok(sheetClasses.has(`${MODULE_ID}-sheet`));
  assert.equal(requestedActorId(location, worldId), actorId);
  hooks.get("closeActorSheet")(sheet);
  assert.equal(sheetClasses.size, 0);
  assert.equal(location.href, original);

  user.isGM = true;
  const gmButtons = [];
  hooks.get("getActorSheetHeaderButtons")(sheet, gmButtons);
  assert.equal(gmButtons[0].class, `${MODULE_ID}-share`);
  assert.equal(typeof gmButtons[0].onclick, "function");
});

test("the viewer respects actor and system access checks without falling back to another actor", async (t) => {
  const { hooks, sheet, location, user, warnings } = setup(t, 0);
  location.href = getViewerLink(actorId);
  await hooks.get("ready")();
  assert.equal(sheet.rendered, false);
  user.permission = 1;
  sheet.isVisible = false;
  location.href = getViewerLink(actorId);
  await hooks.get("ready")();
  assert.equal(sheet.rendered, false);
  sheet.isVisible = true;
  location.href = getViewerLink("missing");
  await hooks.get("ready")();
  assert.equal(sheet.rendered, false);
  assert.deepEqual(warnings, Array(3).fill(translationKey("Viewer.Unavailable")));
  assert.equal(location.search, "");
});

for (const sameActor of [true, false]) {
  test(`revocation ${sameActor ? "removes the linked" : "keeps another"} character's Swipe drawer`, async (t) => {
    const { hooks, actor, user, location } = setup(t, 3);
    const drawer = {
      close: t.mock.fn(),
      destroyInstance: t.mock.fn(),
    };
    globalThis.document.querySelector = (selector) => {
      assert.equal(selector, ".mobile-sheet-carousel .carousel-avatar.selected");
      return { dataset: { actorId: sameActor ? actor.id : "other" } };
    };
    globalThis.SwipeVTT = { MobileSheetDrawer: drawer };
    location.href = getViewerLink(actorId);
    await hooks.get("ready")();
    await hooks.get("updateActor")(actor);
    assert.equal(drawer.close.mock.callCount(), 0);
    assert.equal(drawer.destroyInstance.mock.callCount(), 0);
    user.permission = 0;
    await hooks.get("updateActor")(actor);
    assert.equal(drawer.close.mock.callCount(), Number(sameActor));
    assert.equal(drawer.destroyInstance.mock.callCount(), Number(sameActor));
  });
}

test("PF2e revocation ignores windows with D&D 5e Spell Book classes", async (t) => {
  const { hooks, actor, user, game, location, sheet } = setup(t, 3);
  game.system.id = "pf2e";
  const close = t.mock.fn();
  globalThis.foundry.applications.instances.set("other", { actor, element: { matches: () => true }, close });
  location.href = getViewerLink(actorId);
  await hooks.get("ready")();
  user.permission = 0;
  await hooks.get("updateActor")(actor);
  assert.equal(sheet.rendered, false);
  assert.equal(close.mock.callCount(), 0);
});

test("revoking access closes only the viewed character's Spell Book windows", async (t) => {
  const { hooks, actor, user, location } = setup(t, 3);
  const closed = [];
  function addWindow(id, owner, isBook) {
    globalThis.foundry.applications.instances.set(id, {
      actor: owner,
      element: { matches: (selector) => isBook && selector === ".spell-book.player-spell-book" },
      close: () => closed.push(id),
    });
  }
  location.href = getViewerLink(actorId);
  await hooks.get("ready")();
  addWindow("book", actor, true);
  addWindow("unrelated", actor, false);
  addWindow("otherActor", { id: "other" }, true);
  addWindow("secondBook", actor, true);
  await hooks.get("updateActor")(actor);
  assert.deepEqual(closed, []);
  user.permission = 0;
  await hooks.get("updateActor")(actor);
  assert.deepEqual(closed, ["book", "secondBook"]);
});

for (const reason of ["closed", "revoked", "deleted"]) {
  test(`restore the tabletop when a sheet is ${reason}`, async (t) => {
    const { hooks, location, sheet, actor, user, game, bodyClasses, sheetClasses } = setup(t);
    location.href = getViewerLink(actorId) + "&other=keep#chat";
    await hooks.get("ready")();
    assert.ok(sheet.rendered);
    assert.ok(sheetClasses.has(`${MODULE_ID}-sheet`));
    hooks.get("closeActorSheetV2")({});
    user.permission = 3;
    await hooks.get("updateActor")(actor);
    assert.ok(bodyClasses.has(`${MODULE_ID}-active`));
    if (reason === "closed") await sheet.close();
    if (reason === "revoked") {
      user.permission = 0;
      await hooks.get("updateActor")(actor);
    }
    if (reason === "deleted") {
      game.actors.delete(actorId);
      await hooks.get("deleteActor")(actor);
    }
    if (reason !== "closed") assert.deepEqual(sheet.closeOptions, { submit: false });
    assert.equal(sheet.rendered, false);
    assert.equal(bodyClasses.size + sheetClasses.size, 0);
    assert.equal(location.search + location.hash, "?other=keep#chat");
  });
}
