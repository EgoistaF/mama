"use client";

import { useEffect, useRef, useState } from "react";
import { confetti } from "@/lib/confetti";

const PEOPLE = [
  { id: "mama", name: "Мама", role: "сердце семьи", line: "Без тебя не было бы никого из нас." },
  { id: "ruslan", name: "Руслан", role: "муж", line: "Я рядом и в праздники, и в будни." },
  { id: "nurislam", name: "Нурислам", role: "первый сын", line: "Всё лучшее во мне началось с тебя." },
  { id: "danislam", name: "Данислам", role: "сын", line: "Спасибо, что веришь в меня." },
  { id: "ayana", name: "Аяна", role: "дочь", line: "Я хочу быть похожей на тебя." },
  { id: "rayana", name: "Раяна", role: "дочь", line: "Спасибо за каждое объятие." },
];

type Card = { key: string; id: string };

function deck(): Card[] {
  return PEOPLE.flatMap((p) => [
    { key: `${p.id}-a`, id: p.id },
    { key: `${p.id}-b`, id: p.id },
  ]);
}
function shuffle<T>(arr: T[]) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function MemoryGame() {
  const [cards, setCards] = useState<Card[]>(deck);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const lock = useRef(false);

  useEffect(() => setCards(shuffle(deck())), []);

  const won = found.length === PEOPLE.length;

  const flip = (i: number) => {
    if (lock.current || open.includes(i) || found.includes(cards[i].id)) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    const [a, b] = next;
    if (cards[a].id === cards[b].id) {
      const f = [...found, cards[a].id];
      setFound(f);
      setOpen([]);
      if (f.length === PEOPLE.length) setTimeout(() => confetti(0.5), 200);
    } else {
      lock.current = true;
      setTimeout(() => {
        setOpen([]);
        lock.current = false;
      }, 900);
    }
  };

  const reset = () => {
    setCards(shuffle(deck()));
    setOpen([]);
    setFound([]);
    setMoves(0);
  };

  const last = found.length ? PEOPLE.find((p) => p.id === found[found.length - 1]) : null;

  return (
    <div className="game">
      <div className="game-head">
        <div>
          <h3>Собери семью</h3>
          <p className="game-rule">Найди пары одинаковых карточек. Каждая пара открывает слово от одного из нас.</p>
        </div>
        <div className="stats">
          <span>Пары <b>{found.length} / {PEOPLE.length}</b></span>
          <span>Ходы <b>{moves}</b></span>
        </div>
      </div>

      <div className="memory" role="group" aria-label="Карточки">
        {cards.map((c, i) => {
          const person = PEOPLE.find((p) => p.id === c.id)!;
          const shown = open.includes(i) || found.includes(c.id);
          return (
            <button
              key={c.key}
              type="button"
              className={`mcard${shown ? " is-open" : ""}${found.includes(c.id) ? " is-found" : ""}`}
              onClick={() => flip(i)}
              aria-label={shown ? person.name : `Закрытая карточка ${i + 1}`}
            >
              <span className="mcard-inner">
                <span className="mcard-back" aria-hidden="true">♡</span>
                <span className="mcard-face" aria-hidden="true">
                  <span className="mcard-initial">{person.name[0]}</span>
                  <span className="mcard-name">{person.name}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <p className="memory-line" aria-live="polite">
        {won
          ? `Вся семья в сборе за ${moves} ходов! Мы все вместе, и все мы любим тебя.`
          : last
            ? `${last.name}, ${last.role}: «${last.line}»`
            : "Открой первую пару."}
      </p>
      {(won || moves > 0) && (
        <button className="btn btn-ghost btn-small" type="button" onClick={reset}>
          {won ? "Сыграть ещё раз" : "Перемешать заново"}
        </button>
      )}
    </div>
  );
}
