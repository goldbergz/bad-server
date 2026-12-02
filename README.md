# Проектная работа «WebLarek. Плохой сервер.», спринт 17

Автор: Золотогорная Мария Михайловна
Репозиторий: https://github.com/goldbergz/bad-server

Магазин: React SPA + Express/Mongoose backend + nginx + docker-compose.

## Подготовка к работе
1. Склонировать репозиторий
2. Запустить docker
```bash
docker compose up -d
```
3. Наполнить базу данных
[README.md](.dump%2FREADME.md)
4. Перейти по адресу http://localhost/ и на странице должны быть продукты.
5. На странице http://localhost/login/ можно авторизоваться.
6. Админка находится по адресу http://localhost/admin/

## Переменные окружения (backend)
См. `backend/.env.example`: `DB_ADDRESS`, `ORIGIN_ALLOW`, `COOKIE_SECURE`,
`RATE_LIMIT_GENERAL` / `RATE_LIMIT_AUTH`, `PRODUCTS_CACHE_TTL`,
`UPLOAD_MAX_FILE_SIZE`, секреты токенов авторизации.

## Аудит безопасности
В ходе аудита исправлено:
- XSS — комментарий заказа санитизируется `sanitize-html` на сервере и
  `DOMPurify` на клиенте, загрузка SVG запрещена;
- CSRF — double-submit token (cookie `csrfToken` + заголовок `X-CSRF-Token`
  для POST/PATCH/PUT/DELETE) и проверка Origin на refresh/logout;
- NoSQL-инъекции и mass assignment — celebrate-валидация query и body,
  whitelist полей и сортировок;
- path traversal — проверка пути в статике, slug-имена файлов;
- ReDoS — безопасный `phoneRegExp`, экранирование search;
- переполнение — лимиты multer (2MB), `express.json({ limit: '100kb' })`,
  ограничения длин строк и пагинации;
- DDoS — rate limiting, TTL-кэш списка товаров, helmet, ограниченный CORS,
  limit_req и кэш статики в nginx;
- пароли переведены с MD5 на bcrypt (`.dump/weblarek.users.json` пересоздан,
  пароли прежние).

`npm audit` для runtime-зависимостей backend и frontend — 0 уязвимостей.
Оставшиеся предупреждения относятся к dev-зависимостям (vite, eslint) и
react-router 6 (open redirect в `<Link>`; SSR в проекте не используется).

Тесты API — в Postman-коллекции `backend/src/public/weblarek.postman.json`
(мутабельные запросы требуют заголовок `X-CSRF-Token`).

## Линтинг и сборка
```bash
cd backend  && npm run lint && npm run build
cd frontend && npm run lint && npm run build
```
