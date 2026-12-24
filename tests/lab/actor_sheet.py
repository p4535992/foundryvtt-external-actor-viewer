"""Foundry lab scenario for the D&D 5e sheet, using two signed-in browser sessions."""

REQUIRES_PLAYER = True
SHEET = ".external-actor-viewer-sheet"


def run(page, context):
    """Exercise the viewer in the disposable D&D lab world with its normal permissions."""
    if context["module"]["id"] != "external-actor-viewer" or context["world"] != "lab-dnd5e":
        raise RuntimeError("Run this scenario with External Actor Viewer in lab-dnd5e.")
    player = context["pages"]["player"]
    original_size = player.viewport_size
    user_id = context["users"]["player"]["id"]
    actor_id = page.evaluate(
        """async user => {
          const actor = await Actor.create({
            name: "Sheet viewer test", type: "character", ownership: {[user]: 2},
            system: {spells: {spell1: {override: 2, value: 2}}}
          });
          return actor.id;
        }""",
        user_id,
    )

    def ownership(level):
        page.evaluate(
            """async ([id, user, level]) => {
              await game.actors.get(id).update({["ownership." + user]: level});
            }""",
            [actor_id, user_id, level],
        )

    try:
        page.evaluate(
            """async id => {
              const actor = game.actors.get(id);
              const [spell] = await actor.createEmbeddedDocuments("Item", [{
                name: "Sheet test spell", type: "spell",
                system: {level: 1, school: "evo", method: "spell", prepared: 1}
              }]);
              await spell.createActivity("utility", {
                name: spell.name, activation: {type: "action", value: 1, override: false},
                consumption: {targets: [], scaling: {allowed: false, max: ""}, spellSlot: true}
              });
              await actor.sheet.render({force: true});
            }""",
            actor_id,
        )
        page.locator(".character.actor [data-action=toggleControls]").last.click()
        share = page.evaluate('game.i18n.localize("external-actor-viewer.Viewer.Share")')
        page.locator(".context-item").filter(has_text=share).click()
        link = page.locator("dialog input[name=link]").input_value()
        page.locator("dialog [data-action=close]").last.click()

        player.set_viewport_size({"width": 412, "height": 864})
        player.goto(link, wait_until="domcontentloaded")
        sheet = player.locator(SHEET)
        sheet.wait_for(timeout=90000)
        assert player.evaluate("id => game.actors.get(id).sheet.isEditable === false", actor_id)
        player.wait_for_function(
            """() => {
              const {resolutionTooLow, hardwareAccel} = game.issues.usabilityIssues;
              if (!resolutionTooLow) return false;
              const hidden = document.querySelectorAll("#notifications .external-actor-viewer-display-warning");
              return hidden.length === (hardwareAccel ? 2 : 1)
                && [...hidden].every(n => getComputedStyle(n).display === "none");
            }"""
        )
        player.evaluate('() => { ui.notifications.warn("Sheet test warning", {permanent: true}); }')
        player.get_by_text("Sheet test warning", exact=True).click()
        ownership(3)
        player.wait_for_function("id => game.actors.get(id).sheet.isEditable", arg=actor_id)
        sheet.locator("a[data-tab=spells]").click()
        sheet.locator("section[data-tab=spells] [data-action=use]").first.click()
        player.locator(".application:not(.actor) button[data-action=use]").last.click()
        for client in (player, page):
            client.wait_for_function(
                "id => game.actors.get(id).system.spells.spell1.value === 1", arg=actor_id
            )
        ownership(0)
        sheet.wait_for(state="detached")
        player.wait_for_function("!location.search.includes('externalActorViewer')")
        assert player.locator("#interface").is_visible()
        player.wait_for_function(
            """() => {
              const issue = game.issues.usabilityIssues.resolutionTooLow;
              const text = game.i18n.format(issue.message, issue.params);
              return [...document.querySelectorAll("#notifications .permanent.error p")]
                .some(p => p.textContent === text && p.getClientRects().length);
            }"""
        )
        return {"observer": True, "ownerCast": True, "remainingSlots": 1, "revoked": True}
    finally:
        player.set_viewport_size(original_size)
        page.evaluate(
            """async id => {
              const messages = game.messages.filter(m => m.speaker.actor === id);
              for (const message of messages) await message.delete();
              await game.actors.get(id)?.delete();
            }""",
            actor_id,
        )
