# Педаль — учебный сервер проката велосипедов

Учебный проект для контрольной работы по Git, Node.js и Express. Реализован вариант 1 (базовый).

## Возможности

- Главная страница проката с каталогом велосипедов.
- Фильтрация велосипедов по типу: `city`, `mountain`, `kids`.
- Просмотр велосипеда по ID.
- Создание заявки на прокат.
- Проверка входных данных и занятости велосипеда.
- Расчёт стоимости: 1 час — базовая цена; 2–3 часа — скидка 10%; 4–8 часов — скидка 20%; шлем — 50 ₽; выходной день — 100 ₽.
- Сохранение заявок в `data/rentals.json`.
- Просмотр всех заявок.
- Логирование запросов, обработка ошибок 404, 400 и 500.
- Отдельная короткая версия сервера на встроенном модуле `http`.

## Установка и запуск

Нужен установленный Node.js.

```bash
npm install
npm start
```

Откройте в браузере: http://localhost:3000

Для автоматического перезапуска при изменении файлов:

```bash
npm run dev
```

Короткая версия на встроенном `http` запускается отдельно:

```bash
npm run start:http
```

Остановить сервер: `Ctrl + C`.

## API

| Метод | Адрес | Назначение |
|---|---|---|
| GET | `/` | Главная страница |
| GET | `/bikes` | Все велосипеды |
| GET | `/bikes?type=mountain` | Фильтр по типу |
| GET | `/bikes/:id` | Велосипед по ID |
| POST | `/rentals` | Создать заявку |
| GET | `/rentals` | Получить все заявки |

### Пример POST /rentals

```json
{
  "customerName": "Иван",
  "bikeId": 1,
  "hourCount": 4,
  "isWeekend": false,
  "helmet": true
}
```

Поля `customerName`, `bikeId` и `hourCount` обязательны. `hourCount` — целое число от 1 до 8. Поля `isWeekend` и `helmet` принимают `true` или `false`.

Успешное создание возвращает статус `201`. Ошибки проверки возвращают `400`, отсутствующий велосипед — `404`, занятый велосипед — `409`.

## Проверка запросов

Откройте `requests.http` в VS Code с расширением REST Client. Выполняйте запросы по очереди. После успешного POST проверьте `GET /rentals` и файл `data/rentals.json`.

Чтобы начать проверку с пустого списка заявок, остановите сервер и замените содержимое `data/rentals.json` на:

```json
[]
```

## Структура проекта

```text
pedal-bike-rental/
├── data/
│   ├── bikes.json
│   └── rentals.json
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── .gitignore
├── package.json
├── requests.http
├── server-http.js
├── server.js
└── README.md
```

## Git и GitHub

Создайте пустой репозиторий на GitHub, затем в терминале из папки проекта выполните команды ниже. Замените адрес на URL своего репозитория.

```bash
git init
git add .
git commit -m "Создана структура проекта и README"
git branch -M main
git remote add origin https://github.com/ВАШ_ЛОГИН/pedal-bike-rental.git
git push -u origin main
```

Чтобы история содержала не менее 6 осмысленных коммитов, удобно выполнять работу по этапам:

1. `git add package.json .gitignore README.md` и `git commit -m "Подготовлена структура проекта"`
2. `git add data` и `git commit -m "Добавлены данные велосипедов и заявок"`
3. `git add server-http.js` и `git commit -m "Добавлен сервер на модуле http"`
4. `git add server.js` и `git commit -m "Добавлен API на Express"`
5. `git add public` и `git commit -m "Добавлен интерфейс проката"`
6. `git add requests.http README.md` и `git commit -m "Добавлены запросы для проверки и документация"`

После первого коммита отправьте ветку на GitHub командами `git branch -M main`, `git remote add origin URL_РЕПОЗИТОРИЯ` и `git push -u origin main`. После следующих коммитов используйте `git push`.

Проверить историю:

```bash
git log --oneline
```
