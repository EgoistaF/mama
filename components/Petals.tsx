"use client";

import { useEffect, useRef } from "react";

const COLORS = ["rgba(240,163,180,0.5)", "rgba(247,236,233,0.3)", "rgba(241,201,122,0.38)"];

type Petal = { x: number; y: number; r: number; vy: number; sway: number; rot: number; vr: number; c: string };

export default function Petals() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    const make = (top: boolean): Petal => ({
      x: Math.random() * canvas.width,
      y: top ? -20 * dpr : Math.random() * canvas.height,
      r: (5 + Math.random() * 7) * dpr,
      vy: (0.3 + Math.random() * 0.6) * dpr,
      sway: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.02,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    });
    const petals = Array.from({ length: window.innerWidth < 640 ? 16 : 30 }, () => make(false));

    const draw = (p: Petal) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const frame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      petals.forEach((p, i) => {
        p.sway += 0.01;
        p.y += p.vy;
        p.x += Math.sin(p.sway) * 0.4 * dpr;
        p.rot += p.vr;
        if (p.y > canvas.height + 20 * dpr) petals[i] = make(true);
        draw(p);
      });
      raf = requestAnimationFrame(frame);
    };

    if (reduce) petals.forEach(draw);
    else raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="petals" aria-hidden="true" />;
}
