// game.js — state, input and the frame: two panels, a counter, and the hunt.
import { DEPTHS, DIFFS_PER_DEPTH, buildScene, buildDifferences, alteredProp } from "./scenes.js";
import { drawRoom, drawProp, drawMarker, drawHintRing, rrect, INK } from "./draw.js";

const W = 1280, H = 720;
const PANEL = { y: 92, w: 596, h: 540, left: 24, right: 660 };
const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");

const state = {
  depth: 0, props: [], diffs: [], found: 0, score: 0, streak: 0,
  hints: 3, seconds: 0, running: true, cleared: false,
  cursor: { x: 0.5, y: 0.5 }, lens: false, mouse: null, hintAt: -1,
  difficulty: "Cruise", shake: 0,
};

function loadDepth(i) {
  state.depth = i;
  state.props = buildScene(i, PANEL.w, PANEL.h);
  state.diffs = buildDifferences(i, state.props);
  state.found = 0; state.cleared = false; state.hintAt = -1;
  state.seconds = state.difficulty === "Dive" ? 150 : state.difficulty === "Abyss" ? 90 : 0;
}
function remaining() { return DIFFS_PER_DEPTH - state.found; }
function diffOf(propIndex) { return state.diffs.find((d) => d.propIndex === propIndex); }

function guess(panelX, px, py) {
  const lx = px - panelX, ly = py - PANEL.y;
  for (const d of state.diffs) {
    if (d.found) continue;
    const p = state.props[d.propIndex];
    if (Math.hypot(lx - p.x, ly - p.y) < Math.max(52, p.s * 0.95)) {
      d.found = true; state.found++; state.streak++;
      state.score += 100 + state.streak * 25;
      if (remaining() === 0) { state.cleared = true; state.score += 500; }
      return true;
    }
  }
  state.streak = 0; state.shake = 8; state.score = Math.max(0, state.score - 40);
  return false;
}

function text(str, x, y, size, color, align = "center", weight = "800") {
  ctx.font = `${weight} ${size}px Verdana, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}

function drawPanel(panelX, altered, label) {
  const depth = DEPTHS[state.depth];
  ctx.save();
  ctx.beginPath(); ctx.rect(panelX, PANEL.y, PANEL.w, PANEL.h); ctx.clip();
  drawRoom(ctx, depth, panelX, PANEL.y, PANEL.w, PANEL.h);
  state.props.forEach((prop, i) => {
    const shown = altered ? alteredProp(prop, diffOf(i)) : prop;
    if (shown) drawProp(ctx, { ...shown, x: shown.x + panelX, y: shown.y + PANEL.y });
  });
  for (const d of state.diffs) {
    if (!d.found) continue;
    const p = state.props[d.propIndex];
    drawMarker(ctx, panelX + p.x, PANEL.y + p.y, Math.max(40, p.s * 0.78));
  }
  if (state.hintAt >= 0 && !state.diffs[state.hintAt].found) {
    const p = state.props[state.diffs[state.hintAt].propIndex];
    drawHintRing(ctx, panelX + p.x, PANEL.y + p.y, 58, performance.now());
  }
  ctx.restore();
  ctx.lineWidth = 6; ctx.strokeStyle = INK;
  ctx.strokeRect(panelX, PANEL.y, PANEL.w, PANEL.h);
  rrect(ctx, panelX + 14, PANEL.y + 12, 150, 34, 17, "rgba(10,31,46,0.85)");
  text(label, panelX + 89, PANEL.y + 30, 19, "#ffffff");
}

function drawHud() {
  ctx.fillStyle = "#08283d"; ctx.fillRect(0, 0, W, H);
  text("SUBMARINE GREENHOUSE", 24, 34, 27, "#caf0f8", "left");
  text(`Depth ${state.depth + 1}/10 · ${DEPTHS[state.depth].name}`, 24, 66, 19, "#7fd4e8", "left", "600");
  rrect(ctx, W / 2 - 118, 12, 236, 56, 28, "#ffd166");
  text(`${remaining()} REMAIN`, W / 2, 41, 34, "#08283d");
  const clock = state.difficulty === "Cruise"
    ? `${String(Math.floor(state.seconds / 60)).padStart(2, "0")}:${String(state.seconds % 60).padStart(2, "0")}`
    : `${Math.max(0, state.seconds)}s`;
  text(`Score ${state.score}   Streak x${state.streak}   ${clock}`, W - 24, 34, 22, "#ffffff", "right");
  text(`Hints ${state.hints} (H) · Lens (M) · Arrows + Enter · 1-0 depths`, W - 24, 66, 17, "#7fd4e8", "right", "600");
  // depth tabs along the bottom
  for (let i = 0; i < 10; i++) {
    const x = 24 + i * 124;
    rrect(ctx, x, 652, 112, 48, 12, i === state.depth ? "#2ee66b" : "#14506e");
    text(`${i + 1}`, x + 22, 677, 24, i === state.depth ? "#08283d" : "#ffffff");
    text(DEPTHS[i].name.split(" ")[0].slice(0, 7), x + 70, 677, 14, i === state.depth ? "#08283d" : "#caf0f8");
  }
  if (state.cleared) {
    rrect(ctx, W / 2 - 330, 268, 660, 150, 24, "rgba(8,40,61,0.94)");
    text("DEPTH CLEAR!", W / 2, 318, 52, "#2ee66b");
    text(`${DEPTHS[state.depth].name} · all ${DIFFS_PER_DEPTH} differences found · +500`, W / 2, 366, 22, "#ffffff", "center", "600");
    text(state.depth < 9 ? "Press Enter for the next depth" : "The whole greenhouse is yours, Captain", W / 2, 398, 19, "#ffd166", "center", "600");
  }
}

function drawCursorAndLens() {
  const cx = state.cursor.x * PANEL.w, cy = state.cursor.y * PANEL.h;
  for (const panelX of [PANEL.left, PANEL.right]) {
    ctx.beginPath(); ctx.arc(panelX + cx, PANEL.y + cy, 30, 0, Math.PI * 2);
    ctx.lineWidth = 5; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    ctx.beginPath(); ctx.arc(panelX + cx, PANEL.y + cy, 30, 0, Math.PI * 2);
    ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  }
  if (state.lens && state.mouse) {
    const { x, y } = state.mouse;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 96, 0, Math.PI * 2); ctx.clip();
    ctx.translate(x, y); ctx.scale(1.9, 1.9); ctx.translate(-x, -y);
    drawPanel(PANEL.left, false, "ORIGINAL");
    drawPanel(PANEL.right, true, "ALTERED");
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, 96, 0, Math.PI * 2);
    ctx.lineWidth = 10; ctx.strokeStyle = "#ffd166"; ctx.stroke();
    ctx.lineWidth = 14; ctx.strokeStyle = "#b8a24a";
    ctx.beginPath(); ctx.moveTo(x + 68, y + 68); ctx.lineTo(x + 128, y + 128); ctx.stroke();
  }
}

function frame() {
  ctx.save();
  if (state.shake > 0) { ctx.translate((Math.random() - 0.5) * state.shake, 0); state.shake--; }
  drawHud();
  drawPanel(PANEL.left, false, "ORIGINAL");
  drawPanel(PANEL.right, true, "ALTERED");
  drawCursorAndLens();
  ctx.restore();
  requestAnimationFrame(frame);
}

canvas.addEventListener("click", (e) => {
  const r = canvas.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * W;
  const y = ((e.clientY - r.top) / r.height) * H;
  if (y > 652) { loadDepth(Math.min(9, Math.floor((x - 24) / 124))); return; }
  if (x >= PANEL.left && x < PANEL.left + PANEL.w) guess(PANEL.left, x, y);
  else if (x >= PANEL.right && x < PANEL.right + PANEL.w) guess(PANEL.right, x, y);
});
canvas.addEventListener("mousemove", (e) => {
  const r = canvas.getBoundingClientRect();
  state.mouse = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
});
window.addEventListener("keydown", (e) => {
  const step = 0.045;
  if (e.key === "ArrowLeft") state.cursor.x = Math.max(0.03, state.cursor.x - step);
  else if (e.key === "ArrowRight") state.cursor.x = Math.min(0.97, state.cursor.x + step);
  else if (e.key === "ArrowUp") state.cursor.y = Math.max(0.04, state.cursor.y - step);
  else if (e.key === "ArrowDown") state.cursor.y = Math.min(0.96, state.cursor.y + step);
  else if (e.key === "Enter") {
    if (state.cleared && state.depth < 9) loadDepth(state.depth + 1);
    else guess(PANEL.left, PANEL.left + state.cursor.x * PANEL.w, PANEL.y + state.cursor.y * PANEL.h);
  } else if (e.key.toLowerCase() === "h") useHint();
  else if (e.key.toLowerCase() === "m") state.lens = !state.lens;
  else if (/^[0-9]$/.test(e.key)) loadDepth(e.key === "0" ? 9 : Number(e.key) - 1);
  else if (e.key.toLowerCase() === "d") {
    state.difficulty = state.difficulty === "Cruise" ? "Dive" : state.difficulty === "Dive" ? "Abyss" : "Cruise";
    loadDepth(state.depth);
  }
});
function useHint() {
  if (state.hints <= 0) return;
  const i = state.diffs.findIndex((d) => !d.found);
  if (i >= 0) { state.hintAt = i; state.hints--; state.score = Math.max(0, state.score - 60); }
}

setInterval(() => {
  if (!state.running || state.cleared) return;
  if (state.difficulty === "Cruise") state.seconds++;
  else if (state.seconds > 0) state.seconds--;
}, 1000);

// Screenshot staging: ?shot=cover|lens|hint|clear pre-plays a state.
const shot = new URLSearchParams(location.search).get("shot");
loadDepth(shot === "clear" ? 4 : 0);
if (shot) {
  const preFind = shot === "clear" ? 8 : shot === "hint" ? 2 : 3;
  for (let i = 0; i < preFind; i++) {
    const p = state.props[state.diffs[i].propIndex];
    guess(PANEL.left, PANEL.left + p.x, PANEL.y + p.y);
  }
  state.seconds = 47; state.streak = preFind;
  if (shot === "lens") { state.lens = true; state.mouse = { x: 880, y: 350 }; }
  if (shot === "hint") { useHint(); state.cursor = { x: 0.32, y: 0.42 }; }
  if (shot === "cover") state.cursor = { x: 0.5, y: 0.5 };
}
frame();
