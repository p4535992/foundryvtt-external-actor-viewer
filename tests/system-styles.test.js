/** Verify the scope of every system-specific rule after Sass expands nested selectors. */
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import test from "node:test";
import { compileString } from "sass";
import { MODULE_ID } from "../src/scripts/constants.js";

const systems = new URL("../src/styles/systems/", import.meta.url);
const entry = await readFile(new URL("../src/module.js", import.meta.url), "utf8");

for (const system of await readdir(systems)) {
  test(`only the active ${system} viewer receives its system styles`, async () => {
    const folder = new URL(`${system}/`, systems);
    const files = (await readdir(folder)).filter((name) => name.endsWith(".scss"));
    assert.ok(files.length);
    for (const name of files) {
      assert.ok(entry.includes(`"./styles/systems/${system}/${name}"`), `Missing style import for ${name}`);
      const source = await readFile(new URL(name, folder), "utf8");
      const { css } = compileString(`$module-id: "${MODULE_ID}";\n${source}`);
      const selectors = css
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => !line.startsWith("@") && (line.endsWith("{") || line.endsWith(",")));
      assert.ok(selectors.length);
      for (const selector of selectors) {
        assert.ok(selector.startsWith(`body.system-${system}.${MODULE_ID}-active `), selector);
      }
    }
  });
}
