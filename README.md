# Glean Next.js + Glean API Starter

## Як розгорнути проект

1. **Клонування репозиторію:**
	 ```bash
	 git clone <your-repo-url>
	 cd glean
	 ```
2. **Встановлення залежностей:**
	 ```bash
	 npm install
	 ```
3. **Створення .env:**
	 Створи файл `.env` у корені проекту та додай:
	 ```env
	 GLEAN_API_TOKEN=...           # Indexing API Token
	 GLEAN_CLIENT_API_TOKEN=...    # Client API Token
	 GLEAN_SERVER_URL=https://support-lab-be.glean.com
	 ```
4. **Запуск у режимі розробки:**
	 ```bash
	 npm run dev
	 ```
	 Або для продакшн:
	 ```bash
	 npm run build && npm start
	 ```

## Структура проекту

- `app/` — Next.js сторінки та API-роути
	- `indexing/` — Завантаження файлів, статус індексації, статистика
	- `client/` — Пошук по індексованих файлах через Client API
	- `api/` — Серверні API-роути (індексація, пошук, статуси)
- `src/`
	- `lib/glean.ts` — Логіка роботи з Glean API (індексація, пошук, реєстр)
	- `lib/registry.ts` — Реєстр проіндексованих файлів
- `.glean-registry.json` — Локальний реєстр проіндексованих документів
- `.env` — Токени та URL Glean
- `package.json` — Скрипти та залежності
- `tsconfig.json` — Налаштування TypeScript

## Як працювати з проектом

- **Завантаження файлів:**
	- Перейди на `/indexing` → завантаж файл → він буде проіндексований у Glean.
- **Перевірка статусу:**
	- `/indexing/status` — бачиш статус індексації кожного файлу.
- **Пошук:**
	- `/client/search` — пошук по всіх даних Glean або лише по своїх файлах (scope toggle).
- **Реєстр:**
	- `.glean-registry.json` містить список усіх проіндексованих файлів.
- **Індексація через код:**
	- Можна викликати `indexFile()` з `src/lib/glean.ts` для індексації файлів напряму.

## Корисні скрипти

- `npm run dev` — запуск Next.js у dev-режимі
- `npm run build` — білд для продакшн
- `npm start` — запуск продакшн-сервера
- `npm run index-file` — індексація файлу через ts-node (див. src/index.ts)

---

**Питання/баги:**
- Якщо пошук не знаходить файл після індексації — перевір права datasource у Glean Admin UI.
- Для роботи потрібні валідні токени Glean API.

## Ініціалізація проекту

### 1. Ініціалізація npm проекту
```bash
npm init -y
```

### 2. Встановлення TypeScript
```bash
npm install --save-dev typescript
```

### 3. Генерація tsconfig.json
```bash
npx tsc --init
```

### 4. Встановлення ts-node та типів Node.js
```bash
npm install --save-dev ts-node @types/node
```

### 5. Створення точки входу
```
src/index.ts
```

## Скрипти

| Команда | Опис |
|---------|------|
| `npm run build` | Компіляція TypeScript у JavaScript |
| `npm start` | Запуск проекту |
| `npm run dev` | Запуск у режимі розробки з автоперезапуском |

## Запуск

```bash
npm run dev
```
