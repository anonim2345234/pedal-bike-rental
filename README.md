# Педаль — прокат велосипедов

Одностраничный сайт проката велосипедов и сервер для оформления заявок.

## Запуск

Установите Node.js, откройте терминал в папке проекта и выполните:

```bash
npm install
npm start
```

Откройте http://localhost:3000.

Для запуска короткой версии на модуле `http`:

```bash
npm run start:http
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

## Правила проката

- Время аренды — от 1 до 8 часов.
- 1 час — без скидки.
- 2–3 часа — скидка 10%.
- 4–8 часов — скидка 20%.
- Выходной день — дополнительно 100 ₽.
- Шлем — дополнительно 50 ₽.

## Маршруты Express

| Метод | Адрес | Результат |
|---|---|---|
| GET | `/` | Главная страница |
| GET | `/bikes` | Список велосипедов |
| GET | `/bikes?type=mountain` | Фильтр по типу |
| GET | `/bikes/:id` | Велосипед по ID |
| POST | `/rentals` | Создание заявки |
| GET | `/rentals` | Список заявок |

Заявки сохраняются в `data/rentals.json`. Данные велосипедов находятся в `data/bikes.json`.

## Проверка запросов

Запросы находятся в файле `requests.http`. Их можно выполнять в Visual Studio Code с расширением REST Client.
