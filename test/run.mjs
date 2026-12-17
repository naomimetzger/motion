// Films a small local page and a picture of it, and checks the videos come out. Runs on Mac, Windows and Linux.
import { spawnSync } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { pathToFileURL } from "node:url";
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "animate-screenshot-test-")), page = pathToFileURL(path.resolve("test/page.html")).href, small = ["--size", "640x360", "--fps", "24"];
const run = (name, args, want) => { const t = Date.now(), r = spawnSync(process.execPath, ["skills/animate-screenshot/scripts/make.mjs", ...args], { encoding: "utf8", timeout: 25 * 60e3 }), f = path.join(dir, want), ok = r.status === 0 && fs.existsSync(f) && fs.statSync(f).size > 20000; console.log(`${ok ? "ok  " : "FAIL"} ${name}  ${((Date.now() - t) / 1000).toFixed(0)} s`); if (!ok) { console.log(r.stdout, r.stderr); process.exitCode = 1; } };
run("look at a page", [page, "--look", "--out", path.join(dir, "a.mp4")], "a-look-1.jpg");
run("click, blur a card, type, scroll, highlight", [page, "--click", "Save my order", "--blur", "best loaf [all]", "--type", "Search bread|rye", "--highlight", "Open from seven", ...small, "--out", path.join(dir, "b.mp4")], "b.mp4");
run("a screenshot", [path.join(dir, "a-look-1.jpg"), "--lift", "560,100,1100,200", ...small, "--out", path.join(dir, "c.mp4")], "c.mp4");
