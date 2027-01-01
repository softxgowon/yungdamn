# yungdamn — портфолио 

две страницы на Nuxt 3 / Vue / TypeScript, RU/EN, Three.js

## локальный запуск

Node.js 22+, npm:

```powershell
npm ci
npm run sync
npm run dev
```

сайт: http://localhost:3000. 
```powershell
npm test
npm run typecheck
npm run generate
npx playwright install chromium
npm run test:e2e
```

## украшения и файлы

`npm run sync` читает 11 папок рядом с `portfolio`, копирует актуальные модели, рендеры и отчёты, создаёт каталог и HTML-папку файлов для каждого украшения.

модели больше 45 МБ сжимаются gzip и делятся на части до 45 МБ, чтобы не превышать лимит одного файла github. остальные модели скачиваются обычным `.3dm`. 

для серверного варианта:

```powershell
docker compose up --build -d
```

открыть http://localhost:8080. nginx обслуживает сайт, проксирует `/api` и `/socket.io` в NestJS. `GET /api/health`, `GET /api/projects`. сервер проверяет версию каталога каждые 15 секунд, сообщает по WebSocket об изменении; клиент обновляет каталог. сам WebSocket не читает GitHub и не заменяет `npm run sync`. каталог монтируется только для чтения. 

для разработки API: `npm run dev -w apps/api`. чтобы включить WebSocket на Nuxt dev-сервере: `NUXT_PUBLIC_API_URL=http://localhost:3001` в окружении. без этой переменной соединение не создаётся.
