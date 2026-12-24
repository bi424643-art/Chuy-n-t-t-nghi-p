// Ve hinh cam day tren 2 breadboard 830 lo (kieu Fritzing).
// Chay: NODE_PATH=$(npm root -g) node docs/nguon-hinh/ve_breadboard.js
// Ra: docs/hinh/cam-breadboard.png
const path = require("path");
const { chromium } = require("playwright");

const P = 18;                // khoang cach lo 2,54 mm
const X0 = 150;              // toa do cot 1
const COT = 63;
const FONT = "Arial, Helvetica, sans-serif";
const HANG = "abcdefghij";

// Board A (tren): ray nguon o tren, bo ray duoi. Board B (duoi): bo ray tren, ray nguon o duoi.
const A_A = 330;                       // y hang a cua board A
const yA = (h) => { const i = HANG.indexOf(h); return A_A + (i < 5 ? i : i + 2) * P; };
const A_J = yA("j");
const B_A = A_J + 3 * P;               // ghep sat: tu hang j board A toi hang a board B = 3 lo
const yB = (h) => { const i = HANG.indexOf(h); return B_A + (i < 5 ? i : i + 2) * P; };
const B_J = yB("j");
const RAY = { "A+": A_A - 2.6 * P, "A-": A_A - 1.6 * P, "B+": B_J + 1.6 * P, "B-": B_J + 2.6 * P };
const x = (c) => X0 + (c - 1) * P;
const lo = (bo, c, h) => [x(c), bo === "A" ? yA(h) : yB(h)];
const ray = (r, c) => { if (!coLoRay(c)) throw new Error(`Ray ${r} khong co lo o cot ${c}`); return [x(c), RAY[r]]; };

// Theo anh chup board that: cong USB ben trai la dau so 63, cot c (dem tu trai) ung voi so in 64 - c tren board 2.
const SO = (c) => 64 - c;
// Lo ray nguon: nhom 5 lo, bat dau tu cot 3
const coLoRay = (c) => c >= 3 && c <= 61 && c % 6 !== 2;

let s = "";
const add = (t) => { s += t; };
const txt = (X, Y, t, o = {}) => add(`<text x="${X}" y="${Y}" font-family="${FONT}" font-size="${o.size || 13}" fill="${o.color || "#1f2a37"}"${o.bold ? ' font-weight="bold"' : ""}${o.anchor ? ` text-anchor="${o.anchor}"` : ""}${o.halo ? ' paint-order="stroke" stroke="#f1f0ea" stroke-width="4" stroke-linejoin="round"' : ""}${o.rot ? ` transform="rotate(${o.rot} ${X} ${Y})"` : ""}>${t}</text>`);
const rect = (X, Y, w, h, fill, o = {}) => add(`<rect x="${X}" y="${Y}" width="${w}" height="${h}" rx="${o.rx || 0}" fill="${fill}" stroke="${o.stroke || "none"}" stroke-width="${o.sw || 1}"/>`);

// ---------- ve breadboard ----------
function veBoard(bo) {
  const yTren = bo === "A" ? RAY["A+"] - P : yB("a") - 0.9 * P;
  const yDuoi = bo === "A" ? yA("j") + 0.9 * P : RAY["B-"] + P;
  rect(X0 - 1.6 * P, yTren, (COT + 2.2) * P, yDuoi - yTren, "#f1f0ea", { stroke: "#c9c6bb", rx: 6 });
  // ranh giua
  const ya = bo === "A" ? yA : yB;
  rect(X0 - 1.6 * P, ya("e") + 0.7 * P, (COT + 2.2) * P, 1.6 * P, "#e2e0d8");
  // lo
  for (let c = 1; c <= COT; c++) for (const h of HANG) { const [X, Y] = lo(bo, c, h); add(`<rect x="${X - 3}" y="${Y - 3}" width="6" height="6" fill="#55524a" rx="1"/>`); }
  // ray nguon
  const rays = bo === "A" ? ["A+", "A-"] : ["B-", "B+"];
  for (const r of rays) {
    const mau = r.endsWith("+") ? "#d32f2f" : "#1565c0";
    const yr = RAY[r];
    const yv = r === "A+" || r === "B+" ? yr - 0.6 * P : yr + 0.6 * P;
    // Ray cua board that bi ngat o giua (cot 32)
    for (const [x1, x2] of [[X0 - P, x(31) + 0.5 * P], [x(33) - 0.5 * P, x(COT) + P * 0.4]])
      add(`<line x1="${x1}" y1="${yv}" x2="${x2}" y2="${yv}" stroke="${mau}" stroke-width="2"/>`);
    txt(X0 - 1.25 * P, yr + 5, r.endsWith("+") ? "+" : "−", { size: 16, bold: true, color: mau, anchor: "middle" });
    for (let c = 1; c <= COT; c++) if (coLoRay(c)) add(`<rect x="${x(c) - 3}" y="${yr - 3}" width="6" height="6" fill="#55524a" rx="1"/>`);
  }
  // nhan hang, cot
  for (const h of HANG) { const [, Y] = lo(bo, 1, h); txt(X0 - 0.9 * P, Y + 4, h, { size: 10, color: "#8a877d", anchor: "middle" }); txt(x(COT) + 0.9 * P, Y + 4, h, { size: 10, color: "#8a877d", anchor: "middle" }); }
  for (const c of [60, 55, 50, 45, 40, 35, 30, 25, 20, 15, 10, 5].map(SO)) {
    if (bo === "A" && SO(c) === 35) continue;
    const Y = bo === "A" ? yA("a") - 0.62 * P : yB("j") + 0.95 * P;
    txt(x(c), Y, String(SO(c)), { size: 10, color: "#8a877d", anchor: "middle" });
  }
  txt(x(COT) + 1.8 * P, (yTren + yDuoi) / 2, bo === "A" ? "BOARD 1 (chữ in hoa)" : "BOARD 2 (chữ thường)", { size: 13, bold: true, color: "#8a877d", anchor: "middle", rot: 90 });
}
veBoard("A");
veBoard("B");

// ---------- day ----------
const MAU = { do: "#d32f2f", den: "#263238", cam: "#ef6c00", vang: "#f9a825", xanh: "#2e7d32", tim: "#7b1fa2", lam: "#1e88e5", nau: "#6d4c41", hong: "#d81b60", xam: "#757575", ngoc: "#00897b" };
function day(diem, mau, o = {}) {
  const d = diem.map((p, i) => (i ? "L" : "M") + p[0] + "," + p[1]).join(" ");
  add(`<path d="${d}" fill="none" stroke="#00000033" stroke-width="${(o.w || 4.5) + 2}" stroke-linejoin="round" stroke-linecap="round"/>`);
  add(`<path d="${d}" fill="none" stroke="${MAU[mau] || mau}" stroke-width="${o.w || 4.5}" stroke-linejoin="round" stroke-linecap="round"/>`);
  if (!o.khongDau) [diem[0], diem[diem.length - 1]].forEach(([X, Y]) => add(`<circle cx="${X}" cy="${Y}" r="3.2" fill="#9e9e9e" stroke="#424242" stroke-width="1"/>`));
}
// linh kien 2 chan nam ngang (dien tro, tu)
function dienTro(a, b, nhan, vach) {
  add(`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#9e9e9e" stroke-width="2.5"/>`);
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
  const doc = Math.abs(a[0] - b[0]) < 1;
  const w = doc ? 11 : 30, h = doc ? 30 : 11;
  rect(cx - w / 2, cy - h / 2, w, h, "#e8cfa0", { stroke: "#8d6e4a", rx: 4 });
  vach.forEach((m, i) => { const t = -9 + i * 6; if (doc) rect(cx - w / 2, cy + t, w, 3, m); else rect(cx + t, cy - h / 2, 3, h, m); });
  if (nhan) txt(cx + (doc ? 10 : 0), cy + (doc ? 4 : -9), nhan, { size: 11, bold: true, halo: true, anchor: doc ? "start" : "middle" });
}
function led(a, k, mau, nhan) {
  add(`<line x1="${a[0]}" y1="${a[1]}" x2="${a[0]}" y2="${a[1] - 10}" stroke="#9e9e9e" stroke-width="2"/><line x1="${k[0]}" y1="${k[1]}" x2="${k[0]}" y2="${k[1] - 10}" stroke="#9e9e9e" stroke-width="2"/>`);
  const cx = (a[0] + k[0]) / 2;
  add(`<circle cx="${cx}" cy="${a[1] - 19}" r="11" fill="${mau}" stroke="#00000055" stroke-width="1.5"/>`);
  add(`<circle cx="${cx - 3}" cy="${a[1] - 22}" r="3" fill="#ffffff88"/>`);
  txt(cx, a[1] - 36, nhan, { size: 11, bold: true, halo: true, anchor: "middle" });
  txt(a[0] - 2, a[1] + 15, "+", { size: 10, anchor: "middle" });
}

// ---------- ESP32 bac qua 2 board ----------
const C0 = 3;
const TREN = ["VIN", "GND", "D13", "D12", "D14", "D27", "D26", "D25", "D33", "D32", "D35", "D34", "VN", "VP", "EN"];
const DUOI = ["3V3", "GND", "D15", "D2", "D4", "RX2", "TX2", "D5", "D18", "D19", "D21", "RX0", "TX0", "D22", "D23"];
const cot = (ten, ds) => C0 + ds.indexOf(ten);
const yTrenEsp = yA("j"), yDuoiEsp = yB("f");
rect(x(C0) - 0.8 * P, yTrenEsp - 0.7 * P, 15.6 * P, yDuoiEsp - yTrenEsp + 1.4 * P, "#1c2833", { rx: 6, stroke: "#0d141b" });
rect(x(C0) - 2.2 * P, (yTrenEsp + yDuoiEsp) / 2 - 0.9 * P, 1.6 * P, 1.8 * P, "#b0b0b0", { rx: 2, stroke: "#777" });
rect(x(C0) + 3 * P, yTrenEsp + 1.3 * P, 8.8 * P, yDuoiEsp - yTrenEsp - 2.6 * P, "#9aa3ab", { rx: 3, stroke: "#6c757d" });
txt(x(C0) + 7.4 * P, (yTrenEsp + yDuoiEsp) / 2 + 2, "ESP32 DevKit V1", { size: 15, bold: true, color: "#1c2833", anchor: "middle" });
txt(x(C0) + 7.4 * P, (yTrenEsp + yDuoiEsp) / 2 + 18, "(30 chân)", { size: 11, color: "#1c2833", anchor: "middle" });
TREN.forEach((t, i) => { const [X, Y] = lo("A", C0 + i, "j"); add(`<circle cx="${X}" cy="${Y}" r="4" fill="#d4af37"/>`); txt(X, Y + 0.9 * P, t, { size: 8.5, color: "#fff", anchor: "middle", bold: true }); });
DUOI.forEach((t, i) => { const [X, Y] = lo("B", C0 + i, "f"); add(`<circle cx="${X}" cy="${Y}" r="4" fill="#d4af37"/>`); txt(X, Y - 0.6 * P, t, { size: 8.5, color: "#fff", anchor: "middle", bold: true }); });

// ---------- module ngoai board ----------
function modun(X, Y, w, h, nen, ten, chan, o = {}) {
  rect(X, Y, w, h, nen, { rx: 6, stroke: "#00000066" });
  txt(X + w / 2, Y + (o.yTen || 20), ten, { size: 13, bold: true, color: "#fff", anchor: "middle" });
  if (o.phu) txt(X + w / 2, Y + (o.yTen || 20) + 15, o.phu, { size: 10, color: "#ffffffcc", anchor: "middle" });
  const kq = {};
  chan.forEach((c, i) => {
    const cx = X + (w * (i + 1)) / (chan.length + 1);
    const cy = o.chanTren ? Y : Y + h;
    rect(cx - 5, o.chanTren ? cy - 8 : cy, 10, 8, "#c9a227", { stroke: "#7a6315" });
    txt(cx, o.chanTren ? cy + 14 : cy - 6, c, { size: 9.5, color: "#fff", anchor: "middle", bold: true });
    kq[c] = [cx, o.chanTren ? cy - 8 : cy + 8];
  });
  return kq;
}
const YM = 70;
const lm = modun(40, YM, 150, 80, "#1565c0", "LM2596", ["OUT+", "OUT−"], { phu: "chỉnh ra 5,0 V" });
const mq = modun(260, YM, 150, 80, "#0d47a1", "MQ-2", ["VCC", "GND", "DO", "AO"], { phu: "(trên vách sau)" });
const sv = modun(470, YM, 130, 80, "#37474f", "Servo MG90S", ["Nâu", "Đỏ", "Cam"], { phu: "(cửa sổ)" });
const l2 = modun(650, YM, 200, 80, "#b71c1c", "L298N", ["ENA", "IN1", "IN2", "GND"], { phu: "rút jumper ENA" });
const nut = modun(900, YM, 120, 80, "#283593", "Nút RESET", ["1", "2"], { phu: "DS-212 (trên nắp)" });
const YR = RAY["B-"] + 3.2 * P;
const rl = modun(560, YR, 200, 80, "#1f5fae", "Relay 5V", ["IN", "VCC", "GND"], { chanTren: true, yTen: 42, phu: "COM, NO → van 12V" });

// ---------- noi day ----------
const len = (p, dy) => [p[0], p[1] + dy];
// Nguon
day([lm["OUT+"], [lm["OUT+"][0], RAY["A+"] - 28], [x(4), RAY["A+"] - 28], ray("A+", 4)], "do");
day([lm["OUT−"], [lm["OUT−"][0], RAY["A+"] - 42], [x(6), RAY["A+"] - 42], ray("A-", 6)], "den");
// ESP32 VIN, GND -> ray board 1
day([lo("A", 3, "f"), ray("A+", 3)], "do");
day([lo("A", 4, "g"), ray("A-", 4)], "den");
// Noi 2 ray board 1 voi board 2 (ben phai)
day([ray("A+", 61), [x(63) + 2.6 * P, RAY["A+"]], [x(63) + 2.6 * P, RAY["B+"]], ray("B+", 61)], "do");
day([ray("A-", 60), [x(63) + 3.4 * P, RAY["A-"]], [x(63) + 3.4 * P, RAY["B-"]], ray("B-", 60)], "den");
// Bac cau cho ray bi ngat o giua board
for (const [r, c1, c2, cong] of [["A+", 31, 34, 9], ["A-", 31, 33, 9], ["B+", 31, 33, -9], ["B-", 30, 34, -9]]) {
  const [xa, y] = ray(r, c1), [xb] = ray(r, c2);
  day([[xa, y], [xa + 7, y + cong], [xb - 7, y + cong], [xb, y]], r.endsWith("+") ? "do" : "den");
}
// GND ESP32 phia board 2
day([lo("B", 4, "h"), ray("B-", 4)], "den");

// MQ-2 va cau chia ap
day([mq.VCC, [mq.VCC[0], RAY["A+"] - 16], [x(15), RAY["A+"] - 16], ray("A+", 15)], "do");
day([mq.GND, [mq.GND[0], RAY["A+"] - 8], [x(17), RAY["A+"] - 8], [x(17), RAY["A-"] - 6], ray("A-", 17)], "den");
day([mq.AO, [mq.AO[0], RAY["A+"] - 48], [x(23), RAY["A+"] - 48], lo("A", 23, "a")], "cam");
dienTro(lo("A", 23, "c"), lo("A", 27, "c"), "R1 10k", ["#8d4b2b", "#111", "#f57c00", "#c9a227"]);
dienTro(lo("A", 27, "a"), ray("A-", 27), "", ["#d32f2f", "#111", "#f57c00", "#c9a227"]);
txt(x(27) - 10, (RAY["A-"] + yA("a")) / 2 + 4, "R2 20k", { size: 11, bold: true, halo: true, anchor: "end" });
// tu 100nF
add(`<polyline points="${x(27)},${yA("b")} ${x(29)},${yA("b")} ${x(29)},${RAY["A-"]}" fill="none" stroke="#9e9e9e" stroke-width="2"/>`);
add(`<ellipse cx="${x(29)}" cy="${(yA("a") + RAY["A-"]) / 2}" rx="8" ry="6" fill="#f6c343" stroke="#a07a10"/>`);
txt(x(29) + 12, (yA("a") + RAY["A-"]) / 2 + 4, "C 100nF", { size: 11, bold: true, halo: true });
day([lo("A", 27, "e"), [x(27), yA("f") - 2], [x(14), yA("f") - 2], lo("A", 14, "h")], "cam");

// Servo
day([sv["Cam"], [sv["Cam"][0], RAY["A+"] - 56], [x(5), RAY["A+"] - 56], [x(5), yA("e")], lo("A", 5, "i")], "cam");
day([sv["Đỏ"], [sv["Đỏ"][0], RAY["A+"] - 24], [x(21), RAY["A+"] - 24], ray("A+", 21)], "do");
day([sv["Nâu"], [sv["Nâu"][0], RAY["A+"] - 34], [x(19), RAY["A+"] - 34], [x(19), RAY["A-"] - 6], ray("A-", 19)], "nau");

// L298N
day([l2.ENA, [l2.ENA[0], RAY["A+"] - 72], [x(7), RAY["A+"] - 72], [x(7), yA("e")], lo("A", 7, "g")], "vang");
day([l2.IN1, [l2.IN1[0], RAY["A+"] - 64], [x(8), RAY["A+"] - 64], [x(8), yA("e")], lo("A", 8, "h")], "xanh");
day([l2.IN2, [l2.IN2[0], RAY["A+"] - 80], [x(9), RAY["A+"] - 80], [x(9), yA("e")], lo("A", 9, "g")], "lam");
txt(l2.GND[0] - 14, l2.GND[1] + 14, "GND về mối nối −12V", { size: 11, bold: true });

// Nut RESET
day([nut["1"], [nut["1"][0], RAY["A+"] - 88], [x(12), RAY["A+"] - 88], [x(12), yA("e")], lo("A", 12, "g")], "tim");
day([nut["2"], [nut["2"][0], RAY["A+"] - 14], [x(52), RAY["A+"] - 14], [x(52), RAY["A-"] - 6], ray("A-", 52)], "den");

// Relay
day([lo("B", 8, "i"), [x(8), yB("j") + 0.5 * P], [x(8) + 6, RAY["B-"] + 1.6 * P], [rl.IN[0], RAY["B-"] + 1.6 * P], rl.IN], "ngoc");
day([ray("B+", 29), [x(29), RAY["B-"] + 1.0 * P], [rl.VCC[0], RAY["B-"] + 1.0 * P], rl.VCC], "do");
day([ray("B-", 33), [x(33), RAY["B-"] + 1.0 * P], [rl.GND[0], RAY["B-"] + 1.0 * P], rl.GND], "den");

// LED xanh (D18), LED do (D21)
day([lo("B", 11, "g"), [x(11), yB("g") + 0.5 * P], [x(24), yB("g") + 0.5 * P], lo("B", 24, "c")], "xanh");
dienTro(lo("B", 24, "b"), lo("B", 28, "b"), "220Ω", ["#d32f2f", "#d32f2f", "#8d4b2b", "#c9a227"]);
led(lo("B", 28, "e"), lo("B", 29, "e"), "#43a047", "LED xanh");
day([lo("B", 29, "a"), [x(31), yB("a")], ray("B-", 31)], "den", { w: 3.5 });

day([lo("B", 13, "h"), [x(13), yB("h") + 0.5 * P], [x(34), yB("h") + 0.5 * P], lo("B", 34, "c")], "do");
dienTro(lo("B", 34, "b"), lo("B", 38, "b"), "220Ω", ["#d32f2f", "#d32f2f", "#8d4b2b", "#c9a227"]);
led(lo("B", 38, "e"), lo("B", 39, "e"), "#e53935", "LED đỏ");
day([lo("B", 39, "a"), [x(41), yB("a")], ray("B-", 41)], "den", { w: 3.5 });

// Coi qua S8050 (D23)
day([lo("B", 17, "i"), [x(17), yB("i") + 0.5 * P], [x(45), yB("i") + 0.5 * P], lo("B", 45, "c")], "tim");
dienTro(lo("B", 45, "b"), lo("B", 49, "b"), "1k", ["#8d4b2b", "#111", "#d32f2f", "#c9a227"]);
// S8050: E 48, B 49, C 50 hang d
add(`<path d="M ${x(48) - 6} ${yB("d") - 4} L ${x(50) + 6} ${yB("d") - 4} L ${x(50) + 6} ${yB("d") - 18} A 14 10 0 0 0 ${x(48) - 6} ${yB("d") - 18} Z" fill="#212121" stroke="#000"/>`);
txt(x(49), yB("d") - 9, "S8050", { size: 8, color: "#fff", anchor: "middle", bold: true });
[48, 49, 50].forEach((c, i) => { add(`<line x1="${x(c)}" y1="${yB("d") - 4}" x2="${x(c)}" y2="${yB("d")}" stroke="#9e9e9e" stroke-width="2"/>`); txt(x(c), yB("d") + 13, "EBC"[i], { size: 9, anchor: "middle", bold: true }); });
day([lo("B", 48, "e"), [x(48), yB("f") - 0.5 * P], [x(47), yB("f") - 0.5 * P], [x(47), yB("j") + 0.6 * P], ray("B-", 47)], "den", { w: 3.5 });
// Coi: (-) cot 50 hang h, (+) cot 53 hang h
day([lo("B", 50, "e"), lo("B", 50, "g")], "xam", { w: 3 });
add(`<circle cx="${(x(50) + x(53)) / 2}" cy="${yB("h") - 2}" r="${1.9 * P}" fill="#1b1b1b" stroke="#000"/><circle cx="${(x(50) + x(53)) / 2}" cy="${yB("h") - 2}" r="5" fill="#555"/>`);
txt(x(55), yB("i") + 4, "Còi 5V", { size: 11, bold: true, halo: true });
txt(x(53) + 0.9 * P, yB("h") + 4, "+", { size: 12, bold: true });
day([lo("B", 53, "j"), ray("B+", 53)], "do", { w: 3.5 });
// diode 1N4148 song song coi (hang f)
add(`<line x1="${x(50)}" y1="${yB("f")}" x2="${x(53)}" y2="${yB("f")}" stroke="#9e9e9e" stroke-width="2"/>`);
rect((x(50) + x(53)) / 2 - 12, yB("f") - 5, 24, 10, "#e57373", { rx: 4, stroke: "#b71c1c" });
rect((x(50) + x(53)) / 2 + 6, yB("f") - 5, 4, 10, "#222");
txt(x(53) + 10, yB("f") + 4, "1N4148 (có thể bỏ)", { size: 10, bold: true, halo: true });

// Tu hoa 100 uF tren ray 5V: (+) cot 33 ray +, (-) cot 34 ray -
{
  const [xp, yp] = ray("A+", 33), [xm, ym] = ray("A-", 34);
  const cx = (xp + xm) / 2, day_ = RAY["A+"] - 16;
  add(`<polyline points="${xp},${day_} ${xp},${yp}" fill="none" stroke="#757575" stroke-width="2.5"/>`);
  add(`<polyline points="${xm - 4},${day_} ${xm - 4},${day_ + 5} ${xm + 9},${day_ + 9} ${xm + 9},${ym - 8} ${xm},${ym}" fill="none" stroke="#757575" stroke-width="2.5"/>`);
  rect(cx - 15, day_ - 40, 30, 40, "#1a237e", { rx: 4, stroke: "#0d1240" });
  rect(cx + 6, day_ - 40, 9, 40, "#cfd8dc", { rx: 2 });
  txt(cx + 10.5, day_ - 16, "−", { size: 11, bold: true, anchor: "middle" });
  txt(cx - 20, day_ - 2, "+", { size: 13, bold: true, color: "#d32f2f", anchor: "end" });
  txt(cx + 21, day_ - 24, "Tụ hóa", { size: 11, bold: true });
  txt(cx + 21, day_ - 10, "100 µF", { size: 11, bold: true });
  for (const [X, Y] of [[xp, yp], [xm, ym]]) add(`<circle cx="${X}" cy="${Y}" r="3.2" fill="#9e9e9e" stroke="#424242" stroke-width="1"/>`);
}

// Duong 12V vao LM2596 va tu hoa 470 uF (khong cam len breadboard)
{
  const y1 = YR + 22, y2 = YR + 66, xa = 160, xb = 390, cx = 262, cy = (y1 + y2) / 2;
  rect(40, YR, 112, 88, "#424242", { rx: 6, stroke: "#00000066" });
  txt(96, YR + 40, "Giắc DC 12V", { size: 13, bold: true, color: "#fff", anchor: "middle" });
  txt(96, YR + 56, "(cắm adapter)", { size: 10, color: "#ffffffcc", anchor: "middle" });
  rect(xb + 8, YR, 112, 88, "#1565c0", { rx: 6, stroke: "#00000066" });
  txt(xb + 70, YR + 48, "LM2596", { size: 13, bold: true, color: "#fff", anchor: "middle" });
  txt(xb + 14, y1 + 4, "IN+", { size: 10, bold: true, color: "#fff" });
  txt(xb + 14, y2 + 4, "IN−", { size: 10, bold: true, color: "#fff" });
  for (const y of [y1, y2]) { rect(152, y - 5, 8, 10, "#c9a227", { stroke: "#7a6315" }); rect(xb, y - 5, 8, 10, "#c9a227", { stroke: "#7a6315" }); }
  day([[xa, y1], [xb, y1]], "do");
  day([[xa, y2], [xb, y2]], "den");
  // than tu nam ngang, 2 chan ra ben phai
  add(`<polyline points="${cx},${cy - 6} ${cx + 16},${cy - 6} ${cx + 16},${y1}" fill="none" stroke="#757575" stroke-width="2.5"/>`);
  add(`<polyline points="${cx},${cy + 6} ${cx + 16},${cy + 6} ${cx + 16},${y2}" fill="none" stroke="#757575" stroke-width="2.5"/>`);
  for (const y of [y1, y2]) add(`<circle cx="${cx + 16}" cy="${y}" r="4" fill="#9e9e9e" stroke="#424242"/>`);
  rect(cx - 50, cy - 14, 50, 28, "#1a237e", { rx: 4, stroke: "#0d1240" });
  rect(cx - 50, cy + 5, 50, 9, "#cfd8dc", { rx: 2 });
  txt(cx - 25, cy + 13, "−   −", { size: 10, bold: true, anchor: "middle" });
  txt(cx + 5, cy - 9, "+", { size: 12, bold: true, color: "#d32f2f" });
  txt(cx + 26, cy - 3, "Tụ hóa", { size: 11, bold: true });
  txt(cx + 26, cy + 11, "470 µF 25V", { size: 11, bold: true });
}

// ---------- chu giai ----------
const YG = YR + 120;
const ghi = [
  "• Xoay 2 board cho cổng USB quay sang trái. Số cột trong hình là số in ở hàng f–j của board 2. Board 1 thì gióng thẳng từ board 2 lên, không đọc số in trên board 1.",
  "• Ray + là 5V từ LM2596, ray − là GND chung. Hai dây đỏ, đen bên phải nối ray của 2 board. Cắm theo dấu + − in trên board. GND của L298N về mối nối −12V, chung đất qua LM2596.",
  "• Ray nguồn bị ngắt ở giữa mỗi board (vạch đỏ, xanh đứt quãng): cắm 4 dây ngắn bắc cầu ở giữa, + nối +, − nối −. Thiếu cầu thì còi và nút RESET không có nguồn hoặc GND.",
  "• Tụ hóa có cực: chân dài là +, chân nằm bên vạch in dấu − là −. Cắm ngược có thể nổ tụ. Con 100 µF loại 16V cắm trên ray 5V. Con 470 µF loại 25V đấu ở ngõ vào LM2596, không cắm lên breadboard.",
  "• LED, còi, nút RESET gắn ở nắp hộp: hàn dây 20 cm từ chân linh kiện rồi cắm vào đúng lỗ trong hình.",
  "• Đường 12V (adapter → L298N, quạt; COM/NO relay → van) đấu bằng dây 0,3–0,5 mm² vào cầu đấu vặn vít, không đi qua breadboard.",
];
ghi.forEach((t, i) => txt(40, YG + i * 22, t, { size: 13.5 }));

const W = x(COT) + 5 * P, H = YG + ghi.length * 22 + 20;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>` +
  `<text x="${W / 2}" y="34" font-family="${FONT}" font-size="22" font-weight="bold" fill="#1f2a37" text-anchor="middle">SƠ ĐỒ CẮM DÂY TRÊN BREADBOARD</text>${s}</svg>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 2 });
  await p.setContent(`<html><body style="margin:0">${svg}</body></html>`);
  await p.locator("svg").screenshot({ path: path.join(__dirname, "..", "hinh", "cam-breadboard.png") });
  await b.close();
  console.log("Da tao docs/hinh/cam-breadboard.png", W, H);
})();
