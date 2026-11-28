const COLORS = ["#f0a3b4", "#f1c97a", "#f7ece9", "#ffb347", "#d98fd0"];

type Bit = { x: number; y: number; vx: number; vy: number; s: number; rot: number; vr: number; c: string; life: number };

let canvas: HTMLCanvasElement | null = null;
let bits: Bit[] = [];
let running = false;

function ensureCanvas() {
  if (canvas) return canvas;
  canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "50",
  });
  document.body.appendChild(canvas);
  return canvas;
}

export function confetti(originY = 0.35, amount = 160) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = ensureCanvas();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = window.innerWidth * dpr;
  c.height = window.innerHeight * dpr;
  for (let i = 0; i < amount; i++) {
    bits.push({
      x: c.width / 2 + (Math.random() - 0.5) * c.width * 0.4,
      y: c.height * originY,
      vx: (Math.random() - 0.5) * 14 * dpr,
      vy: (-6 - Math.random() * 10) * dpr,
      s: (4 + Math.random() * 5) * dpr,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      c: COLORS[i % COLORS.length],
      life: 0,
    });
  }
  if (!running) {
    running = true;
    requestAnimationFrame(() => step(dpr));
  }
}

function step(dpr: number) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i];
    b.vy += 0.28 * dpr;
    b.vx *= 0.99;
    b.x += b.vx;
    b.y += b.vy;
    b.rot += b.vr;
    b.life++;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);
    ctx.fillStyle = b.c;
    ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
    ctx.restore();
    if (b.y > canvas.height + 40 || b.life > 400) bits.splice(i, 1);
  }
  if (bits.length) requestAnimationFrame(() => step(dpr));
  else running = false;
}
