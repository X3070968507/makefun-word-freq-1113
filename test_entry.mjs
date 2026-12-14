// Local checks: run main.ts against temp input/output dirs.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
function run(text) {
  const dir = mkdtempSync(join(tmpdir(), "wf-"));
  writeFileSync(join(dir, "t.in"), text);
  execFileSync("node", [join(here, "main.ts")], {
    env: { ...process.env, MAKEFUN_INPUT_DIR: dir, MAKEFUN_OUTPUT_DIR: dir },
  });
  return readFileSync(join(dir, "t.out"), "utf8");
}

const cases = [
  ["beta alpha beta gamma alpha beta\ndelta alpha\n", "alpha 3\nbeta 3\ndelta 1\ngamma 1\n"],
  ["", ""],
  ["  \n\t\r\n", ""],
  ["solo", "solo 1\n"],
  ["constructor constructor a a", "a 2\nconstructor 2\n"],
  ["b a b a c", "a 2\nb 2\nc 1\n"],
];
for (const [input, expected] of cases) {
  const got = run(input);
  if (got !== expected) throw new Error(`input ${JSON.stringify(input)}: got ${JSON.stringify(got)} want ${JSON.stringify(expected)}`);
}
console.log("all", cases.length, "cases OK");
