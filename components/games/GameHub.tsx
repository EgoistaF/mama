"use client";

import { useState } from "react";
import CandleGame from "./CandleGame";
import CatchGame from "./CatchGame";
import MemoryGame from "./MemoryGame";

const TABS = [
  { id: "candles", label: "Свечи", hint: "на скорость" },
  { id: "catch", label: "Подарки", hint: "на ловкость" },
  { id: "memory", label: "Семья", hint: "на память" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function GameHub() {
  const [tab, setTab] = useState<TabId>("candles");

  return (
    <div className="hub">
      <div className="tabs" role="tablist" aria-label="Игры">
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            className={`tab${tab === t.id ? " is-active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            <span className="tab-label">{t.label}</span>
            <span className="tab-hint">{t.hint}</span>
          </button>
        ))}
      </div>
      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="panel">
        {tab === "candles" && <CandleGame />}
        {tab === "catch" && <CatchGame />}
        {tab === "memory" && <MemoryGame />}
      </div>
    </div>
  );
}
