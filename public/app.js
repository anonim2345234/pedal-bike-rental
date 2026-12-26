const bikeList = document.querySelector("#bikeList");
const bikeSelect = document.querySelector("#bikeSelect");
const typeFilter = document.querySelector("#typeFilter");
const rentalForm = document.querySelector("#rentalForm");
const message = document.querySelector("#message");
const priceEstimate = document.querySelector("#priceEstimate");
const hourInput = document.querySelector("#hourCount");
const weekendInput = document.querySelector("#isWeekend");
const helmetInput = document.querySelector("#helmet");
const submitButton = document.querySelector("#submitButton");
const bikeCount = document.querySelector("#bikeCount");
let availableBikes = [];

function bikeDescription(type) {
  if (type === "city") return "Для комфортных городских поездок";
  if (type === "mountain") return "Для активных маршрутов и пересечённой местности";
  return "Для юных велосипедистов";
}

function calculatePrice(bike, hours, weekend, helmet) {
  if (!bike || !Number.isInteger(hours) || hours < 1 || hours > 8) return null;
  let total = bike.price * hours;
  if (hours >= 4) total *= 0.8;
  else if (hours >= 2) total *= 0.9;
  if (helmet) total += 50;
  if (weekend) total += 100;
  return Math.round(total);
}

function updateEstimate() {
  const selectedBike = availableBikes.find((bike) => bike.id === Number(bikeSelect.value));
  const total = calculatePrice(selectedBike, Number(hourInput.value), weekendInput.checked, helmetInput.checked);
  priceEstimate.textContent = total === null ? "—" : total + " ₽";
}

function chooseBike(id) {
  const option = Array.from(bikeSelect.options).find((item) => Number(item.value) === id);
  if (!option || option.disabled) return;
  bikeSelect.value = String(id);
  updateEstimate();
  document.querySelector("#booking").scrollIntoView({ behavior: "smooth" });
}

async function loadBikes() {
  bikeList.innerHTML = '<p class="empty-state">Загружаем велосипеды...</p>';
  try {
    const type = typeFilter.value;
    let bikes;

    if (window.location.protocol === "file:") {
      bikes = [
        { id: 1, name: "Городской Сити", type: "city", price: 150, isFree: true },
        { id: 2, name: "Городской Комфорт", type: "city", price: 200, isFree: false },
        { id: 3, name: "Горный Trail", type: "mountain", price: 250, isFree: true },
        { id: 4, name: "Горный Pro", type: "mountain", price: 250, isFree: true },
        { id: 5, name: "Детский Junior", type: "kids", price: 100, isFree: false },
        { id: 6, name: "Детский Mini", type: "kids", price: 80, isFree: true }
      ];
      if (type) bikes = bikes.filter((bike) => bike.type === type);
    } else {
      const response = await fetch(type ? "/bikes?type=" + encodeURIComponent(type) : "/bikes");
      if (!response.ok) throw new Error("Не удалось получить каталог");
      bikes = await response.json();
    }
    availableBikes = bikes;
    bikeList.innerHTML = "";
    bikeSelect.innerHTML = "";

    if (bikes.length === 0) {
      bikeList.innerHTML = '<p class="empty-state">В этой категории пока нет велосипедов.</p>';
    }

    bikes.forEach((bike) => {
      const card = document.createElement("article");
      card.className = "bike-card";
      const top = document.createElement("div");
      top.className = "bike-top";
      const icon = document.createElement("span");
      icon.className = "bike-icon";
      icon.textContent = bike.type === "city" ? "🚲" : bike.type === "mountain" ? "🚵" : "🚲";
      const status = document.createElement("span");
      status.className = "status" + (bike.isFree ? "" : " busy");
      status.textContent = bike.isFree ? "СВОБОДЕН" : "ЗАНЯТ";
      top.append(icon, status);
      const name = document.createElement("h3");
      name.textContent = bike.name;
      const description = document.createElement("p");
      description.textContent = bikeDescription(bike.type);
      const bottom = document.createElement("div");
      bottom.className = "bike-bottom";
      const price = document.createElement("div");
      price.className = "price";
      price.textContent = bike.price + " ₽";
      const perHour = document.createElement("small");
      perHour.textContent = " / час";
      price.append(perHour);
      const choose = document.createElement("button");
      choose.type = "button";
      choose.className = "choose-bike";
      choose.textContent = bike.isFree ? "Выбрать →" : "Недоступен";
      choose.disabled = !bike.isFree;
      choose.addEventListener("click", () => chooseBike(bike.id));
      bottom.append(price, choose);
      card.append(top, name, description, bottom);
      bikeList.append(card);

      const option = document.createElement("option");
      option.value = bike.id;
      option.textContent = bike.name + " — " + bike.price + " ₽/час" + (bike.isFree ? "" : " (занят)");
      option.disabled = !bike.isFree;
      bikeSelect.append(option);
    });

    const freeCount = bikes.filter((bike) => bike.isFree).length;
    bikeCount.textContent = bikes.length + " моделей · " + freeCount + " свободно";
    submitButton.disabled = freeCount === 0;
    updateEstimate();
  } catch (error) {
    bikeList.innerHTML = '<p class="error-state">Не удалось загрузить каталог. Проверьте, запущен ли сервер.</p>';
    bikeCount.textContent = "Каталог недоступен";
    submitButton.disabled = true;
    priceEstimate.textContent = "—";
  }
}

typeFilter.addEventListener("change", loadBikes);
bikeSelect.addEventListener("change", updateEstimate);
hourInput.addEventListener("input", updateEstimate);
weekendInput.addEventListener("change", updateEstimate);
helmetInput.addEventListener("change", updateEstimate);

document.querySelector("#menuToggle").addEventListener("click", () => {
  const nav = document.querySelector("#mainNav");
  const isOpen = nav.classList.toggle("open");
  document.querySelector("#menuToggle").setAttribute("aria-expanded", String(isOpen));
});
document.querySelectorAll(".main-nav a").forEach((link) => link.addEventListener("click", () => {
  document.querySelector("#mainNav").classList.remove("open");
  document.querySelector("#menuToggle").setAttribute("aria-expanded", "false");
}));

rentalForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  if (window.location.protocol === "file:") {
    message.textContent = "Для отправки заявки откройте сайт через сервер проката.";
    message.classList.add("error");
    return;
  }
  message.classList.remove("error");
  const formData = new FormData(rentalForm);
  const data = {
    customerName: String(formData.get("customerName") || "").trim(),
    bikeId: Number(formData.get("bikeId")),
    hourCount: Number(formData.get("hourCount")),
    isWeekend: formData.has("isWeekend"),
    helmet: formData.has("helmet")
  };

  if (data.customerName.length < 2 || !Number.isInteger(data.hourCount) || data.hourCount < 1 || data.hourCount > 8) {
    message.textContent = "Проверьте имя и количество часов (от 1 до 8).";
    message.classList.add("error");
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Отправляем...";
  try {
    const response = await fetch("/rentals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Не удалось оформить заявку.");
    message.textContent = "Заявка №" + result.id + " создана. Стоимость: " + result.totalPrice + " ₽.";
    rentalForm.reset();
    await loadBikes();
  } catch (error) {
    message.textContent = error.message || "Ошибка соединения с сервером.";
    message.classList.add("error");
  } finally {
    submitButton.disabled = availableBikes.every((bike) => !bike.isFree);
    submitButton.innerHTML = 'Отправить заявку <b>→</b>';
    updateEstimate();
  }
});

loadBikes();