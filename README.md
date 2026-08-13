# Сервис асинхронной проверки URL

Fullstack-приложение для создания заданий на проверку списка URL. Backend выполняет HTTP `HEAD`-запросы в фоне, а frontend отображает прогресс и результаты в реальном времени через периодический опрос API.

## Стек

- Backend: Node.js, TypeScript, NestJS, in-memory хранилище.
- Frontend: Vue 3, TypeScript, Vite, Pinia, Axios, SCSS.
- Запуск: Docker, Docker Compose, Nginx.

## Быстрый запуск через Docker

Для запуска требуются Docker и Docker Compose.

Из корня проекта выполните:

```bash
docker compose up --build -d
```

Дождитесь запуска контейнеров и проверьте их состояние:

```bash
docker compose ps
```

Backend должен иметь статус `healthy`, frontend — статус `Up`.

После запуска доступны:

- приложение: http://localhost:5173;
- backend API: http://localhost:3000/api;
- healthcheck: http://localhost:3000/api/health.

Frontend обращается к backend через Nginx-прокси по пути `/api`.

## Проверка приложения

1. Откройте http://localhost:5173.
2. Введите несколько URL, каждый с новой строки, например:

```text
https://example.com
https://github.com
https://httpstat.us/404
```

3. Нажмите «Запустить проверку».
4. Созданное задание автоматически станет активным.
5. Наблюдайте за изменением статусов и прогресса.
6. Выберите другое задание в истории либо отмените выполняющееся задание.

Для каждого URL выполняется `HEAD`-запрос. В одном задании одновременно обрабатывается не более пяти URL. Перед публикацией результата применяется случайная задержка от 0 до 10 секунд.

## Локальный запуск без Docker

Требуется Node.js 22+.

Backend:

```bash
cd backend
npm install
copy .env.example .env
npm run start:dev
```

Frontend запускается в другом терминале:

```bash
cd frontend
npm install
npm run dev
```
