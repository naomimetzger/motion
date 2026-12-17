// Rebuilds skills/animate-screenshot from src/. Only needed after changing src/:  npm install && npm run build
import { build } from "esbuild"; import fs from "node:fs";
const S = "skills/animate-screenshot/"; await build({ entryPoints: ["src/glide.js"], bundle: true, minify: true, format: "iife", legalComments: "inline", outfile: S + "assets/scene.js" });
fs.copyFileSync("src/page.html", S + "assets/scene.html"); fs.cpSync("src/fonts", S + "assets", { recursive: true }); fs.copyFileSync("src/three.LICENSE.txt", S + "assets/three.LICENSE.txt"); for (const f of ["tour.mjs", "listen.py"]) fs.copyFileSync("src/" + f, S + "scripts/" + f);
fs.writeFileSync(S + "scripts/make.mjs", fs.readFileSync("src/make.mjs", "utf8").replace("/*SPEC*/", () => fs.readFileSync("src/spec.mjs", "utf8").trim())); console.log("built");
