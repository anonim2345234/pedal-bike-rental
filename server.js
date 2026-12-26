require("dotenv").config();

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const bikesPath = path.join(__dirname, "data", "bikes.json");
const rentalsPath = path.join(__dirname, "data", "rentals.json");

app.use(express.json());

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function saveJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

function getBikesWithAvailability() {
  const bikes = readJson(bikesPath);
  const rentals = readJson(rentalsPath);

  return bikes.map((bike) => ({
    ...bike,
    isFree: bike.isFree && !rentals.some((rental) => rental.bikeId === bike.id)
  }));
}

app.use((req, res, next) => {
  console.log(`${new Date().toLocaleString("ru-RU")} ${req.method} ${req.url}`);
  next();
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.use(express.static(path.join(__dirname, "public")));

app.get("/bikes", (req, res) => {
  let bikes = getBikesWithAvailability();
  if (req.query.type) {
    bikes = bikes.filter((bike) => bike.type === req.query.type);
  }
  res.status(200).json(bikes);
});

app.get("/bikes/:id", (req, res) => {
  const bike = getBikesWithAvailability().find((item) => item.id === Number(req.params.id));
  if (!bike) {
    return res.status(404).json({ message: "Велосипед не найден" });
  }
  res.status(200).json(bike);
});

app.get("/rentals", (req, res) => {
  res.status(200).json(readJson(rentalsPath));
});

app.post("/rentals", (req, res) => {
  const { customerName, bikeId, hourCount, isWeekend = false, helmet = false } = req.body || {};

  if (typeof customerName !== "string" || customerName.trim().length < 2 || customerName.trim().length > 40) {
    return res.status(400).json({ message: "Имя должно содержать от 2 до 40 символов" });
  }

  if (!Number.isInteger(bikeId) || bikeId < 1) {
    return res.status(400).json({ message: "bikeId должен быть целым положительным числом" });
  }

  if (!Number.isInteger(hourCount) || hourCount < 1 || hourCount > 8) {
    return res.status(400).json({ message: "hourCount должен быть целым числом от 1 до 8" });
  }

  if (typeof isWeekend !== "boolean" || typeof helmet !== "boolean") {
    return res.status(400).json({ message: "isWeekend и helmet должны иметь значение true или false" });
  }

  const bikes = readJson(bikesPath);
  const bike = bikes.find((item) => item.id === bikeId);

  if (!bike) {
    return res.status(404).json({ message: "Велосипед не найден" });
  }

  const rentals = readJson(rentalsPath);
  if (!bike.isFree || rentals.some((rental) => rental.bikeId === bikeId)) {
    return res.status(409).json({ message: "Велосипед уже занят" });
  }

  let totalPrice = bike.price * hourCount;
  if (hourCount >= 4) {
    totalPrice *= 0.8;
  } else if (hourCount >= 2) {
    totalPrice *= 0.9;
  }
  if (helmet) totalPrice += 50;
  if (isWeekend) totalPrice += 100;
  totalPrice = Math.round(totalPrice);

  const rental = {
    id: rentals.length ? Math.max(...rentals.map((item) => item.id)) + 1 : 1,
    customerName: customerName.trim(),
    bikeId,
    bikeName: bike.name,
    hourCount,
    isWeekend,
    helmet,
    totalPrice
  };

  rentals.push(rental);
  saveJson(rentalsPath, rentals);
  res.status(201).json(rental);
});

app.use((req, res) => {
  res.status(404).json({ message: "Маршрут не найден" });
});

app.use((err, req, res, next) => {
  console.error(err.message);
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Некорректный JSON" });
  }
  res.status(500).json({ message: "Внутренняя ошибка сервера" });
});

app.listen(PORT, () => {
  console.log(`Сервер «Педаль» запущен: http://localhost:${PORT}`);
});
