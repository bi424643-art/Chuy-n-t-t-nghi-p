// Ve so do noi day 12V: giac DC, moi noi, L298N + quat, LM2596, relay + van.
// Chay: NODE_PATH=$(npm root -g) node docs/nguon-hinh/ve_day_12v.js -> docs/hinh/noi-day-12v.png
const path = require("path");
const { chromium } = require("playwright");
const DO = "#d32f2f", DEN = "#263238", CAM = "#ef6c00", XAM = "#757575", NGOC = "#00897b";
let s = "";
const add = (t) => { s += t; };
const txt = (x, y, t, o = {}) => add(`<text x="${x}" y="${y}" font-size="${o.size || 13}" fill="${o.color || "#1f2a37"}"${o.bold ? ' font-weight="bold"' : ""} text-anchor="${o.anchor || "start"}">${t}</text>`);
const rect = (x, y, w, h, f, o = {}) => add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 6}" fill="${f}" stroke="${o.stroke || "#00000066"}"/>`);
const cham = (x, y) => add(`<circle cx="${x}" cy="${y}" r="5" fill="#9e9e9e" stroke="#424242"/>`);
function day(d, mau, w = 5) {
  const p = d.map((q, i) => (i ? "L" : "M") + q.join(",")).join(" ");
  for (const [c, k] of [["#fff", w + 4], [mau, w]]) add(`<path d="${p}" fill="none" stroke="${c}" stroke-width="${k}" stroke-linejoin="round"/>`);
}
// hop co chan trai / phai: [ten, y]
function hop(x, y, w, h, nen, ten, phu, trai, phai = []) {
  rect(x, y, w, h, nen);
  txt(x + w / 2, y + h / 2 + 2, ten, { size: 17, bold: true, color: "#fff", anchor: "middle" });
  if (phu) txt(x + w / 2, y + h / 2 + 20, phu, { size: 11.5, color: "#ffffffdd", anchor: "middle" });
  for (const [t, yy] of trai) { rect(x - 5, yy - 7, 10, 14, "#c9a227", { rx: 1 }); txt(x + 10, yy + 5, t, { bold: true, color: "#fff" }); }
  for (const [t, yy] of phai) { rect(x + w - 5, yy - 7, 10, 14, "#c9a227", { rx: 1 }); txt(x + w - 10, yy + 5, t, { bold: true, color: "#fff", anchor: "end" }); }
}
// ---- day do +12V
day([[170, 415], [220, 415], [220, 305], [270, 305]], DO);
day([[320, 335], [410, 335], [410, 655], [620, 655]], DO);
day([[320, 275], [380, 275], [380, 125], [620, 125]], DO);
day([[320, 305], [475, 305], [475, 370], [620, 370]], DO);
// ---- day den -12V
day([[170, 465], [220, 465], [220, 575], [270, 575]], DEN);
day([[320, 545], [440, 545], [440, 165], [620, 165]], DEN);
day([[320, 575], [475, 575], [475, 440], [620, 440]], DEN);
day([[320, 605], [380, 605], [380, 870], [620, 870]], DEN);
// ---- NO -> van, quat, 5V, tin hieu relay
day([[620, 695], [590, 695], [590, 800], [620, 800]], CAM);
day([[840, 125], [975, 125]], DO); day([[840, 165], [975, 165]], DEN);
day([[840, 370], [980, 370]], DO, 4); day([[840, 440], [980, 440]], DEN, 4);
day([[840, 615], [980, 615]], DO, 4); day([[840, 655], [980, 655]], DEN, 4); day([[840, 695], [980, 695]], NGOC, 4);

// ---- giac DC
rect(40, 380, 130, 120, "#212121");
txt(98, 436, "Giắc DC cái", { size: 14, bold: true, color: "#fff", anchor: "middle" });
txt(98, 454, "cắm adapter 12V", { size: 11, color: "#ffffffcc", anchor: "middle" });
rect(140, 401, 30, 28, "#ff5a43", { rx: 3 }); txt(155, 421, "+", { size: 18, bold: true, color: "#fff", anchor: "middle" });
rect(140, 451, 30, 28, "#000", { rx: 3, stroke: "#777" }); txt(155, 471, "−", { size: 18, bold: true, color: "#fff", anchor: "middle" });
txt(40, 522, "Nút đỏ = +12V", { color: DO, bold: true }); txt(40, 541, "Nút đen = −12V", { bold: true });

// ---- moi noi
rect(270, 250, 50, 110, "#ffcdd2", { stroke: DO }); txt(295, 312, "+", { size: 26, bold: true, color: DO, anchor: "middle" });
txt(262, 222, "MỐI NỐI +12V", { bold: true, color: DO, anchor: "middle" }); txt(262, 239, "(4 đầu dây)", { size: 11.5, anchor: "middle" });
rect(270, 520, 50, 110, "#cfd8dc", { stroke: DEN }); txt(295, 583, "−", { size: 26, bold: true, anchor: "middle" });
txt(262, 652, "MỐI NỐI −12V", { bold: true, anchor: "middle" }); txt(262, 669, "(4 đầu dây)", { size: 11.5, anchor: "middle" });

// ---- thiet bi
hop(620, 90, 220, 150, "#b71c1c", "L298N", "", [["12V", 125], ["GND", 165], ["5V (bỏ trống)", 208]], [["OUT1", 125], ["OUT2", 165]]);
add(`<circle cx="1020" cy="145" r="48" fill="#455a64" stroke="#263238"/>`);
txt(1020, 143, "QUẠT", { size: 15, bold: true, color: "#fff", anchor: "middle" }); txt(1020, 160, "12V", { size: 12, color: "#fff", anchor: "middle" });
txt(905, 115, "dây đỏ", { size: 11.5, anchor: "middle" }); txt(905, 184, "dây đen", { size: 11.5, anchor: "middle" });

hop(620, 340, 220, 130, "#1565c0", "LM2596", "chỉnh ra 5,0 V trước", [["IN+", 370], ["IN−", 440]], [["OUT+", 370], ["OUT−", 440]]);
// dat chung di qua LM2596
add(`<path d="M668,440 L782,440" stroke="#fff" stroke-width="2.5" stroke-dasharray="6 4"/>`);
txt(730, 490, "IN− và OUT− thông nhau sẵn trong mạch", { size: 12, bold: true, anchor: "middle" });
txt(910, 462, "dây đất chung", { size: 12, bold: true, anchor: "middle" });
rect(980, 345, 210, 120, "#f1f0ea", { stroke: "#a9a69b" });
txt(995, 375, "Ray + (5V)", { bold: true, color: DO }); txt(995, 445, "Ray −", { bold: true }); txt(1085, 411, "BREADBOARD", { bold: true, color: "#8a877d", anchor: "middle" });

hop(620, 590, 220, 130, "#1f5fae", "RELAY", "đọc theo chữ in", [["NC (trống)", 615], ["COM", 655], ["NO", 695]], [["DC+", 615], ["DC−", 655], ["IN", 695]]);
rect(980, 590, 210, 130, "#f1f0ea", { stroke: "#a9a69b" });
txt(995, 620, "Ray + (5V)", { bold: true, color: DO }); txt(995, 660, "Ray −", { bold: true }); txt(995, 700, "RX2 của ESP32 (cột 56)", { bold: true, color: NGOC });

hop(620, 780, 220, 110, "#37474f", "VAN ĐIỆN TỪ", "12V thường đóng", [["dây 1", 800], ["dây 2", 870]]);

// ---- tu 470 uF
add(`<path d="M545,399 L558,399 L558,370 M545,411 L558,411 L558,440" fill="none" stroke="${XAM}" stroke-width="3"/>`);
cham(558, 370); cham(558, 440);
rect(495, 391, 50, 28, "#1a237e", { rx: 4 }); rect(495, 410, 50, 9, "#cfd8dc", { rx: 2 }); txt(520, 418, "−   −", { size: 10, bold: true, anchor: "middle" });
txt(546, 389, "+", { size: 14, bold: true, color: DO, anchor: "middle" });
txt(612, 354, "Tụ hóa 470 µF 25V", { size: 12, bold: true, anchor: "end" });
// ---- diode
add(`<path d="M590,800 L590,870" stroke="${XAM}" stroke-width="3"/>`); cham(590, 800); cham(590, 870);
rect(581, 817, 18, 36, "#212121", { rx: 3 }); rect(581, 821, 18, 7, "#fff", { rx: 0 });
txt(572, 826, "vạch trắng ở phía NO", { size: 12, bold: true, anchor: "end" }); txt(572, 844, "Diode 1N4007", { size: 12, bold: true, anchor: "end" });

[
  "• Rút adapter ra khỏi ổ điện rồi mới nối dây. Chỗ hai dây cắt ngang nhau trong hình là KHÔNG nối với nhau.",
  "• Mỗi mối nối gồm 4 đầu dây: xoắn lại, hàn thiếc, bọc băng keo điện (hoặc dùng cút nối 5 lỗ). Mối + và mối − không được chạm nhau.",
  "• L298N chung đất với ESP32 qua LM2596 (IN− → OUT− → ray −), nên dây OUT− phải hàn chắc và cắm sâu, không được lỏng.",
  "• Thứ tự lỗ trên mạch của bạn có thể khác hình, luôn nối theo chữ in trên mạch. Không đưa dây 12V vào breadboard.",
].forEach((t, i) => txt(40, 932 + i * 24, t, { size: 14.5 }));

const W = 1240, H = 1024;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Arial, Helvetica, sans-serif"><rect width="${W}" height="${H}" fill="#fff"/><text x="${W / 2}" y="42" font-size="24" font-weight="bold" fill="#1f2a37" text-anchor="middle">SƠ ĐỒ NỐI DÂY NGUỒN 12V</text>${s}</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: W, height: H } });
  await p.setContent(`<body style="margin:0">${svg}</body>`);
  await p.locator("svg").screenshot({ path: path.join(__dirname, "..", "hinh", "noi-day-12v.png") });
  await b.close();
})();
