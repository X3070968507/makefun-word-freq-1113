import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

let src = "";
for (const name of readdirSync(inDir)) {
  if (name.endsWith(".in")) { src = name; break; }
}
const buf = readFileSync(inDir + "/" + src);
const n = buf.length;

// Open-addressing hash table keyed by the word's bytes in `buf` itself:
// no string is allocated per word occurrence, only for the final top 10.
// Capacity is a power of two sized from the input length (a word plus its
// separator is at least 2 bytes), and the table doubles if it ever fills.
let cap = 1024;
while (cap * 2 < n) cap <<= 1;
let mask = cap - 1;
let starts = new Int32Array(cap).fill(-1);
let lens = new Int32Array(cap);
let counts = new Int32Array(cap);
let occupied: number[] = [];
let distinct = 0;

function grow(): void {
  const oldStarts = starts, oldLens = lens, oldCounts = counts, oldOccupied = occupied;
  cap <<= 1;
  mask = cap - 1;
  starts = new Int32Array(cap).fill(-1);
  lens = new Int32Array(cap);
  counts = new Int32Array(cap);
  occupied = [];
  for (const old of oldOccupied) {
    const start = oldStarts[old], len = oldLens[old];
    let h = -375076303;
    for (let k = 0; k < len; k++) h = Math.imul(h ^ buf[start + k], 16777619);
    h ^= len * 0x9e3779b1;
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    let slot = h & mask;
    while (starts[slot] !== -1) slot = (slot + 1) & mask;
    starts[slot] = start;
    lens[slot] = len;
    counts[slot] = oldCounts[old];
    occupied.push(slot);
  }
}

let i = 0;
while (i < n) {
  let c = buf[i];
  if (c < 97 || c > 122) { i++; continue; }
  const start = i;
  // FNV-1a over the word bytes.
  let h = -375076303; // 2166136261 as signed 32-bit
  do {
    h = Math.imul(h ^ c, 16777619);
    i++;
    c = i < n ? buf[i] : 0;
  } while (c >= 97 && c <= 122);
  const len = i - start;
  // Finalizer mix so similar words scatter across the table.
  h ^= len * 0x9e3779b1;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;

  let slot = h & mask;
  for (;;) {
    const s = starts[slot];
    if (s === -1) {
      if ((distinct + 1) * 10 > cap * 7) {
        grow();
        slot = h & mask;
        while (starts[slot] !== -1) slot = (slot + 1) & mask;
      }
      starts[slot] = start;
      lens[slot] = len;
      counts[slot] = 1;
      distinct++;
      occupied.push(slot);
      break;
    }
    if (lens[slot] === len) {
      let same = true;
      for (let k = 0; k < len; k++) {
        if (buf[s + k] !== buf[start + k]) { same = false; break; }
      }
      if (same) { counts[slot]++; break; }
    }
    slot = (slot + 1) & mask;
  }
}

// Byte-wise lexicographic compare of the words in two slots.
function wordLess(a: number, b: number): boolean {
  const sa = starts[a], sb = starts[b];
  const la = lens[a], lb = lens[b];
  const m = la < lb ? la : lb;
  for (let k = 0; k < m; k++) {
    const d = buf[sa + k] - buf[sb + k];
    if (d !== 0) return d < 0;
  }
  return la < lb;
}

// Keep the best 10 slots, ordered count desc then word asc.
const top: number[] = [];
for (const slot of occupied) {
  const cnt = counts[slot];
  if (top.length === 10) {
    const last = top[9];
    const lc = counts[last];
    if (cnt < lc || (cnt === lc && !wordLess(slot, last))) continue;
  }
  let pos = top.length;
  while (pos > 0) {
    const prev = top[pos - 1];
    const pc = counts[prev];
    if (cnt > pc || (cnt === pc && wordLess(slot, prev))) pos--;
    else break;
  }
  top.splice(pos, 0, slot);
  if (top.length > 10) top.length = 10;
}

let out = "";
for (const slot of top) {
  out += buf.toString("latin1", starts[slot], starts[slot] + lens[slot]) + " " + counts[slot] + "\n";
}
mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + "/" + src.slice(0, -3) + ".out", out);
