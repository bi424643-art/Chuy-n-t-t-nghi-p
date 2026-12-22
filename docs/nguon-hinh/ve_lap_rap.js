// Ve cac hinh huong dan lap mo hinh nha bep bang tam Formex.
// Chay: NODE_PATH=$(npm root -g) node docs/nguon-hinh/ve_lap_rap.js
// Ra: docs/hinh/lap-rap-*.png
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const RA = path.join(__dirname, "..", "hinh");
const FONT = "Arial, Helvetica, sans-serif";
const C = {
  net: "#2b2b2b", formex: "#f4f4f2", formexDam: "#dcdcd8", mica: "#9fd3ff", go: "#e9e6df",
  xanh: "#1565c0", cam: "#e67e22", ong: "#e8a65d", dong: "#c9a13b", chu: "#1f2a37", phu: "#52606d", do: "#c62828",
};

// ---------- tien ich SVG ----------
const r1 = (v) => Math.round(v * 10) / 10;
const ptsStr = (pts) => pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(" ");
const poly = (pts, fill, o = {}) =>
  `<polygon points="${ptsStr(pts)}" fill="${fill}" stroke="${o.stroke || C.net}" stroke-width="${o.sw ?? 1.5}"` +
  `${o.op != null ? ` fill-opacity="${o.op}"` : ""}${o.dash ? ` stroke-dasharray="${o.dash}"` : ""} stroke-linejoin="round"/>`;
const line = (a, b, o = {}) =>
  `<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${o.stroke || C.net}" stroke-width="${o.sw ?? 1.5}"` +
  `${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.cap ? ` stroke-linecap="${o.cap}"` : ""}${o.mk ? ` marker-end="url(#${o.mk})"` : ""}${o.mks ? ` marker-start="url(#${o.mks})"` : ""}/>`;
const pline = (pts, o = {}) =>
  `<polyline points="${ptsStr(pts)}" fill="none" stroke="${o.stroke || C.net}" stroke-width="${o.sw ?? 1.5}" stroke-linejoin="round" stroke-linecap="round"` +
  `${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.op != null ? ` stroke-opacity="${o.op}"` : ""}${o.mk ? ` marker-end="url(#${o.mk})"` : ""}/>`;
const rect = (x, y, w, h, fill, o = {}) =>
  `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" rx="${o.rx || 0}" fill="${fill}" stroke="${o.stroke || C.net}" stroke-width="${o.sw ?? 1.5}"` +
  `${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}${o.op != null ? ` fill-opacity="${o.op}"` : ""}/>`;
const circ = (x, y, r, fill, o = {}) =>
  `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${o.stroke || C.net}" stroke-width="${o.sw ?? 1.5}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
const text = (x, y, t, o = {}) =>
  `<text x="${r1(x)}" y="${r1(y)}" font-family="${FONT}" font-size="${o.size || 14}" fill="${o.color || C.chu}"` +
  `${o.bold ? ' font-weight="bold"' : ""}${o.anchor ? ` text-anchor="${o.anchor}"` : ""}${o.italic ? ' font-style="italic"' : ""}` +
  `${o.rot ? ` transform="rotate(${o.rot} ${r1(x)} ${r1(y)})"` : ""}>${t}</text>`;
const textNhieu = (x, y, dong, o = {}) => dong.map((t, i) => text(x, y + i * (o.lh || (o.size || 14) * 1.3), t, o)).join("");
const so = (x, y, n) => circ(x, y, 12, C.do, { stroke: "#fff", sw: 2 }) + text(x, y + 5, n, { size: 13, bold: true, color: "#fff", anchor: "middle" });

// Duong kich thuoc co mui ten hai dau
function kichThuoc(a, b, nhan, o = {}) {
  const lech = o.lech || 0;
  const doc = Math.abs(a[0] - b[0]) < 0.1;
  const A = doc ? [a[0] + lech, a[1]] : [a[0], a[1] + lech];
  const B = doc ? [b[0] + lech, b[1]] : [b[0], b[1] + lech];
  let s = "";
  if (lech) s += line(a, A, { stroke: C.phu, sw: 0.8 }) + line(b, B, { stroke: C.phu, sw: 0.8 });
  s += line(A, B, { stroke: C.phu, sw: 1, mk: "mt", mks: "md" });
  const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
  if (doc) s += text(mx + (o.phai === false ? -6 : 6), my + 4, nhan, { size: o.size || 13, color: C.phu, anchor: o.phai === false ? "end" : "start" });
  else s += text(mx, my - 5, nhan, { size: o.size || 13, color: C.phu, anchor: "middle" });
  return s;
}

const DEFS = `<defs>
<marker id="mt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${C.phu}"/></marker>
<marker id="md" viewBox="0 0 10 10" refX="1" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M10,1 L1,5 L10,9 z" fill="${C.phu}"/></marker>
<marker id="mx" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${C.chu}"/></marker>
<marker id="mc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${C.cam}"/></marker>
<marker id="mb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="${C.xanh}"/></marker>
</defs>`;

const svg = (w, h, noiDung, tieuDe) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${DEFS}` +
  `<rect width="${w}" height="${h}" fill="#fff"/>` +
  (tieuDe ? text(w / 2, 34, tieuDe, { size: 22, bold: true, anchor: "middle" }) : "") + noiDung + `</svg>`;

// Chu giai danh so ben phai hinh
function chuGiai(x, y, ds, w) {
  let s = rect(x - 14, y - 26, w, ds.length * 30 + 24, "#fafbfc", { stroke: "#cbd2d9", sw: 1, rx: 8 });
  ds.forEach(([n, t], i) => { s += so(x + 6, y + i * 30, n) + text(x + 26, y + i * 30 + 5, t, { size: 14 }); });
  return s;
}

// =====================================================================
// HINH 1: TONG THE MO HINH (phep chieu xien)
// =====================================================================
function hinhTongThe() {
  const S = 17.5, K = 0.5, A = (38 * Math.PI) / 180, OX = 70, OY = 700;
  const P = (x, y, z) => [OX + (x + y * K * Math.cos(A)) * S, OY - (z + y * K * Math.sin(A)) * S];
  const mat = (ds, fill, o) => poly(ds.map((p) => P(...p)), fill, o);
  // Hop: ve mat truoc, mat tren, mat phai
  const hop = (x0, x1, y0, y1, z0, z1, mTruoc, mTren, mPhai, o = {}) =>
    mat([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], mTruoc, o) +
    mat([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], mTren, o) +
    mat([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], mPhai, o);
  const tronNgang = (cx, cy, z, r, fill, o) => {
    const ds = []; for (let i = 0; i < 36; i++) { const t = (i / 36) * 2 * Math.PI; ds.push(P(cx + r * Math.cos(t), cy + r * Math.sin(t), z)); }
    return poly(ds, fill, o);
  };
  let s = "";
  // De
  s += hop(-1, 46, -1, 26, -0.8, 0, "#cfcac0", "#e7e3da", "#bdb7ab");
  // Vach sau + quat + MQ-2
  s += mat([[0, 25, 0], [30, 25, 0], [30, 25, 25], [0, 25, 25]], C.formex);
  const q = P(7, 25, 8);
  s += rect(q[0] - 3 * S, q[1] - 3 * S, 6 * S, 6 * S, "#3a3a3a", { rx: 4 }) + circ(q[0], q[1], 2.7 * S, "#5a5a5a") + circ(q[0], q[1], 0.8 * S, "#2a2a2a");
  for (let i = 0; i < 7; i++) { const t = (i / 7) * 2 * Math.PI; s += line([q[0] + Math.cos(t) * 0.9 * S, q[1] + Math.sin(t) * 0.9 * S], [q[0] + Math.cos(t + 0.5) * 2.5 * S, q[1] + Math.sin(t + 0.5) * 2.5 * S], { stroke: "#888", sw: 3 }); }
  const m = P(18, 25, 5.2);
  s += rect(m[0], m[1], 3.2 * S, 2.2 * S, C.xanh, { rx: 2 }) + circ(m[0] + 1.1 * S, m[1] + 1.1 * S, 0.8 * S, "#c8c8c8");
  s += pline([P(21.2, 25, 4), P(29.6, 25, 4), P(29.6, 25, 0.8)], { stroke: "#444", sw: 2 });
  // Vach trai + cua so + servo
  s += mat([[0, 0, 0], [0, 25, 0], [0, 25, 25], [0, 0, 25]], "#ecebe7");
  s += mat([[0, 8, 12], [0, 18, 12], [0, 18, 20], [0, 8, 20]], "#bfe3ff");
  const g = (50 * Math.PI) / 180, ex = 10 * Math.sin(g), ey = 18 - 10 * Math.cos(g);
  s += mat([[0, 18, 12], [ex, ey, 12], [ex, ey, 20], [0, 18, 20]], "#fff3c4", { stroke: "#8a6d00" });
  s += hop(0.2, 2.6, 17.2, 19.2, 20.3, 23.2, "#2f63b8", "#5b8bd6", "#244e93");
  s += line(P(0.4, 18, 11.2), P(0.4, 18, 20.3), { stroke: "#8a6d00", sw: 1, dash: "4 3" });
  // Ong gas tren san + bep
  s += pline([P(30, 3.5, 0.8), P(11, 3.5, 0.8), P(11, 17, 0.8)], { stroke: C.ong, sw: 7, op: 0.95 });
  s += hop(7, 15, 17, 23, 0, 3, "#9e9e9e", "#5f5f5f", "#7d7d7d");
  s += tronNgang(11, 20, 3, 1.6, "#8f8f8f") + tronNgang(11, 20, 3, 0.6, "#3a3a3a");
  // Vach phai (vach ngan) ban trong suot
  s += mat([[30, 0, 0], [30, 25, 0], [30, 25, 25], [30, 0, 25]], "#f0f0ee", { op: 0.55 });
  s += circ(...P(30, 3.5, 1.2), 5, "#555") + circ(...P(30, 20, 1.2), 5, "#555");
  // Hop dieu khien
  s += hop(30.5, 45, 0, 25, 0, 10, "#d5dce6", "#e9eef5", "#c3ccd8");
  const den = (x, y, mau) => circ(...P(x, y, 10), 5, mau, { sw: 1 });
  s += den(34.5, 4, "#2e9d3a") + den(41, 4, "#d32f2f");
  s += tronNgang(37.7, 11, 10, 1.2, "#222") + tronNgang(37.7, 18, 10, 1.1, "#1e5bd8");
  s += rect(...P(45, 21, 6), 10, 14, "#222");
  // Dau vao gas o mat truoc hop
  s += pline([P(41, 0, 5), P(41, -3, 5)], { stroke: C.dong, sw: 6 }) + pline([P(41, -3, 5), P(41, -7, 5)], { stroke: C.ong, sw: 8 });
  // Mat truoc mica + vien tran
  s += mat([[0, 0, 0], [30, 0, 0], [30, 0, 25], [0, 0, 25]], C.mica, { op: 0.1, stroke: "#5b9bd5", dash: "8 5" });
  s += mat([[0, 0, 25], [30, 0, 25], [30, 25, 25], [0, 25, 25]], "none", { stroke: "#999", dash: "6 5", sw: 1.2 });
  s += text(...P(15, 25, 26.5), "trần (tháo ra để thấy bên trong)", { size: 13, color: C.phu, anchor: "middle", italic: true });

  // So chu giai
  const nhan = [
    ["1", P(7, 25, 14.5)], ["2", P(19.6, 25, 9)], ["3", P(0, 10, 22.5)], ["4", P(1.5, 18, 25.5)],
    ["5", P(11, 20, 7.5)], ["6", P(20, 3.5, 3.5)], ["7", P(30, 16, 17)], ["8", P(45, 12, 4)],
    ["9", P(40, 7, 13.5)], ["10", P(41, -8, 9)], ["11", P(8, 0, 7)], ["12", P(45, 22, 10)],
  ];
  nhan.forEach(([n, p]) => { s += so(p[0], p[1], n); });
  s += chuGiai(1090, 120, [
    ["1", "Quạt hút 12V trên vách sau"], ["2", "Cảm biến MQ-2 (sát sàn)"], ["3", "Cửa sổ 10 × 8 cm trên vách trái"],
    ["4", "Servo MG90S quay cánh cửa"], ["5", "Bếp giả, đầu ra gas"], ["6", "Ống silicon dẫn gas"],
    ["7", "Vách ngăn: lỗ luồn ống và dây"], ["8", "Hộp điều khiển (bên trong có van)"],
    ["9", "Nắp hộp: 2 LED, còi, nút RESET"], ["10", "Đầu vào gas (xịt lon gas vào)"],
    ["11", "Mặt trước: tấm mica trong"], ["12", "Jack nguồn 12V + công tắc"],
  ], 400);
  return svg(1520, 760, s, "HÌNH TỔNG THỂ MÔ HÌNH NHÀ BẾP");
}

// =====================================================================
// HINH 2: SO DO CAT TAM FORMEX
// =====================================================================
function hinhCatTam() {
  const S = 10.5;
  const tam = (ox, oy, ten, manh) => {
    let s = rect(ox, oy, 60 * S, 40 * S, "#fbfbf8", { stroke: "#888", sw: 1.5, dash: "6 4" });
    s += text(ox, oy - 10, ten, { size: 16, bold: true });
    for (const [k, t, x, y, w, h, mau] of manh) {
      s += rect(ox + x * S, oy + y * S, w * S, h * S, mau || "#e3eefb", { stroke: C.chu, sw: 1.5 });
      const cx = ox + (x + w / 2) * S, cy = oy + (y + h / 2) * S;
      const kt = `${String(w).replace(".", ",")} × ${String(h).replace(".", ",")}`;
      if (h * S < 40) {
        s += text(cx, cy - 2, k, { size: 12, bold: true, anchor: "middle", color: C.xanh });
        s += text(cx, cy + 12, kt, { size: 10, anchor: "middle", color: C.phu });
      } else if (w * S < 200) {
        s += text(cx, cy - 10, k, { size: 18, bold: true, anchor: "middle", color: C.xanh });
        s += text(cx, cy + 8, t, { size: 12, anchor: "middle" });
        s += text(cx, cy + 24, kt + " cm", { size: 11, anchor: "middle", color: C.phu });
      } else {
        s += text(cx, cy - 8, k, { size: 22, bold: true, anchor: "middle", color: C.xanh });
        s += text(cx, cy + 14, t, { size: 14, anchor: "middle" });
        s += text(cx, cy + 32, kt + " cm", { size: 13, anchor: "middle", color: C.phu });
      }
    }
    s += kichThuoc([ox, oy + 40 * S], [ox + 60 * S, oy + 40 * S], "60 cm", { lech: 22 });
    s += kichThuoc([ox + 60 * S, oy], [ox + 60 * S, oy + 40 * S], "40 cm", { lech: 16 });
    return s;
  };
  const vang = "#fff1c9", hong = "#fde2e2", luc = "#e3f5e1";
  let s = tam(40, 100, "Tấm 1 (Formex 5 mm, 40 × 60 cm)", [
    ["A", "Đế", 0, 0, 45, 25],
    ["H", "Hộp: sau", 45.5, 0, 14.5, 10, vang],
    ["J", "Cánh cửa sổ", 45.5, 10.5, 10.5, 8.5, hong],
    ["F", "Nắp hộp ĐK", 0, 25.5, 25, 14.5, vang],
    ["I", "Hộp: vách ngoài", 25.5, 25.5, 25, 10, vang],
  ]);
  s += tam(740, 100, "Tấm 2 (Formex 5 mm, 40 × 60 cm)", [
    ["B", "Vách sau", 0, 0, 30, 25],
    ["C", "Vách trái", 30.5, 0, 24.5, 25],
    ["G", "Hộp: trước", 0, 25.5, 14.5, 10, vang],
    ["K1", "Mặt bếp", 15, 25.5, 8, 6, luc], ["K2", "", 23.5, 25.5, 8, 3, luc], ["K3", "", 23.5, 29, 8, 3, luc],
    ["K4", "", 32, 25.5, 5, 3, luc], ["K5", "", 32, 29, 5, 3, luc],
  ]);
  s += tam(40, 610, "Tấm 3 (Formex 5 mm, 40 × 60 cm, phần dư để dự phòng)", [
    ["D", "Vách phải (ngăn)", 0, 0, 24.5, 25],
    ["E", "Trần", 25, 0, 30, 25],
  ]);
  s += textNhieu(740, 660, [
    "Mica trong 2 mm: 1 tấm 30 × 25 cm cho mặt trước",
    "(mua riêng ở tiệm mica).",
    "",
    "Kích thước đã trừ độ dày tấm 5 mm.",
    "Đo lại trên tấm thật trước khi cắt.",
    "",
    "Vẽ hết các đường bằng bút chì rồi mới cắt;",
    "rạch dao 3–4 lần theo thước sắt.",
  ], { size: 15, color: C.phu });
  return svg(1440, 1090, s, "SƠ ĐỒ CẮT TẤM FORMEX");
}

// =====================================================================
// HINH 3: VACH TRAI - CUA SO + SERVO
// =====================================================================
function hinhVachTrai() {
  const S = 17, OX = 90, OY = 520; // nhin tu trong phong: phia truoc o ben trai
  const P = (y, z) => [OX + y * S, OY - z * S];
  let s = "";
  s += rect(...P(0, 25), 24.5 * S, 25 * S, C.formex);
  s += rect(...P(8, 20), 10 * S, 8 * S, "#bfe3ff");
  s += text(...P(13, 15.5), "lỗ cửa sổ", { size: 14, anchor: "middle", color: C.phu });
  // canh cua (dong) va truc quay
  s += line(P(18, 11), P(18, 20.3), { stroke: "#8a6d00", sw: 2, dash: "6 4" });
  s += text(P(18.4, 11)[0], P(18, 14.5)[1], "trục quay", { size: 12, color: "#8a6d00" });
  // servo phia tren mep sau
  s += rect(...P(16.9, 23.6), 2.3 * S, 3.2 * S, "#2f63b8", { rx: 3 });
  s += rect(...P(16.5, 22.9), 3.1 * S, 0.5 * S, "#244e93");
  s += text(P(16.2, 22.6)[0], P(16.2, 22.6)[1], "Servo MG90S, trục chúc xuống", { size: 13, bold: true, anchor: "end" });
  s += text(P(16.2, 21.4)[0], P(16.2, 21.4)[1], "(dán keo nến vào vách)", { size: 12, color: C.phu, anchor: "end" });
  // khoi chot duoi
  s += rect(...P(17.2, 11.6), 1.6 * S, 1.2 * S, "#d8c38f");
  s += text(P(15, 9.4)[0], P(15, 9.4)[1], "khối chốt dưới: ghim 1 đinh làm trục", { size: 12, color: C.phu, anchor: "middle" });
  // kich thuoc
  s += kichThuoc(P(0, 0), P(24.5, 0), "24,5 cm", { lech: 30 });
  s += kichThuoc(P(0, 0), P(0, 25), "25 cm", { lech: -30, phai: false });
  s += kichThuoc(P(0, 20), P(8, 20), "8 cm", { lech: 0 });
  s += kichThuoc(P(8, 12), P(18, 12), "10 cm", { lech: 0 });
  s += kichThuoc(P(5, 0), P(5, 12), "12 cm", { lech: 0 });
  s += kichThuoc(P(6.5, 12), P(6.5, 20), "8 cm", { lech: 0, phai: false });
  s += text(...P(0.5, -3.6), "← phía trước", { size: 14, bold: true });
  s += text(P(24.5, -3.6)[0], P(0, -3.6)[1], "phía sau →", { size: 14, bold: true, anchor: "end" });
  s += text(OX + 12.25 * S, 70, "Vách trái nhìn từ trong phòng", { size: 16, bold: true, anchor: "middle" });

  // Chi tiet nhin tu tren xuong
  const X0 = 700, Y0 = 200, T = 13;
  s += text(X0 + 150, 70, "Nhìn từ trên xuống (góc servo)", { size: 16, bold: true, anchor: "middle" });
  s += rect(X0 - 70, Y0 - 6, 70, 12, C.formexDam) + rect(X0 + 12 * T, Y0 - 6, 70, 12, C.formexDam);
  const truc = [X0 + 12 * T, Y0];
  s += text(X0 - 70, Y0 - 16, "vách trái", { size: 12, color: C.phu });
  s += text(X0 - 70, Y0 - 50, "↑ ngoài nhà", { size: 12, color: C.phu });
  s += text(X0 - 70, Y0 + 60, "↓ trong phòng", { size: 12, color: C.phu });
  s += line([X0, Y0], truc, { stroke: "#8a6d00", sw: 5, dash: "7 5" });
  s += text(X0 + 1 * T, Y0 - 14, "0° = đóng", { size: 13, color: "#8a6d00", bold: true });
  s += line(truc, [truc[0], truc[1] + 12 * T], { stroke: "#8a6d00", sw: 5 });
  s += text(truc[0] + 10, truc[1] + 12 * T, "90° = mở", { size: 13, color: "#8a6d00", bold: true });
  s += `<path d="M ${X0 + 4} ${Y0 + 8} A ${12 * T} ${12 * T} 0 0 0 ${truc[0] - 8} ${truc[1] + 12 * T - 4}" fill="none" stroke="${C.cam}" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#mc)"/>`;
  s += circ(truc[0], truc[1], 9, "#2f63b8");
  s += text(truc[0] + 14, truc[1] - 10, "trục servo", { size: 12, color: "#2f63b8", bold: true });
  s += textNhieu(X0 - 20, 440, [
    "Cánh cửa (tấm J) dán lên tay servo, mép sau",
    "trùng trục quay. Cánh mở vào trong phòng.",
    "Trước khi dán: nạp code, để servo về 0°,",
    "rồi mới gắn tay servo sao cho cánh đóng kín.",
  ], { size: 14 });
  return svg(1100, 620, s, "VÁCH TRÁI: CỬA SỔ VÀ SERVO");
}

// =====================================================================
// HINH 4: VACH SAU - QUAT + MQ-2
// =====================================================================
function hinhVachSau() {
  const S = 19, OX = 90, OY = 560;
  const P = (x, z) => [OX + x * S, OY - z * S];
  let s = rect(...P(0, 25), 30 * S, 25 * S, C.formex);
  // quat
  s += rect(...P(4, 11), 6 * S, 6 * S, "none", { dash: "6 4", stroke: "#666" });
  s += circ(...P(7, 8), 2.8 * S, "#fff", { stroke: C.chu, sw: 2 });
  [[4.5, 5.5], [9.5, 5.5], [4.5, 10.5], [9.5, 10.5]].forEach(([x, z]) => { s += circ(...P(x, z), 4, C.chu); });
  s += text(P(7, 8)[0], P(7, 8)[1] + 5, "Ø 56", { size: 14, bold: true, anchor: "middle" });
  s += textNhieu(P(11, 18.5)[0], P(11, 18.5)[1], ["Lỗ quạt 60 × 60: khoét tròn Ø 56 mm,", "4 lỗ vít Ø 3,5 mm cách nhau 50 mm"], { size: 13 });
  s += kichThuoc(P(0, 13), P(7, 13), "7 cm", { lech: 0 }) + line(P(7, 11), P(7, 13.3), { stroke: C.phu, sw: 0.8, dash: "3 3" });
  s += kichThuoc(P(1.8, 0), P(1.8, 8), "8 cm", { lech: 0 }) + line(P(1.6, 8), P(7, 8), { stroke: C.phu, sw: 0.8, dash: "3 3" });
  // MQ-2
  s += rect(...P(18, 5), 3.2 * S, 2.2 * S, C.xanh, { rx: 3 });
  s += circ(...P(19.1, 3.9), 0.8 * S, "#c8c8c8");
  s += text(P(18, 5)[0] + 1.6 * S, P(18, 5)[1] - 8, "MQ-2", { size: 14, bold: true, anchor: "middle", color: C.xanh });
  s += kichThuoc(P(0, 0), P(18, 0), "18 cm (tới mép trái MQ-2)", { lech: 28 });
  s += kichThuoc(P(22.5, 0), P(22.5, 2.8), "3 cm", { lech: 0 });
  // bep (net dut)
  s += rect(...P(7, 3), 8 * S, 3 * S, "#e0e0e0", { dash: "6 4", stroke: "#777" });
  s += text(...P(11, 1.2), "bếp giả (đặt trước vách)", { size: 12, anchor: "middle", color: C.phu });
  s += circ(...P(11, 3), 5, C.cam, { stroke: C.cam });
  s += line(P(11.4, 3.3), P(17.8, 3.3), { stroke: C.cam, sw: 1.5, dash: "4 3", mk: "mc" });
  s += text(...P(15.5, 5.6), "≈ 7 cm", { size: 13, anchor: "middle", color: C.cam, bold: true });
  // day MQ-2 sang vach phai
  s += pline([P(21.2, 3.6), P(29.4, 3.6), P(29.4, 0.6)], { stroke: "#444", sw: 2.5, dash: "7 4" });
  s += textNhieu(...P(25.4, 7.2), ["dây MQ-2", "sang vách phải"], { size: 12, anchor: "middle", color: C.phu });
  s += kichThuoc(P(0, 0), P(30, 0), "30 cm", { lech: 62 });
  s += kichThuoc(P(0, 0), P(0, 25), "25 cm", { lech: -30, phai: false });
  s += text(...P(0.3, -5.6), "← vách trái", { size: 14, bold: true });
  s += text(P(30, -5.6)[0], P(0, -5.6)[1], "vách phải →", { size: 14, bold: true, anchor: "end" });
  s += textNhieu(760, 140, [
    "Vách sau nhìn từ trong phòng.",
    "",
    "Quạt và MQ-2 đặt thấp vì gas butan,",
    "propan nặng hơn không khí, đọng ở sát sàn.",
    "",
    "Quạt: mặt có dán nhãn (mặt có thanh chống)",
    "quay ra ngoài, gió thổi từ trong phòng ra.",
    "Bắt 4 vít M3 xuyên tấm, siết vừa tay để",
    "không nứt Formex.",
    "",
    "MQ-2: mặt lưới cảm biến quay vào phòng,",
    "dán băng dính 2 mặt hoặc bắt 2 vít M3.",
    "Đầu ra gas của bếp cách cảm biến khoảng 7 cm.",
  ], { size: 14 });
  return svg(1180, 700, s, "VÁCH SAU: QUẠT HÚT VÀ CẢM BIẾN MQ-2");
}

// =====================================================================
// HINH 5: MAT BANG (nhin tu tren xuong)
// =====================================================================
function hinhMatBang() {
  const S = 19, OX = 80, OY = 640; // y = 0 la phia truoc (duoi hinh)
  const P = (x, y) => [OX + x * S, OY - y * S];
  const R = (x0, y0, x1, y1, fill, o) => rect(P(x0, y1)[0], P(x0, y1)[1], (x1 - x0) * S, (y1 - y0) * S, fill, o);
  let s = R(-0.5, -0.5, 45.5, 25.5, "#efece5", { stroke: "#9a9488" });
  // vach
  s += R(0, 25, 30, 25.5, C.formexDam) + R(-0.5, 0, 0, 25.5, C.formexDam) + R(30, 0, 30.5, 25.5, C.formexDam);
  s += line(P(0, 0), P(30, 0), { stroke: "#5b9bd5", sw: 3, dash: "8 5" });
  s += text(...P(9, -2.3), "mặt trước: mica trong", { size: 13, color: "#3b7dc0", anchor: "middle" });
  // hop dieu khien
  s += R(30.5, 0, 45, 0.5, C.formexDam) + R(30.5, 24.5, 45, 25, C.formexDam) + R(44.5, 0, 45, 25, C.formexDam);
  // cua so
  s += R(-0.6, 8, 0.1, 18, "#bfe3ff", { stroke: "#5b9bd5" });
  s += line(P(0, 18), P(10, 18), { stroke: "#8a6d00", sw: 4 });
  s += `<path d="M ${P(0, 8)[0]} ${P(0, 8)[1]} A ${10 * S} ${10 * S} 0 0 1 ${P(10, 18)[0]} ${P(10, 18)[1]}" fill="none" stroke="#8a6d00" stroke-width="1.2" stroke-dasharray="5 4"/>`;
  s += R(0, 17.3, 1.2, 19.6, "#2f63b8");
  s += text(...P(1.6, 15.2), "cánh cửa mở 90°", { size: 12, color: "#8a6d00" });
  // quat, MQ-2
  s += R(4, 24.2, 10, 25, "#3a3a3a") + line(P(7, 25.6), P(7, 28), { stroke: C.xanh, sw: 2, mk: "mb" });
  s += text(...P(7, 23), "quạt", { size: 12, anchor: "middle" });
  s += R(18, 24.2, 21.2, 25, C.xanh);
  s += text(...P(19.6, 23), "MQ-2", { size: 12, anchor: "middle", bold: true, color: C.xanh });
  // bep
  s += R(7, 17, 15, 23, "#9e9e9e") + circ(...P(11, 20), 1.6 * S, "#7a7a7a") + circ(...P(11, 20), 0.6 * S, "#333");
  s += text(...P(16, 21.5), "bếp giả", { size: 13, bold: true });
  // ong gas
  s += pline([P(41, -3), P(41, 3.5)], { stroke: C.ong, sw: 6 });
  s += R(33, 1.5, 40, 5.5, C.dong, { rx: 3 });
  s += line(P(39.2, 3.5), P(33.8, 3.5), { stroke: C.chu, sw: 2, mk: "mx" });
  s += text(...P(36.5, 6.2), "van", { size: 12, bold: true, anchor: "middle" });
  s += pline([P(40, 3.5), P(41, 3.5)], { stroke: C.ong, sw: 6 });
  s += pline([P(33, 3.5), P(11, 3.5), P(11, 17)], { stroke: C.ong, sw: 6 });
  s += text(...P(20, 4.5), "ống silicon Ø 8–10 mm", { size: 12, anchor: "middle", color: "#9a5b13" });
  s += text(...P(40.3, -3.2), "đầu vào gas", { size: 12, anchor: "end", bold: true, color: "#9a5b13" });
  // linh kien trong hop
  const lk = (x0, y0, x1, y1, mau, t) => R(x0, y0, x1, y1, mau, { sw: 1 }) + text(...P((x0 + x1) / 2, (y0 + y1) / 2 - 0.35), t, { size: 11, anchor: "middle", color: "#fff", bold: true });
  s += lk(31.2, 7, 40.7, 23.5, "#5d4037", "") + lk(32.7, 10, 39.2, 20, "#263238", "ESP32");
  s += text(...P(35.95, 21.8), "2 breadboard", { size: 10, anchor: "middle", color: "#fff" });
  s += lk(41.2, 7, 44.2, 12, "#1f5fae", "");
  s += lk(41.6, 13, 44.4, 17.5, "#b71c1c", "") + lk(41.6, 19, 44.4, 23.5, "#1565c0", "");
  s += text(...P(46.5, 9.8), "Relay", { size: 12, bold: true });
  s += text(...P(46.5, 15.6), "L298N", { size: 12, bold: true }) + text(...P(46.5, 21.6), "LM2596", { size: 12, bold: true });
  s += textNhieu(...P(46.5, 14.4), ["L298N, LM2596 dán đứng", "lên mặt trong vách I"], { size: 11, color: C.phu });
  s += R(33, 24.3, 35, 25.4, "#222") + text(...P(34, 26.4), "jack DC", { size: 11, anchor: "middle" });
  s += R(38.5, 24.3, 40.5, 25.4, "#555") + text(...P(39.5, 27.6), "công tắc", { size: 11, anchor: "middle" });
  // lo vach phai
  s += circ(...P(30.25, 3.5), 6, "#fff", { sw: 2 }) + circ(...P(30.25, 20), 6, "#fff", { sw: 2 });
  s += text(...P(29.3, 20.6), "lỗ dây Ø 10", { size: 11, anchor: "end", color: C.phu });
  s += text(...P(29.3, 1.6), "lỗ ống Ø 11", { size: 11, anchor: "end", color: C.phu });
  // kich thuoc
  s += kichThuoc(P(0, 0), P(30, 0), "30 cm (phòng bếp)", { lech: 80 });
  s += kichThuoc(P(30, 0), P(45, 0), "15 cm (hộp ĐK)", { lech: 80 });
  s += kichThuoc(P(45.5, 0), P(45.5, 25), "25 cm", { lech: 230 });
  s += text(OX + 15 * S, 78, "phía sau ↑", { size: 14, bold: true, anchor: "middle" });
  return svg(1260, 760, s, "MẶT BẰNG: NHÌN TỪ TRÊN XUỐNG (ĐÃ BỎ TRẦN VÀ NẮP HỘP)");
}

// =====================================================================
// HINH 6: NAP HOP DIEU KHIEN
// =====================================================================
function hinhNapHop() {
  const S = 20, OX = 90, OY = 620;
  const P = (x, y) => [OX + x * S, OY - y * S];
  let s = rect(...P(0, 25), 14.5 * S, 25 * S, "#e9eef5");
  const lo = (x, y, r, fill, t, ghi) => {
    s += circ(...P(x, y), r * S, fill, { sw: 2 });
    if (!t) return;
    s += line([P(x, y)[0] + r * S + 4, P(x, y)[1]], [OX + 14.5 * S + 40, P(x, y)[1]], { stroke: C.phu, sw: 1, dash: "3 3" });
    s += text(OX + 14.5 * S + 48, P(x, y)[1] - 2, t, { size: 15, bold: true });
    s += text(OX + 14.5 * S + 48, P(x, y)[1] + 17, ghi, { size: 13, color: C.phu });
  };
  lo(10.5, 4, 0.35, "#d32f2f", "LED xanh và LED đỏ", "khoan Ø 5 mm, nhét LED từ dưới lên");
  lo(4, 4, 0.35, "#2e9d3a");
  lo(7.25, 11, 0.65, "#222", "Còi 5V", "khoan Ø 12 mm, dán keo nến mặt dưới");
  lo(7.25, 18, 0.8, "#1e5bd8", "Nút RESET DS-212", "khoan Ø 16 mm");
  s += text(...P(4, 2.2), "BÌNH THƯỜNG", { size: 9, anchor: "middle", bold: true });
  s += text(...P(10.5, 2.2), "RÒ GAS", { size: 9, anchor: "middle", bold: true });
  s += text(...P(7.25, 15.6), "RESET", { size: 10, anchor: "middle", bold: true });
  [[1, 1], [13.5, 1], [1, 24], [13.5, 24]].forEach(([x, y]) => { s += circ(...P(x, y), 4, "#fff"); });
  s += kichThuoc(P(0, 0), P(14.5, 0), "14,5 cm", { lech: 28 });
  s += kichThuoc(P(0, 0), P(0, 25), "25 cm", { lech: -28, phai: false });
  s += text(...P(7.25, -3.4), "phía trước (phía người xem)", { size: 13, anchor: "middle", bold: true });
  s += textNhieu(OX + 14.5 * S + 48, 140, [
    "4 góc: bắt vít hoặc dán băng dính 2 mặt",
    "để mở nắp ra sửa dây được.",
    "Dây LED, còi, nút để dài khoảng 20 cm",
    "rồi mới cắm vào board bên dưới.",
  ], { size: 14 });
  return svg(860, 700, s, "NẮP HỘP ĐIỀU KHIỂN");
}

// =====================================================================
// HINH 7: DUONG ONG GAS VA NOI DIEN CHO VAN
// =====================================================================
function hinhDuongOng() {
  let s = "";
  const Y = 210;
  // lon gas
  s += rect(40, 120, 70, 170, "#d84315", { rx: 14 });
  s += rect(58, 100, 34, 22, "#9e9e9e", { rx: 4 });
  s += rect(92, 106, 28, 8, "#757575");
  s += textNhieu(75, 205, ["Lon", "gas", "xịt"], { size: 14, bold: true, color: "#fff", anchor: "middle" });
  s += textNhieu(75, 318, ["Lon gas mini", "(cầm tay)"], { size: 13, anchor: "middle" });
  // ong ngan
  s += pline([[120, 110], [150, 110], [150, Y], [200, Y]], { stroke: C.ong, sw: 12 });
  s += text(150, 92, "ống silicon ngắn", { size: 12, anchor: "middle", color: "#9a5b13" });
  // duoi chuot + van
  const kep = (x) => rect(x - 4, Y - 10, 8, 20, "#9e9e9e", { sw: 1 });
  s += rect(200, Y - 6, 40, 12, C.dong, { sw: 1 }) + kep(212);
  s += rect(240, Y - 26, 110, 52, C.dong, { rx: 6 });
  s += rect(265, Y - 96, 60, 70, "#263238", { rx: 4 });
  s += text(295, Y - 55, "cuộn", { size: 12, color: "#fff", anchor: "middle" }) + text(295, Y - 40, "12V", { size: 12, color: "#fff", anchor: "middle" });
  s += line([258, Y + 12], [332, Y + 12], { stroke: C.chu, sw: 3, mk: "mx" });
  s += text(295, Y + 50, "mũi tên trên thân van", { size: 12, anchor: "middle", color: C.phu });
  s += text(295, Y + 66, "chỉ về phía bếp", { size: 12, anchor: "middle", color: C.phu });
  s += rect(350, Y - 6, 40, 12, C.dong, { sw: 1 }) + kep(378);
  s += text(232, Y + 32, "đuôi chuột 1/2\"", { size: 12, anchor: "end" });
  s += text(360, Y + 32, "đuôi chuột 1/2\"", { size: 12 });
  s += text(295, Y + 92, "VAN ĐIỆN TỪ 12V THƯỜNG ĐÓNG", { size: 13, anchor: "middle", bold: true });
  s += line([281, Y - 96], [281, Y - 122], { stroke: C.do, sw: 2.5 }) + line([309, Y - 96], [309, Y - 122], { stroke: "#111", sw: 2.5 });
  s += text(318, Y - 108, "2 dây sang relay", { size: 12, color: C.phu });
  // ong dai -> bep -> MQ-2
  s += pline([[390, Y], [700, Y], [700, Y + 40]], { stroke: C.ong, sw: 12 });
  s += text(545, Y - 14, "ống silicon Ø 8–10 mm (luồn qua vách ngăn)", { size: 12, anchor: "middle", color: "#9a5b13" });
  s += rect(640, Y + 40, 120, 50, "#9e9e9e");
  s += `<ellipse cx="700" cy="${Y + 40}" rx="34" ry="9" fill="#7a7a7a" stroke="${C.net}" stroke-width="1.5"/>`;
  s += text(700, Y + 74, "bếp giả", { size: 13, anchor: "middle", bold: true });
  for (let i = 0; i < 3; i++) s += `<path d="M ${690 + i * 10} ${Y + 28} q 10 -18 0 -36" fill="none" stroke="#b0bec5" stroke-width="2.5"/>`;
  s += line([735, Y + 5], [800, Y + 5], { stroke: C.cam, sw: 2, dash: "5 4", mk: "mc" });
  s += rect(805, Y - 14, 48, 34, C.xanh, { rx: 3 }) + circ(822, Y + 3, 10, "#c8c8c8");
  s += text(829, Y - 22, "MQ-2", { size: 13, anchor: "middle", bold: true, color: C.xanh });
  s += text(768, Y - 4, "6–8 cm", { size: 12, anchor: "middle", color: C.cam, bold: true });
  s += textNhieu(40, 380, [
    "• Quấn 5–6 vòng băng tan vào ren đuôi chuột trước khi vặn vào van.",
    "• Mỗi đầu ống siết 1 kẹp ống (cổ dê nhỏ) hoặc 2 vòng dây rút.",
    "• Van và ống nằm trong hộp điều khiển, chỉ đầu vào ló ra mặt trước hộp.",
  ], { size: 14 });

  // So do dien van
  const Y2 = 560;
  s += text(470, Y2 - 40, "NỐI ĐIỆN CHO VAN", { size: 16, bold: true, anchor: "middle" });
  s += rect(60, Y2, 130, 90, "#37474f", { rx: 6 }) + textNhieu(125, Y2 + 35, ["Adapter", "12V – 2A"], { size: 14, color: "#fff", anchor: "middle", bold: true });
  s += text(200, Y2 + 4, "+12V", { size: 13, bold: true, color: C.do }) + text(200, Y2 + 82, "GND", { size: 13, bold: true });
  s += rect(330, Y2 - 10, 150, 110, "#1f5fae", { rx: 6 });
  s += text(405, Y2 + 30, "Relay 5V", { size: 15, bold: true, color: "#fff", anchor: "middle" });
  s += text(405, Y2 + 50, "IN ← GPIO16", { size: 12, color: "#fff", anchor: "middle" });
  s += text(338, Y2 + 17, "COM", { size: 12, color: "#fff", bold: true });
  s += text(470, Y2 + 77, "NO", { size: 12, color: "#fff", anchor: "end", bold: true });
  s += pline([[190, Y2 + 12], [330, Y2 + 12]], { stroke: C.do, sw: 3 });
  s += pline([[480, Y2 + 72], [640, Y2 + 72]], { stroke: C.do, sw: 3 });
  s += pline([[190, Y2 + 92], [190, Y2 + 150], [860, Y2 + 150], [860, Y2 + 72], [820, Y2 + 72]], { stroke: "#111", sw: 3 });
  // cuon van
  s += rect(640, Y2 + 50, 180, 44, "#263238", { rx: 4 }) + text(730, Y2 + 78, "cuộn van 12V", { size: 13, color: "#fff", anchor: "middle", bold: true });
  // diode song song
  s += pline([[660, Y2 + 72], [660, Y2 - 10], [715, Y2 - 10]], { stroke: C.net, sw: 2 });
  s += pline([[745, Y2 - 10], [800, Y2 - 10], [800, Y2 + 72]], { stroke: C.net, sw: 2 });
  s += poly([[745, Y2 - 22], [745, Y2 + 2], [717, Y2 - 10]], "#fff", { sw: 2 });
  s += line([715, Y2 - 24], [715, Y2 + 4], { sw: 3 });
  s += text(730, Y2 - 32, "1N4007", { size: 13, anchor: "middle", bold: true });
  s += textNhieu(870, Y2 - 20, ["Vạch trắng trên diode", "quay về phía +12V", "(phía chân NO)."], { size: 13, color: C.do });
  s += textNhieu(40, Y2 + 200, [
    "Relay hút (GPIO16 xuống mức thấp) → COM nối NO → van có 12V → van mở, gas đi qua.",
    "Relay nhả hoặc mất điện → van mất điện → lò xo đóng van lại, gas bị chặn.",
    "Cuộn van không phân cực, nhưng diode thì có chiều: lắp ngược sẽ chập nguồn 12V khi relay đóng.",
  ], { size: 14 });
  return svg(1100, 860, s, "ĐƯỜNG ỐNG GAS VÀ CÁCH NỐI VAN");
}

(async () => {
  const hinh = {
    "lap-rap-tong-the": hinhTongThe(),
    "lap-rap-cat-tam": hinhCatTam(),
    "lap-rap-vach-trai": hinhVachTrai(),
    "lap-rap-vach-sau": hinhVachSau(),
    "lap-rap-mat-bang": hinhMatBang(),
    "lap-rap-nap-hop": hinhNapHop(),
    "lap-rap-duong-ong": hinhDuongOng(),
  };
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 2 });
  for (const [ten, noiDung] of Object.entries(hinh)) {
    await p.setContent(`<html><body style="margin:0">${noiDung}</body></html>`);
    await p.locator("svg").screenshot({ path: path.join(RA, ten + ".png") });
    console.log("Da tao", ten);
  }
  await b.close();
})();
