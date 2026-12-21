// One-time setup: npm install, GSAP from npm (own licence, not redistributed), engine check.
import { execSync } from "node:child_process";
import { existsSync, copyFileSync } from "node:fs";
const run = (c) => execSync(c, { stdio: "inherit" });
if (!existsSync("node_modules")) run("npm install --no-audit --no-fund");
if (!existsSync("vendor/gsap.min.js")) {
  run("npm install --no-save --no-audit --no-fund gsap@3.12.5");
  copyFileSync("node_modules/gsap/dist/gsap.min.js", "vendor/gsap.min.js");
}
run("node cinema/doctor.mjs");
