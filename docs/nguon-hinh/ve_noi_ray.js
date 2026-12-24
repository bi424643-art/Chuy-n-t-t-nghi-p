// Hinh noi cau cho ray nguon breadboard bi ngat o giua + thu coi truc tiep.
// Chay: NODE_PATH=$(npm root -g) node docs/nguon-hinh/ve_noi_ray.js  ->  docs/hinh/noi-ray-nguon.png
const path = require("path");
const { chromium } = require("playwright");
const DO = "#d32f2f", DEN = "#263238", XANH = "#1565c0", FONT = "Arial, Helvetica, sans-serif";
let s = "";
const add = (t) => (s += t);
const txt = (x, y, t, o = {}) => add(`<text x="${x}" y="${y}" font-family="${FONT}" font-size="${o.size || 16}" fill="${o.color || "#1f2a37"}" ${o.bold ? 'font-weight="bold"' : ""} text-anchor="${o.anchor || "start"}">${t}</text>`);
const rect = (x, y, w, h, f, o = {}) => add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx || 0}" fill="${f}" stroke="${o.stroke || "none"}" stroke-width="${o.sw || 1.5}"/>`);
const day = (d, mau, w = 7) => add(`<path d="${d}" fill="none" stroke="#fff" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${mau}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
const cham = (x, y, mau) => add(`<circle cx="${x}" cy="${y}" r="7" fill="${mau}" stroke="#fff" stroke-width="2"/>`);
const so = (x, y, n) => { add(`<circle cx="${x}" cy="${y}" r="15" fill="#ffb300" stroke="#fff" stroke-width="2"/>`); txt(x, y + 6, n, { bold: true, size: 17, anchor: "middle" }); };

const XT = 70, XP = 1130, G1 = 575, G2 = 625, P = 20;   // ray trai: XT..G1, ray phai: G2..XP
const lo = (y) => { for (let x = XT + 20; x < XP - 5; x += P) if (x < G1 - 5 || x > G2 + 5) rect(x - 3.5, y - 3.5, 7, 7, "#55524a", { rx: 1 }); };
function rays(yCong, yTru, congNgoai) {
  for (const [y, m, k, dau] of [[yCong, DO, congNgoai ? -14 : -14, "+"], [yTru, XANH, 14, "−"]]) {
    add(`<path d="M${XT} ${y + k}H${G1} M${G2} ${y + k}H${XP}" stroke="${m}" stroke-width="3"/>`);
    lo(y); txt(XT - 18, y + 8, dau, { size: 26, bold: true, color: m, anchor: "middle" });
  }
}
const nen = (y, h) => rect(40, y, 1110, h, "#f1f0ea", { rx: 8, stroke: "#c9c6bb" });
const giua = (y) => { rect(40, y, 1110, 16, "#e0ded5"); };

txt(620, 42, "NỐI RAY NGUỒN BỊ NGẮT Ở GIỮA BREADBOARD", { size: 25, bold: true, anchor: "middle" });
txt(620, 70, "Rút USB trước khi cắm. Đỏ chỉ nối đỏ (+), đen chỉ nối ray xanh (−).", { size: 17, anchor: "middle", color: "#555" });

// Board 1
const A1 = 135, A2 = 175;
nen(100, 230); rays(A1, A2, true); giua(255);
txt(860, 240, "BREADBOARD 1", { size: 18, bold: true, color: "#8a877d", anchor: "middle" });
// Board 2
const B1 = 535, B2 = 575;
nen(355, 260); rays(B1, B2, false); giua(425);
txt(860, 415, "BREADBOARD 2", { size: 18, bold: true, color: "#8a877d", anchor: "middle" });

// ESP32
rect(100, 285, 330, 185, "#1c2733", { rx: 8 }); rect(66, 350, 36, 56, "#a9a9a9", { rx: 3 });
rect(200, 318, 160, 118, "#98a0aa", { rx: 3 }); txt(280, 372, "ESP32", { size: 21, bold: true, anchor: "middle" }); txt(280, 394, "USB bên trái", { size: 13, anchor: "middle" });
txt(130, 312, "VIN", { size: 13, bold: true, color: "#fff", anchor: "middle" }); txt(170, 312, "GND", { size: 13, bold: true, color: "#fff", anchor: "middle" });
day(`M130 290V${A1}`, DO); cham(130, 290, DO); cham(130, A1, DO);
day(`M170 290V${A2}`, DEN); cham(170, 290, DEN); cham(170, A2, DEN);
txt(192, 236, "2 dây nguồn từ ESP32 (đã có)", { size: 14, color: "#555" });

// 4 cau
const cau = (y, mau, n, cong, dx) => { const a = G1 - 5 - dx, b = G2 + 5 + dx; day(`M${a} ${y}Q600 ${y + cong} ${b} ${y}`, mau, 8); cham(a, y, mau); cham(b, y, mau); so(600, y + cong / 2 + (cong > 0 ? 16 : -16), n); };
const X1 = 0;
cau(A1, DO, "1", -46, 20 * 0 + 0); 
cau(A2, DEN, "2", 46, 0);
cau(B1, DO, "3", -46, 0);
cau(B2, DEN, "4", 46, 0);

// noi 2 board
day(`M1090 ${A1}H1185V${B1}H1090`, DO); cham(1090, A1, DO); cham(1090, B1, DO); so(1185, 300, "5");
day(`M1070 ${A2}H1155V${B2}H1070`, DEN); cham(1070, A2, DEN); cham(1070, B2, DEN); so(1155, 345, "6");

// coi
add(`<circle cx="930" cy="478" r="32" fill="#1b1b1b"/><circle cx="930" cy="478" r="6" fill="#666"/>`);
txt(980, 472, "Còi lấy 5V", { size: 15, bold: true }); txt(980, 491, "ở nửa này", { size: 15, bold: true });
day(`M950 505V${B1}`, DO, 5); cham(950, B1, DO);

// Chu giai
let y = 660;
txt(50, y, "① ② nối ray + và ray − của breadboard 1.   ③ ④ nối ray + và ray − của breadboard 2.   ⑤ ⑥ nối 2 breadboard với nhau.", { size: 17, bold: true });
txt(50, y + 28, "Dây ⑤ ⑥ có thể bạn đã cắm rồi, chỉ cần kiểm tra lại. Số cột không quan trọng, miễn đúng ray và đúng nửa trái/phải.", { size: 16, color: "#444" });

// Phan 2
add(`<line x1="40" y1="715" x2="1200" y2="715" stroke="#ccc" stroke-width="2"/>`);
txt(620, 752, "CÒI VẪN IM: THỬ RIÊNG CON CÒI", { size: 23, bold: true, anchor: "middle" });
rect(90, 800, 330, 130, "#1c2733", { rx: 8 }); txt(255, 872, "ESP32", { size: 22, bold: true, color: "#fff", anchor: "middle" });
txt(370, 832, "VIN", { size: 16, bold: true, color: "#fff", anchor: "middle" }); txt(370, 910, "GND", { size: 16, bold: true, color: "#fff", anchor: "middle" });
add(`<circle cx="720" cy="865" r="56" fill="#1b1b1b"/><circle cx="720" cy="865" r="10" fill="#666"/>`);
txt(720, 945, "Còi (nhổ khỏi breadboard)", { size: 15, bold: true, anchor: "middle" });
day("M405 827H620Q655 827 676 838", DO); cham(405, 827, DO); cham(676, 838, DO);
day("M405 905H620Q655 905 676 892", DEN); cham(405, 905, DEN); cham(676, 892, DEN);
txt(530, 815, "chân + (chân dài)", { size: 15, bold: true, color: DO, anchor: "middle" }); txt(530, 930, "chân −", { size: 15, bold: true, anchor: "middle" });
[["Kêu liên tục:", "còi tốt, xem lại S8050"], ["Tạch 1 cái:", "còi thụ động, phải sửa code"], ["Im hẳn:", "đảo 2 chân thử lại"]].forEach(([a, b], i) => { txt(820, 832 + i * 38, a, { size: 17, bold: true }); txt(945, 832 + i * 38, b, { size: 17 }); });

const W = 1240, H = 975;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 2 });
  await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${s}</svg></body>`);
  await p.locator("svg").screenshot({ path: path.join(__dirname, "..", "hinh", "noi-ray-nguon.png") }); await b.close();
})();
