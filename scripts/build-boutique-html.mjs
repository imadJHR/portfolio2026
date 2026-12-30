#!/usr/bin/env node
// Genere app/boutique/boutique-html.js a partir de app/boutique/boutique.source.html.
// Le HTML est servi tel quel par app/boutique/route.js (force-static).
//
// Usage : npm run build:boutique
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "app", "boutique", "boutique.source.html");
const out = path.join(root, "app", "boutique", "boutique-html.js");

const html = fs.readFileSync(src, "utf8").replace(/\r\n/g, "\n");
const js = [
  "// Genere depuis app/boutique/boutique.source.html par scripts/build-boutique-html.mjs.",
  "// Ne pas modifier a la main : editer la source puis lancer « npm run build:boutique ».",
  "const html = " + JSON.stringify(html),
  "",
  "export default html",
  "",
].join("\n");

fs.writeFileSync(out, js, "utf8");
console.log("boutique-html.js : " + html.length + " caracteres");
