import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";

const at = fileURLToPath(new URL("../../.github/workflows/", import.meta.url)), files = readdirSync(at).filter((f) => /\.ya?ml$/.test(f)).map((f) => at + f);
// Ruby reads YAML by itself, and both GitHub's machines and Macs have it, so this needs no package.
const ruby = (...args) => spawnSync("ruby", ["-ryaml", "-e", "ARGV.each { |f| begin; YAML.parse_file(f) or raise 'is empty'; rescue StandardError, SyntaxError => e; puts \"#{f}: #{e.message}\"; end }", ...args], { encoding: "utf8" });

test("GitHub can read every workflow", { skip: ruby().error ? "There is no Ruby here" : false }, () => {
  // One that it can't read never runs, and nothing else says so.
  const r = ruby(...files);
  assert.ok(files.length > 3); assert.equal(r.status, 0, r.stderr); assert.equal(r.stdout, "");
});
