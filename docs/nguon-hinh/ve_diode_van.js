// Ve cach gan diode 1N4007 len 2 oc cua van dien tu (theo anh van that).
// Chay: NODE_PATH=$(npm root -g) node docs/nguon-hinh/ve_diode_van.js -> docs/hinh/gan-diode-van.png
const path = require("path");
const { chromium } = require("playwright");
let s = "";
const add = (t) => { s += t; };
const txt = (x, y, t, o = {}) => add(`<text x="${x}" y="${y}" font-size="${o.size || 17}" fill="${o.color || "#1f2a37"}"${o.bold ? ' font-weight="bold"' : ""} text-anchor="${o.anchor || "middle"}">${t}</text>`);
const rect = (x, y, w, h, f, o = {}) => add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 6}" fill="${f}" stroke="${o.stroke || "#00000066"}" stroke-width="${o.sw || 1.5}"/>`);
const duong = (d, mau, w) => add(`<path d="${d}" fill="none" stroke="${mau}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
const Y = 350, X1 = 470, X2 = 730;
// ---- van
rect(540, 95, 120, 150, "#c9a227", { rx: 4 }); for (let i = 0; i < 6; i++) add(`<path d="M536,${104 + i * 9} h128" stroke="#8a6d10" stroke-width="3"/>`);
rect(550, 660, 100, 60, "#c9a227", { rx: 4 }); for (let i = 0; i < 5; i++) add(`<path d="M546,${676 + i * 9} h108" stroke="#8a6d10" stroke-width="3"/>`);
rect(340, 240, 520, 425, "#f4f4ee", { rx: 14, stroke: "#9e9e9e", sw: 3 });
rect(395, 262, 410, 190, "#cfd8d3", { rx: 6, stroke: "#90a4ae" });
rect(400, 490, 400, 150, "#fff", { rx: 4, stroke: "#b0bec5" });
txt(600, 555, "VAN ĐIỆN TỪ", { size: 26, bold: true }); txt(600, 588, "DC 12V", { size: 20 });
for (const x of [368, 832]) { add(`<circle cx="${x}" cy="${Y}" r="17" fill="#b0bec5" stroke="#607d8b" stroke-width="2"/><path d="M${x - 9},${Y} h18 M${x},${Y - 9} v18" stroke="#546e7a" stroke-width="4"/>`); }
for (const x of [X1, X2]) rect(x - 52, Y - 62, 104, 124, "#90a4a0", { rx: 5, stroke: "#607d8b" });
// ---- day
duong(`M${X1},${Y + 16} C${X1 - 10},${Y + 130} 380,470 310,470 L225,470`, "#ef6c00", 11);
duong(`M${X2},${Y + 16} C${X2 + 10},${Y + 130} 820,470 890,470 L975,470`, "#263238", 11);
// ---- chan diode
duong(`M${X1},${Y - 26} L${X1 + 45},${Y - 26} L${X1 + 75},${Y} L${X2 - 75},${Y} L${X2 - 45},${Y - 26} L${X2},${Y - 26}`, "#9e9e9e", 6);
// ---- oc
for (const x of [X1, X2]) add(`<circle cx="${x}" cy="${Y}" r="33" fill="#e0d7b8" stroke="#8d8052" stroke-width="3"/><circle cx="${x}" cy="${Y}" r="23" fill="#d4c78f" stroke="#8d8052" stroke-width="2"/><path d="M${x - 13},${Y} h26 M${x},${Y - 13} v26" stroke="#6d6236" stroke-width="6"/>`);
// ---- diode, vach trang ben trai
rect(562, Y - 19, 76, 38, "#1b1b1b", { rx: 5, stroke: "#000" }); rect(570, Y - 19, 13, 38, "#fff", { rx: 0, stroke: "none" });
txt(611, Y + 5, "1N4007", { size: 11, bold: true, color: "#fff" });
// ---- nhan
txt(X1, 282, "ỐC 1", { size: 18, bold: true, color: "#b34a00" }); txt(X2, 282, "ỐC 2", { size: 18, bold: true });
rect(45, 425, 180, 90, "#1f5fae"); txt(135, 463, "RELAY", { size: 20, bold: true, color: "#fff" }); txt(135, 491, "lỗ NO", { size: 18, bold: true, color: "#ffcc80" });
rect(975, 425, 180, 90, "#263238"); txt(1065, 463, "MỐI NỐI", { size: 20, bold: true, color: "#fff" }); txt(1065, 491, "−12V", { size: 18, bold: true, color: "#fff" });
const chi = (d, x, y) => { duong(d, "#d32f2f", 2.5); add(`<circle cx="${x}" cy="${y}" r="5" fill="#d32f2f"/>`); };
chi(`M322,165 L430,165 L576,${Y - 12}`, 576, Y - 12);
txt(315, 150, "VẠCH TRẮNG", { size: 20, bold: true, color: "#d32f2f", anchor: "end" }); txt(315, 176, "nằm bên ốc nối với NO", { anchor: "end", color: "#d32f2f" });
chi(`M880,165 L790,165 L650,${Y}`, 650, Y);
txt(890, 150, "Chân không vạch", { size: 20, bold: true, anchor: "start" }); txt(890, 176, "nằm bên ốc nối với −12V", { anchor: "start" });
chi(`M250,310 L300,310 L362,${Y - 8}`, 362, Y - 8);
txt(240, 306, "Ốc giữ khung:", { anchor: "end", bold: true }); txt(240, 330, "KHÔNG gắn dây", { anchor: "end" });
[
  "• Rút adapter trước khi gắn. Mỗi ốc kẹp chung 2 thứ: 1 sợi dây và 1 chân diode.",
  "• Bẻ chân diode cách thân khoảng 3 mm. Chân diode không được chạm khung sắt và không chạm nhau.",
  "• Gắn ngược vạch trắng là chập nguồn 12V ngay khi relay đóng.",
].forEach((t, i) => txt(45, 775 + i * 30, t, { size: 18, anchor: "start" }));
const W = 1200, H = 865;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Arial, Helvetica, sans-serif"><rect width="${W}" height="${H}" fill="#fff"/><text x="600" y="52" font-size="28" font-weight="bold" fill="#1f2a37" text-anchor="middle">CÁCH GẮN DIODE 1N4007 VÀO VAN</text>${s}</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: W, height: H } });
  await p.setContent(`<body style="margin:0">${svg}</body>`);
  await p.locator("svg").screenshot({ path: path.join(__dirname, "..", "hinh", "gan-diode-van.png") });
  await b.close();
})();
