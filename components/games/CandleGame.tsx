"use client";

import { useEffect, useRef, useState } from "react";
import { AGE } from "@/lib/content";
import { confetti } from "@/lib/confetti";

const KEY = "mama44-candles-best";

function readBest(): number | null {
  try {
    const v = localStorage.getItem(KEY);
    return v ? Number(v) : null;
  } catch {
    return null;
  }
}
function saveBest(v: number) {
  try {
    localStorage.setItem(KEY, String(v));
  } catch {
    /* хранилище недоступно, рекорд просто не сохранится */
  }
}

export default function CandleGame() {
  const [out, setOut] = useState<boolean[]>(() => Array(AGE).fill(false));
  const [start, setStart] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const [best, setBest] = useState<number | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => setBest(readBest()), []);

  useEffect(() => {
    if (start === null || done) return;
    timer.current = window.setInterval(() => setElapsed(Date.now() - start), 100);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [start, done]);

  const left = out.filter((x) => !x).length;

  const blow = (i: number) => {
    if (out[i] || done) return;
    const t0 = start ?? Date.now();
    if (start === null) setStart(t0);
    const next = out.slice();
    next[i] = true;
    setOut(next);
    if (next.every(Boolean)) {
      const total = Date.now() - t0;
      setElapsed(total);
      setDone(true);
      if (best === null || total < best) {
        setBest(total);
        saveBest(total);
      }
      confetti(0.5);
    }
  };

  const reset = () => {
    setOut(Array(AGE).fill(false));
    setStart(null);
    setElapsed(0);
    setDone(false);
  };

  const sec = (ms: number) => (ms / 1000).toLocaleString("ru-RU", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <div className="game">
      <div className="game-head">
        <div>
          <h3>Задуй {AGE} свечи</h3>
          <p className="game-rule">Нажимай на огоньки как можно быстрее. Время пойдёт с первого касания.</p>
        </div>
        <div className="stats">
          <span>Осталось <b>{left}</b></span>
          <span>Время <b>{sec(elapsed)} с</b></span>
          {best !== null && <span>Рекорд <b>{sec(best)} с</b></span>}
        </div>
      </div>

      <div className="cake" role="group" aria-label="Свечи на торте">
        {out.map((isOut, i) => (
          <button
            key={i}
            type="button"
            className={`candle${isOut ? " is-out" : ""}`}
            onClick={() => blow(i)}
            aria-label={isOut ? `Свеча ${i + 1} задута` : `Задуть свечу ${i + 1}`}
            disabled={isOut}
          >
            <span className="candle-flame" />
            <span className="candle-body" />
          </button>
        ))}
      </div>

      {done ? (
        <div className="reward">
          <p className="reward-title">Все {AGE} свечи задуты за {sec(elapsed)} секунды!</p>
          <p>Каждая свеча — это год, который сделал тебя той, кого мы так любим. Пусть следующий год будет самым светлым из всех.</p>
          <button className="btn btn-ghost" type="button" onClick={reset}>Сыграть ещё раз</button>
        </div>
      ) : (
        start !== null && (
          <button className="btn btn-ghost btn-small" type="button" onClick={reset}>Начать заново</button>
        )
      )}
    </div>
  );
}
