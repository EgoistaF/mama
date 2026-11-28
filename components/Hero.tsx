"use client";

import { useEffect, useState } from "react";
import { AGE, BIRTH } from "@/lib/content";
import { confetti } from "@/lib/confetti";
import { plural } from "@/lib/plural";

function nextBirthday(now: Date) {
  const thisYear = new Date(now.getFullYear(), BIRTH.month, BIRTH.day);
  const end = new Date(now.getFullYear(), BIRTH.month, BIRTH.day + 1);
  if (now >= thisYear && now < end) return { today: true, target: thisYear };
  if (now < thisYear) return { today: false, target: thisYear };
  return { today: false, target: new Date(now.getFullYear() + 1, BIRTH.month, BIRTH.day) };
}

function Countdown() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return <div className="countdown">29 ноября</div>;

  const { today, target } = nextBirthday(now);
  if (today) {
    return (
      <div className="countdown" aria-live="polite">
        <strong>Сегодня твой день!</strong> Тебе {AGE} {plural(AGE, "год", "года", "лет")}
      </div>
    );
  }
  const diff = target.getTime() - now.getTime();
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return (
    <div className="countdown">
      До праздника:
      {d > 0 && <strong>{d} {plural(d, "день", "дня", "дней")}</strong>}
      <strong>{h} ч</strong>
      <strong>{m} мин</strong>
      <strong>{s} сек</strong>
    </div>
  );
}

export default function Hero() {
  const [lit, setLit] = useState(true);

  const toggle = () => {
    if (lit) confetti(0.35);
    setLit(!lit);
  };

  return (
    <header className="hero">
      <div className="wrap">
        <p className="eyebrow">29 ноября 1982 · 29 ноября 2026</p>
        <h1>
          С днём рождения, <em>мама</em>
        </h1>
        <div className={`candles${lit ? "" : " blown"}`} aria-label={`Число ${AGE} в виде свечей`}>
          <div className="digit"><span className="flame" />4</div>
          <div className="digit"><span className="flame" />4</div>
        </div>
        <p className="hero-sub">
          Сегодня тебе {AGE}. Мы собрали для тебя письмо, слова всей семьи и <b>три игры</b>.
          За каждой победой спрятан маленький подарок.
        </p>
        <div className="hero-actions">
          <button className="btn btn-gold" type="button" onClick={toggle}>
            {lit ? "Загадай желание и задуй свечи" : "Зажечь свечи снова"}
          </button>
          <a className="btn btn-ghost" href="#games">К играм</a>
        </div>
        <p className="wish-note" aria-live="polite">{lit ? "" : "Желание загадано. Пусть оно обязательно сбудется."}</p>
        <Countdown />
      </div>
    </header>
  );
}
