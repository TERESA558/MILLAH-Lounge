const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const ROOT = __dirname;
const DATA = path.join(ROOT, "data");
const ORDERS = path.join(DATA, "orders.json");

fs.mkdirSync(DATA, { recursive: true });

if (!fs.existsSync(ORDERS)) {
  fs.writeFileSync(ORDERS, "[]");
}

const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json"
};

function reply(res, code, data) {
  res.writeHead(code, {
    "Content-Type": "application/json"
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/api/orders") {
    let body = "";

    req.on("data", chunk => body += chunk);

    req.on("end", () => {
      try {
        const order = JSON.parse(body);
        const prices = {
  "Mandazi": 30,
  "Chapati": 50,
  "Pancakes": 250,
  "Spanish Omelette": 250,
  "Sausages": 100,
  "Full Breakfast": 450,
  "Kenyan Tea": 80,
  "Coffee": 150,
  "Ugali and Sukuma": 250,
  "Ugali and Beef Stew": 450,
  "Rice and Beans": 250,
  "Pilau": 400,
  "Chicken Stew and Rice": 550,
  "Beef Biryani": 650,
  "Fried Fish and Ugali": 650,
  "Nyama Choma": 900,
  "Githeri": 200,
  "Mukimo and Beef": 500,
  "Grilled Chicken": 850,
  "Fried Chicken": 650,
  "Beef Burger": 550,
  "Chips": 200,
  "Chips and Chicken": 700,
  "Pizza": 900,
  "Samosa": 80,
  "Hot Dog": 300,
  "Soda": 80,
  "Bottled Water": 50,
  "Fresh Mango Juice": 150,
  "Fresh Passion Juice": 150
};

        if (!order.customerName || !order.phone || !order.address ||
            !Array.isArray(order.items) || order.items.length === 0) {
          return reply(res, 400, { message: "Please complete your order details." });
        }

        let total = 0;

        for (const item of order.items) {
          if (!prices[item.name] ||
              !Number.isInteger(item.quantity) ||
              item.quantity < 1 || item.quantity > 100) {
            return reply(res, 400, { message: "Invalid order item." });
          }
          total += prices[item.name] * item.quantity;
        }

        const orders = JSON.parse(fs.readFileSync(ORDERS, "utf8"));
        const orderNumber = "ML-" + Date.now().toString().slice(-8);

        orders.push({
          orderNumber,
          customerName: String(order.customerName).trim(),
          phone: String(order.phone).trim(),
          address: String(order.address).trim(),
          notes: String(order.notes || "").trim(),
          items: order.items,
          total,
          status: "Received",
          createdAt: new Date().toISOString()
        });

        fs.writeFileSync(ORDERS, JSON.stringify(orders, null, 2));

        return reply(res, 201, { orderNumber });
      } catch (error) {
        return reply(res, 400, { message: "Unable to process order." });
      }
    });

    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405);
    return res.end("Method not allowed");
  }

  let urlPath;

  try {
    urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch {
    res.writeHead(400);
    return res.end("Bad request");
  }

  if (urlPath === "/") urlPath = "/index.html";

  const file = path.resolve(ROOT, "." + urlPath);

  if (!file.startsWith(ROOT + path.sep) ||
      file === path.join(ROOT, "server.js") ||
      file.startsWith(DATA + path.sep) || path.relative(ROOT, file).split(path.sep).some(part => part.startsWith("."))) {
    res.writeHead(403);
    return res.end("Forbidden");
  }

  fs.readFile(file, (err, content) => {
    if (err) {
      res.writeHead(404);
      return res.end("File not found");
    }

    res.writeHead(200, {
      "Content-Type": types[path.extname(file)] || "application/octet-stream"
    });

    if (req.method === "HEAD") return res.end();
    res.end(content);
  });
});

server.listen(PORT, "127.0.0.1", () => {
  console.log("MILLAH LOUNGE WEBSITE IS RUNNING");
  console.log("Open Firefox at http://localhost:3000");
});
