const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const bikesPath = path.join(__dirname, "data", "bikes.json");

const server = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/") {
    const page = fs.readFileSync(path.join(__dirname, "public", "index.html"));
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(page);
  }

  if (req.method === "GET" && req.url === "/bikes") {
    const bikes = fs.readFileSync(bikesPath, "utf8");
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(bikes);
  }

  if (req.url === "/bikes") {
    res.writeHead(405, { "Content-Type": "application/json; charset=utf-8" });
    return res.end(JSON.stringify({ message: "Метод не поддерживается" }));
  }

  res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ message: "Маршрут не найден" }));
});

server.listen(PORT, () => {
  console.log(`HTTP-сервер запущен: http://localhost:${PORT}`);
});
