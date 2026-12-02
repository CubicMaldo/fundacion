import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const t0 = performance.now();
const includeBuild = process.argv.includes("--build");
const RE_ERR =
  /(error\b|fail(?:ed|ure)?\b|exception|traceback|ts\d{4}|syntaxerror|typeerror|expected\b|✕|×|✖)/i;

function fail(step, output) {
  const ms = Math.round(performance.now() - t0);
  const lines = output
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim());
  const picked = lines.filter((l) => RE_ERR.test(l));
  const shown = (picked.length ? picked : lines.slice(-8)).slice(0, 8);
  console.error(`FAIL (${step}, ${ms}ms):`);
  for (const line of shown) console.error(`  ${line.slice(0, 220)}`);
  process.exit(1);
}

function run(step, bin, args) {
  const res = spawnSync(bin, args, { encoding: "utf8", shell: false });
  if (res.error) fail(step, res.error.message);
  if (res.status !== 0) fail(step, `${res.stdout ?? ""}\n${res.stderr ?? ""}`);
}

function globToRegex(glob) {
  const esc = glob
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*\//g, "(?:.*/)?")
    .replace(/\*\*/g, ".*")
    .replace(/\*/g, "[^/]*");
  return new RegExp(`^${esc}$`);
}

function checkFloorplanCoverage() {
  const archPath = path.join("floorplan", "architecture.json");
  if (!fs.existsSync(archPath)) return;
  const arch = JSON.parse(fs.readFileSync(archPath, "utf8"));
  const globs = arch.nodes.flatMap((n) => n.paths ?? []).map(globToRegex);
  const unmapped = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(ts|tsx)$/.test(entry.name) && entry.name !== "routeTree.gen.ts") {
        const rel = full.replace(/\\/g, "/");
        if (!globs.some((re) => re.test(rel))) unmapped.push(rel);
      }
    }
  };
  walk("src");
  if (unmapped.length > 0) {
    fail(
      "floorplan",
      unmapped.map((f) => `Unmapped file in floorplan/architecture.json: ${f}`).join("\n"),
    );
  }
}

run("tsc", process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit"]);
run("lint", process.execPath, ["node_modules/eslint/bin/eslint.js", "."]);
run("test", process.execPath, ["node_modules/vitest/vitest.mjs", "run"]);

const slopGuard = path.join(
  os.homedir(),
  ".gemini",
  "config",
  "plugins",
  "slop-guard",
  "scripts",
  "slop_guard.py",
);
if (fs.existsSync(slopGuard)) {
  run("slop-guard", "python", [slopGuard, "src"]);
}

checkFloorplanCoverage();

if (includeBuild) {
  run("build", process.execPath, ["node_modules/vite/bin/vite.js", "build"]);
  run("postbuild", process.execPath, ["scripts/postbuild.mjs"]);
}

console.log(`OK (${Math.round(performance.now() - t0)}ms)`);
