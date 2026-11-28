"use client";

import { useEffect, useState } from "react";
import { AGE, BIRTH, family } from "@/lib/content";
import { plural } from "@/lib/plural";

export default function Numbers() {
  const [days, setDays] = useState(16071);

  useEffect(() => {
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const birth = Date.UTC(BIRTH.year, BIRTH.month, BIRTH.day);
    setDays(Math.round((today - birth) / 86400000));
  }, []);

  const hours = days * 24;

  return (
    <div className="numbers">
      <div className="num">
        <b>{days.toLocaleString("ru-RU")}</b>
        <span>{plural(days, "день", "дня", "дней")} твоей жизни, и каждый был для кого-то важен</span>
      </div>
      <div className="num">
        <b>{hours.toLocaleString("ru-RU")}</b>
        <span>часов заботы, тепла и терпения</span>
      </div>
      <div className="num">
        <b>{family.length}</b>
        <span>человек, для которых ты самая главная</span>
      </div>
      <div className="num">
        <b>{AGE}</b>
        <span>зимы, и каждая начиналась с твоего праздника</span>
      </div>
    </div>
  );
}
