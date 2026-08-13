# URL checker backend

NestJS REST API для асинхронной проверки списков URL. Данные хранятся в памяти и удаляются при перезапуске приложения.

## Запуск локально

Требуется Node.js 22+.

```bash
npm install
copy .env.example .env
npm run start:dev
```

API будет доступно по адресу `http://localhost:3000/api`.

## Конфигурация

| Переменная | Значение по умолчанию | Назначение |
| --- | ---: | --- |
| `PORT` | `3000` | Порт HTTP-сервера |
| `CORS_ORIGIN` | `http://localhost:5173` | Разрешённый origin фронтенда |
| `REQUEST_TIMEOUT_MS` | `10000` | Таймаут одного HEAD-запроса |

Правила обработки задания заданы константами в `src/jobs/jobs.constants.ts`: не более 5 одновременных проверок, искусственная задержка до 10 секунд и не более 100 URL в задании.

## API

- `POST /api/jobs` — создать задание; тело: `{ "urls": ["https://example.com"] }`.
- `GET /api/jobs` — получить список заданий и статистику.
- `GET /api/jobs/:id` — получить детали задания.
- `DELETE /api/jobs/:id` — отменить задание и не запускать ожидающие URL.
- `GET /api/health` — проверить готовность HTTP-приложения.

После создания API немедленно возвращает `{ "jobId": "..." }`. Разные задания выполняются параллельно, при этом внутри каждого задания одновременно запускается не больше заданного числа HEAD-запросов.

## Проверки

```bash
npm run build
npm test -- --runInBand
npm run lint
npm run test:e2e
```

## Docker

```bash
docker build -t url-checker-backend .
docker run --rm -p 3000:3000 --env-file .env url-checker-backend
```

Проверка контейнера:

```bash
curl http://localhost:3000/api/health
```

При получении `SIGTERM` или `SIGINT` NestJS корректно закрывает HTTP-сервер благодаря включённым shutdown hooks.
