import Hero from "@/components/Hero";
import Numbers from "@/components/Numbers";
import Petals from "@/components/Petals";
import GameHub from "@/components/games/GameHub";
import { AGE, family, letter, wishes } from "@/lib/content";

export default function Page() {
  return (
    <>
      <Petals />
      <main>
        <Hero />

        <section className="section">
          <div className="wrap">
            <p className="label">Письмо от старшего сына</p>
            <h2>{letter.title}</h2>
            <article className="letter">
              {letter.paragraphs.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
              <p className="sign">
                С любовью и благодарностью, {letter.signature}
                <small>{letter.role}</small>
              </p>
            </article>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <p className="label">От всей семьи</p>
            <h2>Что мы хотим тебе сказать</h2>
            <div className="family">
              {wishes.map((w, i) => (
                <article key={w.name} className={`note${i === 0 ? " wide" : ""}`}>
                  <p>{w.text}</p>
                  <p className="who">
                    {w.name}
                    <span>{w.role}</span>
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="games">
          <div className="wrap">
            <p className="label">Праздничные игры</p>
            <h2>Сыграй и получи подарок</h2>
            <GameHub />
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <p className="label">Твои {AGE} года</p>
            <h2>Немного цифр о самом важном</h2>
            <Numbers />
          </div>
        </section>

        <footer className="footer">
          <div className="wrap">
            <p className="label">С любовью, твоя семья</p>
            <p className="names">{family.slice(0, -1).join(", ")} и {family[family.length - 1]}</p>
          </div>
        </footer>
      </main>
    </>
  );
}
