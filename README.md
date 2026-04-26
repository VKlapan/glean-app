# Glean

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
