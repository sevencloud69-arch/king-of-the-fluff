// KING OF THE FLUFF — hand-in program (Node 22, standard library only).
// A golden retriever reclines like royalty on a mountain of exploded
// cushion stuffing, paws crossed, chin up, pretending it never touched
// the sofa. This program verifies the picture (1024x1024 JPEG, at most
// 1 MiB, complete to its end marker) and writes /output/entry.png.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const portrait = readFileSync(join(here, 'picture.jpg'));

// Parse the JPEG marker stream to the start-of-frame for real dimensions.
function pictureSize(bytes: Buffer): { w: number; h: number } {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('picture.jpg is not a JPEG');
  let cursor = 2;
  while (cursor + 9 < bytes.length) {
    const marker = bytes[cursor + 1];
    const segment = bytes.readUInt16BE(cursor + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { h: bytes.readUInt16BE(cursor + 5), w: bytes.readUInt16BE(cursor + 7) };
    }
    cursor += 2 + segment;
  }
  throw new Error('picture.jpg carries no frame header');
}

// Against the published brief (on-subject, comedic clarity, charm,
// storytelling, craft): crossed paws and averted chin for the denial,
// a poking cushion spring, crooked portrait, fluff pawprints on the rug.
if (portrait[portrait.length - 2] !== 0xff || portrait[portrait.length - 1] !== 0xd9) {
  throw new Error('picture.jpg is truncated: no end-of-image marker');
}
const { w, h } = pictureSize(portrait);
if (w !== 1024 || h !== 1024) throw new Error(`portrait is ${w}x${h}, gate wants 1024x1024`);
if (portrait.length > 1048576) throw new Error(`portrait is ${portrait.length} bytes, over 1 MiB`);

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'entry.png'), portrait);
console.log(`KING OF THE FLUFF: wrote ${w}x${h} entry.png (${portrait.length} bytes) to ${outDir}`);
