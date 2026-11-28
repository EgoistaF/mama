# Маме 44

Поздравительный сайт ко дню рождения мамы (29.11.1982) от Руслана, Нурислама, Данислама, Аяны и Раяны.

Next.js 16, статический экспорт, деплой на GitHub Pages через GitHub Actions.

## Локально

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build      # результат в out/
```

## Тексты

Все поздравления лежат в `lib/content.ts`.

## Деплой

1. Settings → Pages → Source: **GitHub Actions**.
2. Push в `main` запускает `.github/workflows/deploy.yml`.
3. Сайт: `https://<user>.github.io/<repo>/`.
