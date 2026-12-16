// main.ts — hand the game in: copy game/ and screenshots/ to the output
// directory and write dossier.json with the kit's buildDossier.
import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { buildDossier } from "./vendor/makefun-game.ts";

const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(out, { recursive: true });
cpSync("game", join(out, "game"), { recursive: true });
cpSync("screenshots", join(out, "screenshots"), { recursive: true });
writeFileSync(join(out, "dossier.json"), buildDossier(join(out, "game"), join(out, "screenshots")));
console.log("dossier written to", out);
