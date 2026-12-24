// Hinh cam lai mach coi qua S8050. Chay: NODE_PATH=$(npm root -g) node docs/nguon-hinh/ve_coi_s8050.js -> docs/hinh/coi-s8050.png
const path = require("path"); const { chromium } = require("playwright");
const F = "Arial, Helvetica, sans-serif", DO = "#d32f2f", DEN = "#263238", CAM = "#ef6c00", TIM = "#7b1fa2";
let s = ""; const add = (t) => (s += t);
const txt = (x, y, t, o = {}) => add(`<text x="${x}" y="${y}" font-family="${F}" font-size="${o.size || 17}" fill="${o.color || "#1f2a37"}" ${o.bold ? 'font-weight="bold"' : ""} text-anchor="${o.anchor || "start"}">${t}</text>`);
const rect = (x, y, w, h, f, o = {}) => add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx || 0}" fill="${f}" stroke="${o.stroke || "none"}" stroke-width="1.5"/>`);
const day = (d, m, w = 7) => add(`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w + 4}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`);
const cham = (x, y, m) => add(`<circle cx="${x}" cy="${y}" r="8" fill="${m}" stroke="#fff" stroke-width="2"/>`);
txt(560, 42, "CẮM LẠI CÒI QUA S8050", { size: 26, bold: true, anchor: "middle" });
txt(560, 70, "Rút USB trước khi cắm. Mặt phẳng có chữ của S8050 quay về phía bạn.", { color: "#555", anchor: "middle" });
// breadboard: moi cot 5 lo thong nhau
const X = (c) => 300 + c * 60, Y = (h) => 330 + h * 42;
rect(200, 290, 560, 230, "#f1f0ea", { rx: 8, stroke: "#c9c6bb" });
for (let c = -1; c <= 7; c++) { const ten = { 1: 1, 2: 1, 3: 1, 6: 1 }[c]; if (ten) rect(X(c) - 15, Y(0) - 16, 30, 4 * 42 + 32, "#fff3c4", { rx: 8, stroke: "#e0b83a" }); for (let h = 0; h < 5; h++) rect(X(c) - 6, Y(h) - 6, 12, 12, "#55524a", { rx: 2 }); }
// S8050
const xs = [X(1), X(2), X(3)];
xs.forEach((x) => add(`<path d="M${x} 215V${Y(0)}" stroke="#9e9e9e" stroke-width="5"/>`));
rect(X(1) - 32, 118, 184, 100, "#1f1f1f", { rx: 8 }); txt(X(2), 165, "S8050", { size: 24, bold: true, color: "#fff", anchor: "middle" }); txt(X(2), 188, "mặt phẳng", { size: 14, color: "#ccc", anchor: "middle" });
["E", "B", "C"].forEach((t, i) => txt(xs[i] + 11, 262, t, { size: 22, bold: true, color: DO }));
// tro 1k: B -> cot 6
add(`<path d="M${X(2)} ${Y(2)}H${X(6)}" stroke="#fff" stroke-width="8"/><path d="M${X(2)} ${Y(2)}H${X(6)}" stroke="#9e9e9e" stroke-width="4"/>`);
rect(X(4) - 25, Y(2) - 13, 110, 26, "#e8cfa0", { rx: 9, stroke: "#8d6e4a" }); ["#8d4b2b", "#111", DO, "#c9a227"].forEach((m, i) => rect(X(4) - 8 + i * 20 + (i == 3 ? 10 : 0), Y(2) - 13, 9, 26, m));
txt(X(4) + 30, Y(2) - 22, "trở 1k", { bold: true, anchor: "middle" }); cham(X(2), Y(2), "#777"); cham(X(6), Y(2), "#777");
// E -> ray -
day(`M${X(1)} ${Y(4)}V570H190`, DEN); cham(X(1), Y(4), DEN); rect(50, 548, 140, 44, "#1565c0", { rx: 6 }); txt(120, 577, "RAY − (xanh)", { bold: true, color: "#fff", anchor: "middle", size: 16 });
// D23
day(`M${X(6)} ${Y(4)}V590H700`, TIM); cham(X(6), Y(4), TIM); rect(700, 568, 170, 44, "#1c2733", { rx: 6 }); txt(785, 597, "D23 của ESP32", { bold: true, color: "#fff", anchor: "middle", size: 16 });
// coi
add(`<circle cx="930" cy="240" r="58" fill="#1b1b1b"/><circle cx="930" cy="240" r="10" fill="#666"/>`); txt(930, 322, "CÒI", { size: 20, bold: true, anchor: "middle" });
txt(898, 223, "−", { size: 28, bold: true, color: "#fff", anchor: "middle" }); txt(962, 223, "+", { size: 28, bold: true, color: "#fff", anchor: "middle" });
day(`M${X(3)} ${Y(1)}H820V240H872`, CAM); cham(X(3), Y(1), CAM); cham(872, 240, CAM);
day("M988 240H1040V130H990", DO); cham(988, 240, DO); rect(850, 108, 140, 44, "#1c2733", { rx: 6 }); txt(920, 137, "VIN (5V)", { bold: true, color: "#fff", anchor: "middle", size: 16 });
txt(50, 655, "• Mỗi khung vàng là 1 hàng 5 lỗ thông nhau. E, B, C phải nằm ở 3 hàng khác nhau.");
txt(50, 685, "• Trở 1k: nâu, đen, đỏ. Cắt chân ngắn, đừng để chạm E hoặc C.");
txt(50, 715, "• Thử nhanh: rút đầu dây tím khỏi D23, cắm sang 3V3. Còi phải kêu ngay. Xong trả lại D23.", { bold: true });
(async () => { const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2 }); await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1100" height="745"><rect width="1100" height="745" fill="#fff"/>${s}</svg></body>`); await p.locator("svg").screenshot({ path: path.join(__dirname, "../hinh/coi-s8050.png") }); await b.close(); })();
