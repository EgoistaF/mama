"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AGE } from "@/lib/content";
import { confetti } from "@/lib/confetti";

const DURATION = 45;
const GOAL = AGE;

type Kind = { glyph: string; points: number; weight: number };
const KINDS: Kind[] = [
  { glyph: "🎁", points: 1, weight: 5 },
  { glyph: "💐", points: 2, weight: 3 },
  { glyph: "🍰", points: 2, weight: 2 },
  { glyph: "💖", points: 3, weight: 2 },
  { glyph: "🌧️", points: -5, weight: 3 },
];
const TOTAL_WEIGHT = KINDS.reduce((s, k) => s + k.weight, 0);

function pickKind(): Kind {
  let r = Math.random() * TOTAL_WEIGHT;
  for (const k of KINDS) {
    r -= k.weight;
    if (r <= 0) return k;
  }
  return KINDS[0];
}

type Item = { x: number; y: number; vy: number; kind: Kind };
type Pop = { x: number; y: number; text: string; life: number; good: boolean };
type Phase = "idle" | "playing" | "won" | "lost";

export default function CatchGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(DURATION);

  const state = useRef({
    w: 600,
    h: 420,
    basketX: 300,
    items: [] as Item[],
    pops: [] as Pop[],
    score: 0,
    spawn: 0,
    started: 0,
    keys: { left: false, right: false },
  });

  // Размер canvas под контейнер
  useEffect(() => {
    const canvas = canvasRef.current;
    const box = boxRef.current;
    if (!canvas || !box) return;
    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = box.clientWidth;
      const h = Math.min(440, Math.max(320, w * 0.7));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext("2d");
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.current.w = w;
      state.current.h = h;
      state.current.basketX = Math.min(state.current.basketX, w - 40);
      drawFrame();
    };
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    fit();
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const drawFrame = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const s = state.current;
    ctx.clearRect(0, 0, s.w, s.h);
    // корзина
    const bw = Math.max(70, s.w * 0.14);
    const by = s.h - 34;
    ctx.fillStyle = "#f1c97a";
    ctx.beginPath();
    ctx.moveTo(s.basketX - bw / 2, by);
    ctx.lineTo(s.basketX + bw / 2, by);
    ctx.lineTo(s.basketX + bw / 2 - 10, by + 26);
    ctx.lineTo(s.basketX - bw / 2 + 10, by + 26);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(35,18,31,0.35)";
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      const x = s.basketX - bw / 2 + (bw / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x, by + 3);
      ctx.lineTo(x - (x - s.basketX) * 0.15, by + 24);
      ctx.stroke();
    }
    // предметы
    ctx.font = "30px system-ui, 'Apple Color Emoji', 'Segoe UI Emoji', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const it of s.items) ctx.fillText(it.kind.glyph, it.x, it.y);
    // всплывающие очки
    ctx.font = "700 18px Manrope, system-ui, sans-serif";
    for (const p of s.pops) {
      ctx.globalAlpha = Math.max(0, 1 - p.life / 40);
      ctx.fillStyle = p.good ? "#f1c97a" : "#ff8a8a";
      ctx.fillText(p.text, p.x, p.y - p.life);
    }
    ctx.globalAlpha = 1;
  }, []);

  // Игровой цикл
  useEffect(() => {
    if (phase !== "playing") return;
    const s = state.current;
    let raf = 0;
    let last = performance.now();
    let lastSec = DURATION;

    const loop = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000);
      last = t;
      const elapsed = (t - s.started) / 1000;
      const remaining = Math.max(0, DURATION - elapsed);
      const sec = Math.ceil(remaining);
      if (sec !== lastSec) {
        lastSec = sec;
        setTime(sec);
      }

      // управление клавишами
      const speed = s.w * 1.1;
      if (s.keys.left) s.basketX -= speed * dt;
      if (s.keys.right) s.basketX += speed * dt;
      s.basketX = Math.max(35, Math.min(s.w - 35, s.basketX));

      // появление: чем дальше, тем чаще и быстрее
      const difficulty = 1 + elapsed / DURATION;
      s.spawn -= dt;
      if (s.spawn <= 0) {
        s.spawn = 0.75 / difficulty;
        s.items.push({
          x: 20 + Math.random() * (s.w - 40),
          y: -20,
          vy: (110 + Math.random() * 90) * difficulty,
          kind: pickKind(),
        });
      }

      const bw = Math.max(70, s.w * 0.14);
      const by = s.h - 34;
      for (let i = s.items.length - 1; i >= 0; i--) {
        const it = s.items[i];
        it.y += it.vy * dt;
        if (it.y > by - 8 && it.y < by + 20 && Math.abs(it.x - s.basketX) < bw / 2 + 6) {
          s.score = Math.max(0, s.score + it.kind.points);
          s.pops.push({
            x: it.x,
            y: by - 10,
            text: it.kind.points > 0 ? `+${it.kind.points}` : `${it.kind.points}`,
            life: 0,
            good: it.kind.points > 0,
          });
          setScore(s.score);
          s.items.splice(i, 1);
        } else if (it.y > s.h + 30) {
          s.items.splice(i, 1);
        }
      }
      for (let i = s.pops.length - 1; i >= 0; i--) {
        s.pops[i].life += 1;
        if (s.pops[i].life > 40) s.pops.splice(i, 1);
      }

      drawFrame();

      if (s.score >= GOAL) {
        setPhase("won");
        confetti(0.5);
        return;
      }
      if (remaining <= 0) {
        setPhase("lost");
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, drawFrame]);

  // Клавиатура
  useEffect(() => {
    if (phase !== "playing") return;
    const down = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") { state.current.keys.left = true; e.preventDefault(); }
      if (e.key === "ArrowRight" || e.key === "d") { state.current.keys.right = true; e.preventDefault(); }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a") state.current.keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d") state.current.keys.right = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      state.current.keys = { left: false, right: false };
    };
  }, [phase]);

  const onPointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (phase !== "playing") return;
    const rect = e.currentTarget.getBoundingClientRect();
    state.current.basketX = e.clientX - rect.left;
  };

  const startGame = () => {
    const s = state.current;
    s.items = [];
    s.pops = [];
    s.score = 0;
    s.spawn = 0;
    s.started = performance.now();
    s.basketX = s.w / 2;
    setScore(0);
    setTime(DURATION);
    setPhase("playing");
  };

  return (
    <div className="game">
      <div className="game-head">
        <div>
          <h3>Поймай подарки</h3>
          <p className="game-rule">
            Набери {GOAL} очка за {DURATION} секунд. 🎁 +1, 💐 и 🍰 +2, 💖 +3. Дождик 🌧️ отнимает 5.
            Двигай корзину пальцем, мышкой или стрелками.
          </p>
        </div>
        <div className="stats">
          <span>Очки <b>{score} / {GOAL}</b></span>
          <span>Время <b>{time} с</b></span>
        </div>
      </div>

      <div className="catch-box" ref={boxRef}>
        <canvas
          ref={canvasRef}
          className="catch-canvas"
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          aria-label="Игровое поле: ловите подарки корзиной"
        />
        <div className="progress" aria-hidden="true">
          <span style={{ width: `${Math.min(100, (score / GOAL) * 100)}%` }} />
        </div>
        {phase !== "playing" && (
          <div className="overlay">
            {phase === "idle" && (
              <>
                <p className="overlay-title">Готова?</p>
                <button className="btn btn-gold" type="button" onClick={startGame}>Начать игру</button>
              </>
            )}
            {phase === "won" && (
              <>
                <p className="overlay-title">{GOAL} очка! Победа!</p>
                <p>Ты поймала все подарки. Но главный подарок у тебя уже есть: это мы, твоя семья. И мы всегда рядом.</p>
                <button className="btn btn-ghost" type="button" onClick={startGame}>Сыграть ещё раз</button>
              </>
            )}
            {phase === "lost" && (
              <>
                <p className="overlay-title">{score} из {GOAL}</p>
                <p>Почти получилось! Попробуй ещё раз, подарок ждёт.</p>
                <button className="btn btn-gold" type="button" onClick={startGame}>Ещё попытка</button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
