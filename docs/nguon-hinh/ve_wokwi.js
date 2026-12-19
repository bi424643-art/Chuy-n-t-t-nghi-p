// Ve hinh mach mo phong Wokwi tu wokwi/diagram.json bang bo linh kien do hoa @wokwi/elements.
// Chay: NODE_PATH=<thu muc co playwright + @wokwi/elements> node docs/nguon-hinh/ve_wokwi.js
// Ra: docs/hinh/wokwi-binh-thuong.png, docs/hinh/wokwi-ro-gas.png
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const GOC = path.join(__dirname, "..", "..");
const SO_DO = JSON.parse(fs.readFileSync(path.join(GOC, "wokwi", "diagram.json"), "utf8"));
const BUNDLE = require.resolve("@wokwi/elements/dist/wokwi-elements.bundle.js");
const LE = 40; // le xung quanh hinh (px)

// Module relay khong co trong @wokwi/elements -> tu ve, kich thuoc va chan giong ban Wokwi
const RELAY_SVG = `<svg width="102" height="66" viewBox="0 0 102 66" xmlns="http://www.w3.org/2000/svg">
 <rect x="0" y="0" width="102" height="66" rx="3" fill="#1f5fae"/>
 <rect x="22" y="8" width="44" height="40" rx="2" fill="#2b7bd6" stroke="#174a87"/>
 <text x="44" y="25" font-size="6" fill="#e8f1ff" text-anchor="middle" font-family="Arial">SRD-05VDC</text>
 <text x="44" y="34" font-size="5" fill="#e8f1ff" text-anchor="middle" font-family="Arial">SL-C</text>
 <circle cx="16" cy="56" r="2.5" fill="#ff4040"/>
 ${[15, 29, 43].map((y) => `<rect x="0" y="${y - 2}" width="9" height="4" fill="#c9c9c9"/>`).join("")}
 ${[15, 33, 51].map((y) => `<rect x="80" y="${y - 7}" width="20" height="14" fill="#1a8f3a" stroke="#0e5a23"/><circle cx="90" cy="${y}" r="4" fill="#d9d9d9" stroke="#777"/>`).join("")}
 <text x="12" y="17" font-size="5" fill="#fff" font-family="Arial">VCC</text>
 <text x="12" y="31" font-size="5" fill="#fff" font-family="Arial">GND</text>
 <text x="12" y="45" font-size="5" fill="#fff" font-family="Arial">IN</text>
 <text x="70" y="17" font-size="5" fill="#fff" font-family="Arial" text-anchor="end">NC</text>
 <text x="70" y="35" font-size="5" fill="#fff" font-family="Arial" text-anchor="end">COM</text>
 <text x="70" y="53" font-size="5" fill="#fff" font-family="Arial" text-anchor="end">NO</text>
</svg>`;
const RELAY_CHAN = { VCC: [0, 15], GND: [0, 29], IN: [0, 43], NC: [102, 15], COM: [102, 33], NO: [102, 51] };

// Nhan giai thich (chi tren hinh, khong co trong Wokwi)
// [chu, x, y, canh] theo toa do so do; canh: "giua" | "trai" | "phai"
const NHAN = {
  gas: ["Cảm biến MQ-2 (GPIO34)", -351, 104, "giua"],
  btnReset: ["Nút RESET (GPIO32)", -196, 108, "giua"],
  ledQuat: ["Quạt hút (GPIO14)", -92, 133, "phai"],
  ledDo: ["LED đỏ (GPIO21)", 195, -22, "trai"],
  ledXanh: ["LED xanh (GPIO18)", 275, 34, "trai"],
  coi: ["Còi (GPIO23)", 380, -125, "trai"],
  relay: ["Relay van (GPIO16)", 251, 116, "giua"],
  ledVan: ["Van gas", 415, 134, "giua"],
  servo: ["Servo cửa sổ (GPIO13)", 330, 292, "trai"],
};

const TRANG_THAI = {
  "binh-thuong": {
    tieuDe: "Trạng thái bình thường: LED xanh sáng, van mở, cửa đóng, quạt tắt",
    ppm: 400, ledXanh: true, ledDo: false, coi: false, gocCua: 0, quat: false, relay: true,
  },
  "ro-gas": {
    tieuDe: "Phát hiện rò gas: LED đỏ, còi kêu, quạt chạy, cửa mở, van khóa",
    ppm: 5000, ledXanh: false, ledDo: true, coi: true, gocCua: 90, quat: true, relay: false,
  },
};

function html(tt) {
  const phan = SO_DO.parts.map((p) => {
    const kieu = `left:${p.left}px;top:${p.top}px`;
    if (p.type === "wokwi-relay-module")
      return `<div id="${p.id}" class="p" style="${kieu};width:102px;height:66px">${RELAY_SVG}</div>`;
    const tag = p.type;
    const at = Object.entries(p.attrs || {}).map(([k, v]) => `${k}="${v}"`).join(" ");
    return `<${tag} id="${p.id}" class="p" style="${kieu}" ${at}></${tag}>`;
  }).join("\n");
  return `<!doctype html><html><head><meta charset="utf-8">
<script src="file://${BUNDLE}"></script>
<style>
 body{margin:0;background:#fff;font-family:Arial,sans-serif}
 #khung{position:relative}
 .p{position:absolute}
 #day{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
 .nhan{position:absolute;font-size:12px;color:#1d2b36;white-space:nowrap;background:rgba(255,255,255,.85);padding:1px 3px;border-radius:2px}
 #tieude{position:absolute;font-size:15px;font-weight:bold;color:#1d2b36}
</style></head><body><div id="khung">${phan}<svg id="day"></svg></div>
<script>
const SO_DO=${JSON.stringify(SO_DO)}, RELAY_CHAN=${JSON.stringify(RELAY_CHAN)}, NHAN=${JSON.stringify(NHAN)}, TT=${JSON.stringify(tt)};
</script></body></html>`;
}

// Chay trong trinh duyet: dat trang thai, tinh vi tri chan, ve day
function veTrongTrang() {
  const $ = (id) => document.getElementById(id);
  $("ledXanh").value = TT.ledXanh;
  $("ledDo").value = TT.ledDo;
  $("ledQuat").value = TT.quat;
  $("ledVan").value = TT.relay;
  $("coi").hasSignal = TT.coi;
  $("servo").angle = TT.gocCua;
  $("gas").ledPower = true;
  $("gas").ledD0 = TT.ppm > 1000;
  $("esp").ledPower = true;

  const p = Object.fromEntries(SO_DO.parts.map((x) => [x.id, x]));
  const chan = (ten) => {
    const [id, ...r] = ten.split(":");
    const pin = r.join(":");
    const x = p[id];
    if (!x) return null;
    if (x.type === "wokwi-relay-module") { const c = RELAY_CHAN[pin]; return [x.left + c[0], x.top + c[1]]; }
    const info = ($(id).pinInfo || []).find((q) => q.name === pin);
    if (!info) throw new Error("Khong thay chan " + ten);
    return [x.left + info.x, x.top + info.y];
  };
  // Dinh tuyen giong Wokwi: "h10" / "v-20" tinh tu chan dau; sau "*" tinh nguoc tu chan cuoi
  const tuyen = (a, b, lenh) => {
    const dau = [a], cuoi = [b];
    let trongCuoi = false;
    for (const l of lenh) {
      if (l === "*") { trongCuoi = true; continue; }
      const ds = trongCuoi ? cuoi : dau, t = ds[ds.length - 1], n = parseFloat(l.slice(1));
      ds.push(l[0] === "h" ? [t[0] + n, t[1]] : [t[0], t[1] + n]);
    }
    const u = dau[dau.length - 1], v = cuoi[cuoi.length - 1];
    const giua = u[0] === v[0] || u[1] === v[1] ? [] : [[v[0], u[1]]];
    return [...dau, ...giua, ...cuoi.reverse()];
  };
  let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
  const mo = (x, y) => { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); };
  for (const x of SO_DO.parts) { const e = $(x.id), r = e.getBoundingClientRect(); mo(x.left, x.top); mo(x.left + r.width, x.top + r.height); }
  let svg = "";
  for (const [a, b, mau, lenh] of SO_DO.connections) {
    if (a.startsWith("$") || b.startsWith("$")) continue;
    const A = chan(a), B = chan(b);
    if (!A || !B) continue;
    const d = tuyen(A, B, lenh || []);
    d.forEach(([x, y]) => mo(x, y));
    const pts = d.map((q) => q.join(",")).join(" ");
    svg += `<polyline points="${pts}" fill="none" stroke="${mau === "black" ? "#222" : mau}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>`;
    svg += [A, B].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="${mau === "black" ? "#222" : mau}"/>`).join("");
  }
  // Nhan
  for (const [chu, x, y, canh] of Object.values(NHAN)) {
    const el = document.createElement("div");
    el.className = "nhan"; el.textContent = chu;
    el.style.left = x + "px"; el.style.top = y + "px";
    el.style.transform = canh === "giua" ? "translateX(-50%)" : canh === "phai" ? "translateX(-100%)" : "none";
    $("khung").appendChild(el); mo(x - 130, y); mo(x + 130, y + 16);
  }
  const dx = -minX + 40, dy = -minY + 70;
  const k = $("khung"); k.style.left = dx + "px"; k.style.top = dy + "px";
  const s = $("day"); s.innerHTML = svg;
  s.setAttribute("width", maxX + 40); s.setAttribute("height", maxY + 40);
  s.style.left = "0px"; s.style.top = "0px";
  const t = document.createElement("div"); t.id = "tieude"; t.textContent = TT.tieuDe;
  t.style.left = minX + "px"; t.style.top = minY - 50 + "px"; k.appendChild(t);
  return { w: Math.ceil(maxX - minX + 80), h: Math.ceil(maxY - minY + 110) };
}

(async () => {
  const b = await chromium.launch();
  for (const [ten, tt] of Object.entries(TRANG_THAI)) {
    const tam = path.join(require("os").tmpdir(), `wokwi-${ten}.html`);
    fs.writeFileSync(tam, html(tt));
    const pg = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 1400, height: 900 } });
    await pg.goto("file://" + tam);
    await pg.waitForTimeout(1000);
    const kt = await pg.evaluate(veTrongTrang);
    await pg.waitForTimeout(500);
    const ra = path.join(GOC, "docs", "hinh", `wokwi-${ten}.png`);
    await pg.screenshot({ path: ra, clip: { x: 0, y: 0, width: kt.w, height: kt.h } });
    console.log("Da tao", ra, kt);
    await pg.close();
  }
  await b.close();
})();
