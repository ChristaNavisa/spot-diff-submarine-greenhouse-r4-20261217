// draw.js — every picture in the submarine greenhouse, drawn with canvas shapes.
// Big props, thick outlines: readable when the cover shrinks to 768px.

const INK = "#0a1f2e";

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
}
function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
}
function rrect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y); ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r); ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h); ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r); ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
}
function line(ctx, x1, y1, x2, y2, color, w = 6) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = w; ctx.strokeStyle = color; ctx.lineCap = "round"; ctx.stroke();
}
function poly(ctx, pts, fill) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
}

const PAINTERS = {
  porthole(ctx, p) {
    circle(ctx, p.x, p.y, p.s * 0.62, "#b8a24a");
    circle(ctx, p.x, p.y, p.s * 0.46, "#7fd4e8");
    ellipse(ctx, p.x + p.flip * p.s * 0.14, p.y + p.s * 0.1, p.s * 0.2, p.s * 0.11, p.color);
    circle(ctx, p.x - p.flip * p.s * 0.2, p.y - p.s * 0.22, p.s * 0.09, "#ffffff");
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, p.x + Math.cos(a) * p.s * 0.55, p.y + Math.sin(a) * p.s * 0.55, 4, "#6e5c1e");
    }
  },
  plant(ctx, p) {
    poly(ctx, [[p.x - p.s * 0.34, p.y + p.s * 0.16], [p.x + p.s * 0.34, p.y + p.s * 0.16],
               [p.x + p.s * 0.24, p.y + p.s * 0.62], [p.x - p.s * 0.24, p.y + p.s * 0.62]], "#c96f4a");
    line(ctx, p.x, p.y + p.s * 0.18, p.x, p.y - p.s * 0.3, "#2d6a4f", 7);
    ellipse(ctx, p.x - p.s * 0.3, p.y - p.s * 0.34, p.s * 0.3, p.s * 0.15, p.color, -0.6);
    ellipse(ctx, p.x + p.s * 0.3, p.y - p.s * 0.42, p.s * 0.3, p.s * 0.15, p.color, 0.6);
    ellipse(ctx, p.x, p.y - p.s * 0.62, p.s * 0.17, p.s * 0.3, p.color, 0);
  },
  fish(ctx, p) {
    ellipse(ctx, p.x, p.y, p.s * 0.55, p.s * 0.32, p.color);
    poly(ctx, [[p.x - p.flip * p.s * 0.48, p.y], [p.x - p.flip * p.s * 0.85, p.y - p.s * 0.34],
               [p.x - p.flip * p.s * 0.85, p.y + p.s * 0.34]], p.color);
    circle(ctx, p.x + p.flip * p.s * 0.32, p.y - p.s * 0.08, p.s * 0.09, "#ffffff");
    circle(ctx, p.x + p.flip * p.s * 0.32, p.y - p.s * 0.08, p.s * 0.045, INK);
    line(ctx, p.x + p.flip * p.s * 0.05, p.y - p.s * 0.28, p.x + p.flip * p.s * 0.05, p.y + p.s * 0.28, INK, 5);
  },
  gauge(ctx, p) {
    circle(ctx, p.x, p.y, p.s * 0.52, "#f4f1de");
    for (let i = 0; i <= 4; i++) {
      const a = Math.PI * 0.75 + (i / 4) * Math.PI * 1.5;
      line(ctx, p.x + Math.cos(a) * p.s * 0.38, p.y + Math.sin(a) * p.s * 0.38,
           p.x + Math.cos(a) * p.s * 0.46, p.y + Math.sin(a) * p.s * 0.46, INK, 4);
    }
    const na = Math.PI * (0.75 + ((p.seed % 100) / 100) * 1.5);
    line(ctx, p.x, p.y, p.x + Math.cos(na) * p.s * 0.4, p.y + Math.sin(na) * p.s * 0.4, p.color, 7);
    circle(ctx, p.x, p.y, p.s * 0.1, INK);
  },
  tank(ctx, p) {
    rrect(ctx, p.x - p.s * 0.36, p.y - p.s * 0.58, p.s * 0.72, p.s * 1.16, 18, "#a8dadc");
    rrect(ctx, p.x - p.s * 0.36, p.y + p.s * 0.05, p.s * 0.72, p.s * 0.53, 14, p.color);
    circle(ctx, p.x - p.s * 0.14, p.y - p.s * 0.3, p.s * 0.09, "#ffffff");
    circle(ctx, p.x + p.s * 0.16, p.y - p.s * 0.12, p.s * 0.07, "#ffffff");
    rrect(ctx, p.x - p.s * 0.16, p.y - p.s * 0.76, p.s * 0.32, p.s * 0.2, 6, "#b8a24a");
  },
  coral(ctx, p) {
    line(ctx, p.x, p.y + p.s * 0.55, p.x, p.y - p.s * 0.1, p.color, 13);
    line(ctx, p.x, p.y + p.s * 0.15, p.x - p.s * 0.42, p.y - p.s * 0.35, p.color, 11);
    line(ctx, p.x, p.y, p.x + p.s * 0.42, p.y - p.s * 0.45, p.color, 11);
    line(ctx, p.x - p.s * 0.42, p.y - p.s * 0.35, p.x - p.s * 0.55, p.y - p.s * 0.62, p.color, 9);
    line(ctx, p.x + p.s * 0.42, p.y - p.s * 0.45, p.x + p.s * 0.6, p.y - p.s * 0.66, p.color, 9);
    circle(ctx, p.x, p.y - p.s * 0.16, p.s * 0.13, p.color);
  },
  lamp(ctx, p) {
    line(ctx, p.x, p.y - p.s * 0.72, p.x, p.y - p.s * 0.34, INK, 5);
    poly(ctx, [[p.x - p.s * 0.42, p.y - p.s * 0.05], [p.x + p.s * 0.42, p.y - p.s * 0.05],
               [p.x + p.s * 0.2, p.y - p.s * 0.38], [p.x - p.s * 0.2, p.y - p.s * 0.38]], "#35586e");
    circle(ctx, p.x, p.y + p.s * 0.22, p.s * 0.3, p.color);
    circle(ctx, p.x - p.s * 0.1, p.y + p.s * 0.12, p.s * 0.1, "#ffffff");
  },
  crate(ctx, p) {
    rrect(ctx, p.x - p.s * 0.5, p.y - p.s * 0.42, p.s, p.s * 0.84, 8, "#a97c50");
    line(ctx, p.x - p.s * 0.5, p.y - p.s * 0.42, p.x + p.s * 0.5, p.y + p.s * 0.42, "#7c5836", 6);
    line(ctx, p.x + p.s * 0.5, p.y - p.s * 0.42, p.x - p.s * 0.5, p.y + p.s * 0.42, "#7c5836", 6);
    circle(ctx, p.x, p.y, p.s * 0.2, p.color);
  },
  pipe(ctx, p) {
    rrect(ctx, p.x - p.s * 0.58, p.y - p.s * 0.2, p.s * 1.16, p.s * 0.4, 16, "#8d99ae");
    rrect(ctx, p.x - p.s * 0.58, p.y - p.s * 0.3, p.s * 0.22, p.s * 0.6, 8, p.color);
    rrect(ctx, p.x + p.s * 0.36, p.y - p.s * 0.3, p.s * 0.22, p.s * 0.6, 8, p.color);
    circle(ctx, p.x, p.y - p.s * 0.42, p.s * 0.2, "#e63946");
    line(ctx, p.x - p.s * 0.2, p.y - p.s * 0.42, p.x + p.s * 0.2, p.y - p.s * 0.42, INK, 6);
  },
  star(ctx, p) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? p.s * 0.58 : p.s * 0.27;
      pts.push([p.x + Math.cos(a) * r, p.y + Math.sin(a) * r]);
    }
    poly(ctx, pts, p.color);
    circle(ctx, p.x - p.s * 0.13, p.y - p.s * 0.05, 4, INK);
    circle(ctx, p.x + p.s * 0.13, p.y - p.s * 0.05, 4, INK);
  },
  bubble(ctx, p) {
    circle(ctx, p.x, p.y, p.s * 0.44, "#caf0f8");
    circle(ctx, p.x - p.s * 0.15, p.y - p.s * 0.16, p.s * 0.13, "#ffffff");
    ellipse(ctx, p.x + p.s * 0.05, p.y + p.s * 0.14, p.s * 0.2, p.s * 0.12, p.color);
  },
  sprout(ctx, p) {
    ellipse(ctx, p.x, p.y + p.s * 0.42, p.s * 0.44, p.s * 0.2, "#6e4520");
    line(ctx, p.x, p.y + p.s * 0.4, p.x, p.y - p.s * 0.18, "#2d6a4f", 7);
    ellipse(ctx, p.x - p.s * 0.28, p.y - p.s * 0.3, p.s * 0.3, p.s * 0.15, p.color, -0.55);
    ellipse(ctx, p.x + p.s * 0.28, p.y - p.s * 0.38, p.s * 0.3, p.s * 0.15, p.color, 0.55);
  },
  anchor(ctx, p) {
    ctx.beginPath(); ctx.arc(p.x, p.y - p.s * 0.48, p.s * 0.16, 0, Math.PI * 2);
    ctx.lineWidth = 8; ctx.strokeStyle = p.color; ctx.stroke();
    line(ctx, p.x, p.y - p.s * 0.34, p.x, p.y + p.s * 0.48, p.color, 10);
    line(ctx, p.x - p.s * 0.34, p.y - p.s * 0.14, p.x + p.s * 0.34, p.y - p.s * 0.14, p.color, 9);
    ctx.beginPath(); ctx.arc(p.x, p.y + p.s * 0.08, p.s * 0.44, Math.PI * 0.15, Math.PI * 0.85);
    ctx.lineWidth = 10; ctx.strokeStyle = p.color; ctx.stroke();
    poly(ctx, [[p.x - p.s * 0.52, p.y + p.s * 0.3], [p.x - p.s * 0.3, p.y + p.s * 0.18],
               [p.x - p.s * 0.34, p.y + p.s * 0.5]], p.color);
    poly(ctx, [[p.x + p.s * 0.52, p.y + p.s * 0.3], [p.x + p.s * 0.3, p.y + p.s * 0.18],
               [p.x + p.s * 0.34, p.y + p.s * 0.5]], p.color);
  },
  shell(ctx, p) {
    ctx.beginPath();
    ctx.arc(p.x, p.y + p.s * 0.3, p.s * 0.52, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = p.color; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      line(ctx, p.x, p.y + p.s * 0.3, p.x + i * p.s * 0.22, p.y - p.s * 0.16, INK, 4);
    }
    rrect(ctx, p.x - p.s * 0.52, p.y + p.s * 0.26, p.s * 1.04, p.s * 0.16, 7, "#f4f1de");
  },
};

export function drawProp(ctx, prop) {
  if (prop) PAINTERS[prop.kind](ctx, prop);
}

export function drawRoom(ctx, depth, x, y, w, h) {
  ctx.fillStyle = depth.wall; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = depth.sky; ctx.fillRect(x, y, w, h * 0.3);
  ctx.fillStyle = depth.floor; ctx.fillRect(x, y + h * 0.84, w, h * 0.16);
  // shelf boards under each row of props
  for (const fy of [0.335, 0.665]) {
    ctx.fillStyle = depth.floor; ctx.fillRect(x + 10, y + h * fy, w - 20, 10);
    ctx.fillStyle = depth.accent; ctx.fillRect(x + 10, y + h * fy, w - 20, 3);
  }
  // a great round window of sea behind the middle of the room
  ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.5, h * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = depth.sky; ctx.fill();
  ctx.lineWidth = 10; ctx.strokeStyle = "#b8a24a"; ctx.stroke();
  ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.5, h * 0.34, 0, Math.PI * 2);
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  // hanging vines from the ceiling
  for (let i = 0; i < 7; i++) {
    const vx = x + 40 + i * ((w - 80) / 6);
    line(ctx, vx, y, vx + (i % 2 ? 12 : -12), y + 44 + (i % 3) * 16, "#2d6a4f", 5);
    ellipse(ctx, vx + (i % 2 ? 16 : -16), y + 52 + (i % 3) * 16, 13, 7, "#40916c", i % 2 ? 0.6 : -0.6);
  }
  // rivets along the hull seam
  for (let i = 0; i < 12; i++) {
    circle(ctx, x + 24 + i * ((w - 48) / 11), y + h * 0.84, 4, depth.accent);
  }
}

export function drawMarker(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 11; ctx.strokeStyle = "#ffffff"; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.lineWidth = 7; ctx.strokeStyle = "#2ee66b"; ctx.stroke();
  line(ctx, x - r * 0.34, y + r * 0.02, x - r * 0.08, y + r * 0.3, "#2ee66b", 8);
  line(ctx, x - r * 0.08, y + r * 0.3, x + r * 0.4, y - r * 0.3, "#2ee66b", 8);
}

export function drawHintRing(ctx, x, y, r, t) {
  ctx.beginPath(); ctx.arc(x, y, r + Math.sin(t / 180) * 5, 0, Math.PI * 2);
  ctx.lineWidth = 6; ctx.strokeStyle = "#ffd166"; ctx.setLineDash([14, 10]); ctx.stroke();
  ctx.setLineDash([]);
}

export { rrect, circle, line, INK };
