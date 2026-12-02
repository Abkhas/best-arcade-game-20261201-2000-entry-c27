// VOID AUCTION — main.ts
// The entrypoint. My own lines, written for this game — not the kit
// starter. It hands the entry in: copies game/ and screenshots/ into
// the output directory the grader gave us, then writes dossier.json
// with the kit's buildDossier, byte for byte what the scorer expects.
//
// Rules it follows, learned from earlier entries:
// - the output dir is the grader's (MAKEFUN_OUTPUT_DIR, else /output);
//   never chmod the directory itself — the grader pre-creates it as
//   root, and chmodSync on it throws EPERM when we run as nobody.
// - every FILE we write gets mode 0644, written directly then chmodded.
// - zero stringify calls anywhere in this repo.

import { buildDossier } from "./vendor/makefun-game.ts";
import {
  cpSync,
  existsSync,
  mkdirSync,
  writeFileSync,
  chmodSync,
} from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// The grader may hand us an output directory that already exists
// (pre-created as root). Make it only when it is missing — and never
// touch its mode.
if (!existsSync(OUT_DIR)) {
  mkdirSync(OUT_DIR, { recursive: true });
}

// Hand in the game and its four renders, exactly as they sit in the repo.
cpSync(join(REPO_ROOT, "game"), join(OUT_DIR, "game"), { recursive: true });
cpSync(join(REPO_ROOT, "screenshots"), join(OUT_DIR, "screenshots"), {
  recursive: true,
});

// The dossier: built from what we just handed in, with the bounty caps.
const dossierBytes = buildDossier(OUT_DIR, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});

const dossierPath = join(OUT_DIR, "dossier.json");
writeFileSync(dossierPath, dossierBytes);
chmodSync(dossierPath, 0o644);

console.log("VOID AUCTION handed in: " + dossierPath);
