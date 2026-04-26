# Kitchen Manager (Vite + React + RouterAI backend proxy)

Этот проект состоит из 2 частей:
- Frontend (Vite/React): интерфейс менеджера кухонь.
- Backend (Node/Express): безопасный прокси для генерации мудборда через RouterAI.

## Зачем нужен backend

Ключ провайдера нельзя хранить во frontend. Поэтому frontend отправляет запрос на ваш backend endpoint:
- `POST /api/moodboard/generate`

А backend уже вызывает RouterAI с вашим секретным ключом.

## Установка

```bash
npm install
```

## Настройка backend

1. Скопируйте `.env.server.example` в `.env.server`.
2. Заполните значения:
- `ROUTERAI_API_KEY`
- `ROUTERAI_MODEL` (по умолчанию `google/gemini-2.5-flash-image`)
- `MOODBOARD_FRONTEND_TOKEN` (любой общий токен между frontend и backend)

## Настройка frontend

В `.env` (Vite) укажите:

```env
VITE_MOODBOARD_API_URL=http://localhost:3001/api/moodboard/generate
VITE_MOODBOARD_API_KEY=put_same_value_as_MOODBOARD_FRONTEND_TOKEN
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
VITE_SUPABASE_BUCKET=project-images
```

Важно:
- `VITE_MOODBOARD_API_KEY` здесь не ключ RouterAI.
- Это только ваш внутренний токен для доступа frontend -> backend.

## Настройка Supabase Storage

1. Создайте bucket `project-images` (или задайте другое имя в `VITE_SUPABASE_BUCKET`).
2. Для быстрого старта сделайте bucket публичным (Public).
3. В приложении изображения будут храниться в Supabase, а в `localStorage` будет сохраняться только URL.

### Миграция для полной синхронизации проектов

Перед запуском cloud-sync выполните SQL из файла:

`supabase/migrations/20260426_add_full_sync_columns.sql`

## Запуск в разработке

Терминал 1 (backend):

```bash
npm run dev:server
```

Терминал 2 (frontend):

```bash
npm run dev
```

## Проверка backend

Health-check:

```bash
curl http://localhost:3001/api/health
```

Должен вернуть:

```json
{"ok":true}
```

## Контракт endpoint

### POST `/api/moodboard/generate`

Headers:
- `Content-Type: application/json`
- `Authorization: Bearer <VITE_MOODBOARD_API_KEY>` (если включен `MOODBOARD_FRONTEND_TOKEN`)

Body:

```json
{
  "prompt": "text prompt",
  "references": [
    {"label": "Столешница", "imageUrl": "data:image/... или https://..."}
  ],
  "projectInfo": {}
}
```

Response (одно из):

```json
{"imageUrl":"https://..."}
```

или

```json
{"b64_json":"..."}
```

## Полезные скрипты

- `npm run dev` — frontend (Vite)
- `npm run dev:server` — backend (Express, watch)
- `npm run server` — backend без watch
- `npm run build` — production-сборка frontend
- `npm run test` — тесты
