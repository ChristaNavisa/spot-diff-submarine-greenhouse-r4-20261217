// scenes.js — the ten depths of the submarine greenhouse and their differences.
// Pure data + deterministic generation: same seed, same scene, every run.

export const DEPTHS = [
  { name: "Seed Vault",        sky: "#0b3d5c", wall: "#14506e", floor: "#0a2e44", accent: "#ffd166" },
  { name: "Kelp Gallery",      sky: "#073b3a", wall: "#0d5a52", floor: "#062b2a", accent: "#7bf1a8" },
  { name: "Coral Nursery",     sky: "#3d2c5c", wall: "#57407e", floor: "#2c1f45", accent: "#ff8fab" },
  { name: "Engine Garden",     sky: "#4a2c14", wall: "#6e4520", floor: "#35200e", accent: "#ffb703" },
  { name: "Observatory Dome",  sky: "#101d42", wall: "#1d2f66", floor: "#0b1430", accent: "#a8dadc" },
  { name: "Tide Kitchen",      sky: "#5c2e2e", wall: "#7e4040", floor: "#452020", accent: "#ffe5b4" },
  { name: "Chart Room",        sky: "#274156", wall: "#38597a", floor: "#1a2f40", accent: "#f4f1de" },
  { name: "Bubble Conservatory", sky: "#0e4d64", wall: "#17708f", floor: "#0a3647", accent: "#caf0f8" },
  { name: "Lantern Reef",      sky: "#14213d", wall: "#22335c", floor: "#0d1628", accent: "#fca311" },
  { name: "Captain's Greenhouse", sky: "#1b4332", wall: "#2d6a4f", floor: "#122e22", accent: "#d8f3dc" },
];

const PROP_KINDS = ["porthole","plant","fish","gauge","tank","coral","lamp","crate","pipe","star","bubble","sprout","anchor","shell"];
const PALETTE = ["#ff6b6b","#ffd166","#7bf1a8","#4cc9f0","#ff8fab","#f4f1de","#ffb703","#90e0a8","#e07a5f","#81b29a"];
export const DIFFS_PER_DEPTH = 8;

function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Fourteen big props on a loose 5x3 grid inside a panel of W x H.
export function buildScene(depthIndex, W, H) {
  const rand = rng(7919 * (depthIndex + 1) + 104729);
  const kinds = [...PROP_KINDS];
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  const props = [];
  const cols = 5, rows = 3;
  let n = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (n >= 14) break;
      if (r === 1 && c === 2) continue; // breathing room in the middle
      props.push({
        kind: kinds[n % kinds.length],
        x: Math.min(W - 72, Math.max(72, ((c + 0.5) / cols) * W + (rand() - 0.5) * 26)),
        y: ((r + 0.55) / rows) * H + (rand() - 0.5) * 20,
        s: 58 + rand() * 30,
        color: PALETTE[Math.floor(rand() * PALETTE.length)],
        flip: rand() > 0.5 ? 1 : -1,
        seed: Math.floor(rand() * 100000),
      });
      n++;
    }
  }
  return props;
}

// Eight fair differences; deeper depths use subtler mutations.
export function buildDifferences(depthIndex, props) {
  const rand = rng(31337 * (depthIndex + 1) + 17);
  const order = props.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const bold = ["recolor", "vanish", "grow", "flip", "recolor", "shrink", "vanish", "grow"];
  const subtle = ["shift", "recolor-near", "shrink", "flip", "shift", "grow", "recolor-near", "vanish"];
  const kinds = depthIndex < 5 ? bold : subtle;
  const symmetric = new Set(["gauge", "star", "tank", "lamp", "crate", "pipe", "bubble", "shell", "anchor", "coral", "sprout", "plant"]);
  return order.slice(0, DIFFS_PER_DEPTH).map((propIndex, i) => ({
    propIndex,
    kind: kinds[i] === "flip" && symmetric.has(props[propIndex].kind) ? "recolor" : kinds[i],
    found: false,
  }));
}

// The altered copy of a prop, or null when it vanished.
export function alteredProp(prop, diff) {
  if (!diff) return prop;
  const p = { ...prop };
  switch (diff.kind) {
    case "vanish": return null;
    case "recolor": p.color = PALETTE[(PALETTE.indexOf(prop.color) + 5) % PALETTE.length]; break;
    case "recolor-near": p.color = PALETTE[(PALETTE.indexOf(prop.color) + 1) % PALETTE.length]; break;
    case "grow": p.s = prop.s * 1.45; break;
    case "shrink": p.s = prop.s * 0.58; break;
    case "flip": p.flip = -prop.flip; break;
    case "shift": p.x = prop.x + 34; p.y = prop.y - 16; break;
  }
  return p;
}
