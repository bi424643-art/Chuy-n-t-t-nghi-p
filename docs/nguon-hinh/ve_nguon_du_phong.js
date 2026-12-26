// Hai nguon 5V (LM2596 va sac du phong) qua 2 diode 1N5822. Chay: NODE_PATH=$(npm root -g) node docs/nguon-hinh/ve_nguon_du_phong.js -> docs/hinh/nguon-du-phong.png
const path = require("path"); const { chromium } = require("playwright");
const F = "Arial, Helvetica, sans-serif", DO = "#d32f2f", DEN = "#263238", CAM = "#ef6c00", TIM = "#7b1fa2";
let s = ""; const add = (t) => (s += t);
const txt = (x, y, t, o = {}) => add(`<text x="${x}" y="${y}" font-family="${F}" font-size="${o.size || 17}" fill="${o.color || "#1f2a37"}" ${o.bold ? 'font-weight="bold"' : ""} text-anchor="${o.anchor || "start"}">${t}</text>`);
const rect = (x, y, w, h, f, o = {}) => add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx || 0}" fill="${f}" stroke="${o.stroke || "none"}" stroke-width="1.5"/>`);
const day = (d, m, w = 7) => add(`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w + 4}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`);
const cham = (x, y, m) => add(`<circle cx="${x}" cy="${y}" r="8" fill="${m}" stroke="#fff" stroke-width="2"/>`);
txt(600, 42, "NỐI DÂY 2 NGUỒN 5V: LM2596 + SẠC DỰ PHÒNG", { size: 26, bold: true, anchor: "middle" });
txt(600, 70, "Rút hết điện trước khi nối", { color: "#555", anchor: "middle" });
// ray
rect(785, 125, 36, 415, "#ffcdd2", { rx: 6, stroke: DO }); txt(803, 116, "RAY + (5V)", { bold: true, color: DO, anchor: "middle" });
rect(885, 205, 36, 445, "#cfd8dc", { rx: 6, stroke: DEN }); txt(903, 676, "RAY −", { bold: true, color: DEN, anchor: "middle" });
// adapter -> LM2596
rect(40, 145, 180, 90, "#1c2733", { rx: 8 }); txt(130, 185, "ADAPTER 12V", { bold: true, color: "#fff", anchor: "middle", size: 19 }); txt(130, 212, "(điện nhà)", { color: "#cfd8dc", anchor: "middle", size: 15 });
rect(320, 125, 200, 130, "#1565c0", { rx: 8 }); txt(420, 160, "LM2596", { bold: true, color: "#fff", anchor: "middle", size: 21 });
txt(332, 185, "IN+", { bold: true, color: "#fff", size: 15 }); txt(332, 228, "IN−", { bold: true, color: "#fff", size: 15 });
txt(510, 185, "OUT+", { bold: true, color: "#fff", size: 15, anchor: "end" }); txt(510, 228, "OUT−", { bold: true, color: "#fff", size: 15, anchor: "end" });
day("M220 180H320", DO); day("M220 222H320", DEN);
txt(130, 262, "van, quạt vẫn lấy 12V", { size: 15, anchor: "middle", color: "#555" }); txt(130, 282, "ở đây như cũ", { size: 15, anchor: "middle", color: "#555" });
// sac du phong
rect(250, 385, 270, 125, "#2e7d32", { rx: 14 }); txt(355, 432, "SẠC DỰ PHÒNG", { bold: true, color: "#fff", anchor: "middle", size: 20 }); txt(355, 460, "dây USB cắt ra 2 đầu", { color: "#fff", anchor: "middle", size: 15 });
txt(510, 425, "đỏ +", { bold: true, color: "#fff", size: 15, anchor: "end" }); txt(510, 485, "đen −", { bold: true, color: "#fff", size: 15, anchor: "end" });
// am: di vong duoi ray +
day("M520 222H570V600H903", DEN); day("M520 480H570", DEN); cham(570, 480, DEN); cham(903, 600, DEN);
// duong qua diode
const diode = (y, ten) => { day(`M520 ${y}H803`, DO); rect(630, y - 17, 96, 34, "#212121", { rx: 5 }); rect(700, y - 17, 13, 34, "#eceff1"); txt(678, y - 28, ten, { bold: true, anchor: "middle" }); cham(803, y, DO); };
diode(180, "1N5822 số 1"); diode(420, "1N5822 số 2");
txt(678, 226, "vạch trắng", { size: 15, anchor: "middle", color: DO, bold: true }); txt(678, 245, "về phía RAY +", { size: 15, anchor: "middle", color: DO, bold: true });
txt(678, 466, "vạch trắng", { size: 15, anchor: "middle", color: DO, bold: true }); txt(678, 485, "về phía RAY +", { size: 15, anchor: "middle", color: DO, bold: true });
// ESP32
rect(1000, 125, 160, 400, "#1c2733", { rx: 10 }); txt(1080, 330, "ESP32", { bold: true, color: "#fff", anchor: "middle", size: 26 });
txt(1014, 166, "VIN", { bold: true, color: "#fff", size: 17 }); txt(1014, 266, "GND", { bold: true, color: "#fff", size: 17 });
day("M803 160H1000", DO); cham(803, 160, DO); day("M903 260H1000", DEN); cham(903, 260, DEN);
rect(1040, 505, 80, 40, "#b0bec5", { rx: 4, stroke: "#546e7a" }); txt(1080, 531, "USB", { bold: true, anchor: "middle", size: 16 });
add(`<path d="M1050 556L1110 606M1110 556L1050 606" stroke="${DO}" stroke-width="8" stroke-linecap="round"/>`);
txt(1080, 634, "ĐỂ TRỐNG", { bold: true, color: DO, anchor: "middle" }); txt(1080, 656, "khi đang chạy", { color: DO, anchor: "middle", size: 15 });
txt(40, 725, "• Còn điện nhà: LM2596 nuôi mạch. Cúp điện: sạc dự phòng nuôi tiếp, van tự khóa, quạt dừng.");
txt(40, 755, "• Sạc dự phòng hết pin hoặc bị rút: LM2596 vẫn nuôi mạch bình thường.");
txt(40, 785, "• Trên RAY + không còn dây nào đi thẳng từ OUT+ hoặc sạc dự phòng: cả 2 đều phải qua diode.", { bold: true });
txt(40, 815, "• Muốn nạp code: rút adapter VÀ sạc dự phòng trước, rồi mới cắm USB máy tính vào ESP32.", { bold: true, color: DO });
(async () => { const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2 }); await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1200" height="840"><rect width="1200" height="840" fill="#fff"/>${s}</svg></body>`); await p.locator("svg").screenshot({ path: path.join(__dirname, "../hinh/nguon-du-phong.png") }); await b.close(); })();
