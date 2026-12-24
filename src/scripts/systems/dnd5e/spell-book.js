/**
 * Keep D&D 5e Spell Book windows in sync with the linked actor's access.
 * @module
 */

/**
 * Spell Book opens an independent window that survives its actor sheet.
 * @param {object} actor
 * @returns {Promise<void>}
 */
export async function closeSpellBooks(actor) {
  if (game.system.id !== "dnd5e") return;
  const books = [...foundry.applications.instances.values()].filter(
    (app) => app.element?.matches?.(".spell-book.player-spell-book") && app.actor === actor,
  );
  await Promise.all(books.map((book) => book.close({ animate: false })));
}
