// Hinh sua ray + board 2 va noi relay. Chay: NODE_PATH=$(npm root -g) node docs/nguon-hinh/ve_ray_board2.js -> docs/hinh/sua-ray-board2.png
const path = require("path"); const { chromium } = require("playwright");
const F = "Arial, Helvetica, sans-serif", DO = "#d32f2f", DEN = "#263238", NG = "#00897b", HO = "#d81b60";
let s = ""; const add = (t) => (s += t);
const txt = (x, y, t, o = {}) => add(`<text x="${x}" y="${y}" font-family="${F}" font-size="${o.size || 16}" fill="${o.color || "#1f2a37"}" ${o.bold ? 'font-weight="bold"' : ""} text-anchor="${o.anchor || "start"}">${t}</text>`);
const rect = (x, y, w, h, f, o = {}) => add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx || 0}" fill="${f}" stroke="${o.stroke || "none"}" stroke-width="${o.sw || 1.5}"/>`);
const day = (p, m, w = 7) => { const d = "M" + p.map((q) => q.join(" ")).join("L"); add(`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w + 4}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${m}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`); for (const q of [p[0], p[p.length - 1]]) add(`<circle cx="${q[0]}" cy="${q[1]}" r="8" fill="${m}" stroke="#fff" stroke-width="2"/>`); };
const so = (x, y, n) => { add(`<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${DO}" stroke-width="3"/>`); txt(x, y + 7, n, { size: 20, bold: true, color: DO, anchor: "middle" }); };
const X = (i) => 230 + i * 30, W = 1240;
txt(W / 2, 40, "SỬA RAY + CỦA BOARD 2 VÀ NỐI RELAY", { size: 26, bold: true, anchor: "middle" });
txt(W / 2, 68, "Rút USB và adapter trước khi cắm. Cổng USB của ESP32 quay sang trái.", { color: "#555", anchor: "middle" });
const lo = (y, n = 28) => { for (let i = 0; i < n; i++) rect(X(i) - 5, y - 5, 10, 10, "#55524a", { rx: 2 }); };
const ray = (y, m, k, nhan) => { add(`<line x1="205" y1="${y + k}" x2="1060" y2="${y + k}" stroke="${m}" stroke-width="3"/>`); lo(y); txt(188, y + 8, nhan, { size: 24, bold: true, color: m, anchor: "middle" }); };
// board 1
rect(165, 95, 915, 215, "#f1f0ea", { rx: 8, stroke: "#c9c6bb" });
ray(125, DO, -15, "+"); ray(155, "#1565c0", 15, "−"); [205, 235, 265, 290].forEach((y) => lo(y)); txt(1070, 200, "BOARD 1", { bold: true, color: "#8a877d", anchor: "end", size: 15 });
// board 2
rect(165, 420, 915, 215, "#f1f0ea", { rx: 8, stroke: "#c9c6bb" });
[440, 470, 500, 530].forEach((y) => lo(y)); ray(580, DO, -15, "+"); ray(610, "#1565c0", 15, "−"); txt(1070, 555, "BOARD 2", { bold: true, color: "#8a877d", anchor: "end", size: 15 });
// hang VIN, GND, RX2
rect(X(1) - 12, 192, 24, 110, "none", { rx: 7, stroke: "#e0a800", sw: 4 }); rect(X(6) - 12, 457, 24, 85, "none", { rx: 7, stroke: "#e0a800", sw: 4 });
// ESP32
rect(X(0) + 5, 285, 15.4 * 30, 165, "#1c2833", { rx: 8 }); rect(X(0) - 25, 340, 40, 55, "#b0b0b0", { rx: 4, stroke: "#777" }); txt(X(0) - 5, 372, "USB", { size: 12, bold: true, anchor: "middle" });
txt(X(8), 375, "ESP32", { size: 24, bold: true, color: "#fff", anchor: "middle" });
[["VIN", 1], ["GND", 2], ["D13", 3]].forEach(([t, i]) => { add(`<circle cx="${X(i)}" cy="298" r="5" fill="#d4af37"/>`); txt(X(i), 321, t, { size: 11, bold: true, color: "#fff", anchor: "middle" }); });
[["3V3", 1], ["GND", 2], ["D15", 3], ["D2", 4], ["D4", 5], ["RX2", 6], ["TX2", 7]].forEach(([t, i]) => { add(`<circle cx="${X(i)}" cy="438" r="5" fill="#d4af37"/>`); txt(X(i), 424, t, { size: 11, bold: true, color: t == "RX2" ? "#ffd54f" : "#fff", anchor: "middle" }); });
// day cu ESP32 -> ray
day([[X(1), 205], [X(1), 125]], DO, 5); day([[X(2), 205], [X(2), 155]], DEN, 5); day([[X(2), 500], [X(2), 610]], DEN, 5);
// 1: day moi VIN -> ray + board 2
day([[X(1), 235], [110, 235], [110, 540], [X(0), 540], [X(0), 580]], DO, 10); so(110, 385, 1); txt(90, 170, "DÂY MỚI", { size: 17, bold: true, color: DO, anchor: "middle" }); txt(90, 192, "VIN → ray +", { size: 14, bold: true, color: DO, anchor: "middle" });
// 2: day do cu noi 2 ray, bo
add(`<path d="M${X(27)} 125H1130V580H${X(27)}" fill="none" stroke="${DO}" stroke-width="5" stroke-dasharray="10 9" opacity=".55"/><path d="M1108 330l44 44M1152 330l-44 44" stroke="#111" stroke-width="7" stroke-linecap="round"/>`); so(1130, 290, 2); txt(1130, 410, "Bỏ dây đỏ cũ", { size: 15, bold: true, anchor: "middle" });
day([[X(26), 155], [1185, 155], [1185, 610], [X(26), 610]], DEN, 5); txt(1200, 650, "Dây đen giữ nguyên", { size: 14, bold: true, anchor: "end" });
// relay
const RY = 735; rect(300, RY, 470, 150, "#a93226", { rx: 10 }); rect(335, RY + 10, 210, 42, "#1565c0", { rx: 4 }); rect(430, RY + 70, 170, 65, "#1e88e5", { rx: 4 }); txt(515, RY + 110, "RELAY", { size: 20, bold: true, color: "#fff", anchor: "middle" });
[["DC+", 370], ["DC−", 440], ["IN", 510]].forEach(([t, x]) => txt(x, RY + 38, t, { size: 16, bold: true, color: "#fff", anchor: "middle" }));
day([[X(4), 580], [X(4), 690], [370, 690], [370, RY + 6]], DO); so(X(4), 655, 3); day([[X(7), 610], [440, RY + 6]], DEN);
day([[X(6), 500], [X(6), 548], [X(9.5), 548], [X(9.5), 690], [510, 690], [510, RY + 6]], NG); txt(X(9.5) + 14, 672, "IN → RX2", { bold: true, color: NG });
// jumper
["H", "", "L"].forEach((t, i) => { add(`<circle cx="${650 + i * 32}" cy="${RY + 38}" r="6" fill="#ffd54f"/>`); if (t) txt(650 + i * 32, RY + 22, t, { bold: true, color: "#fff", anchor: "middle" }); }); rect(670, RY + 27, 56, 23, "#111", { rx: 5 }); txt(698, RY + 44, "jumper", { size: 12, bold: true, color: "#fff", anchor: "middle" }); so(745, RY + 38, 4);
rect(340, RY + 82, 34, 18, "#69f0ae", { rx: 3 }); txt(357, RY + 122, "PWR", { size: 14, bold: true, color: "#fff", anchor: "middle" });
// coi
day([[X(1), 265], [60, 265], [60, 705]], HO, 5); txt(45, 735, "Còi (+) giữ nguyên ở VIN", { size: 14, bold: true, color: HO });
// chu thich
[["1", "Dây mới: hàng VIN → ray + board 2."], ["2", "Rút bỏ dây đỏ cũ nối 2 ray +."], ["3", "DC+ của relay về ray + board 2."], ["4", "Jumper nối chân giữa với chân L."]].forEach(([n, t], i) => { so(830, 728 + i * 42, n); txt(858, 734 + i * 42, t, { bold: true, size: 16 }); });
txt(W / 2, 925, "Cắm USB: đèn PWR trên relay sáng là ray + board 2 đã có điện. Vị trí PWR và jumper có thể khác hình, đọc chữ in trên module.", { size: 16, bold: true, anchor: "middle" });
(async () => { const b = await chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2 }); await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="950"><rect width="${W}" height="950" fill="#fff"/>${s}</svg></body>`); await p.locator("svg").screenshot({ path: path.join(__dirname, "../hinh/sua-ray-board2.png") }); await b.close(); })();
