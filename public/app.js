const bikeList = document.querySelector("#bikeList");
const bikeSelect = document.querySelector("#bikeSelect");
const typeFilter = document.querySelector("#typeFilter");
const rentalForm = document.querySelector("#rentalForm");
const message = document.querySelector("#message");

async function loadBikes() {
  const type = typeFilter.value;
  const response = await fetch(type ? `/bikes?type=${type}` : "/bikes");
  const bikes = await response.json();

  bikeList.innerHTML = "";
  bikeSelect.innerHTML = "";

  bikes.forEach((bike) => {
    const card = document.createElement("article");
    card.className = "bike-card";
    card.innerHTML = `
      <span class="status ${bike.isFree ? "" : "busy"}">${bike.isFree ? "Свободен" : "Занят"}</span>
      <h3>${bike.name}</h3>
      <p>${bike.type === "city" ? "Для городских поездок" : bike.type === "mountain" ? "Для активных маршрутов" : "Для юных велосипедистов"}</p>
      <div class="price">${bike.price} ₽ <small>/ час</small></div>
    `;
    bikeList.append(card);

    const option = document.createElement("option");
    option.value = bike.id;
    option.textContent = `${bike.name} — ${bike.price} ₽/час${bike.isFree ? "" : " (занят)"}`;
    option.disabled = !bike.isFree;
    bikeSelect.append(option);
  });
}

typeFilter.addEventListener("change", loadBikes);

rentalForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(rentalForm);
  const data = {
    customerName: formData.get("customerName").trim(),
    bikeId: Number(formData.get("bikeId")),
    hourCount: Number(formData.get("hourCount")),
    isWeekend: formData.has("isWeekend"),
    helmet: formData.has("helmet")
  };

  const response = await fetch("/rentals", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  const result = await response.json();

  if (response.ok) {
    message.textContent = `Заявка №${result.id} создана. Стоимость: ${result.totalPrice} ₽.`;
    rentalForm.reset();
    await loadBikes();
  } else {
    message.textContent = result.message || "Не удалось оформить заявку.";
  }
});

loadBikes().catch(() => {
  message.textContent = "Не удалось загрузить велосипеды. Проверьте, запущен ли сервер.";
});
