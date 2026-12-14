// Tao slide thuyet trinh: node tao_slide.js  (can: npm i pptxgenjs react react-dom react-icons sharp)
// Bo cuc va trinh tu theo slide de tai goc, noi dung viet lai va mo rong.
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa6");

const HINH = path.join(__dirname, "..", "docs", "hinh");
const RA = path.join(__dirname, "BaoGasESP32_ThuyetTrinh.pptx");
const APPLY_THEME = process.env.APPLY_THEME; // duong dan toi apply_theme.js (tuy chon)

const THEME = {
  name: "Bep An Toan",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1F2A37", lt1: "FFFFFF", dk2: "33475B", lt2: "F3F5F7",
    accent1: "E8590C", accent2: "2F9E44", accent3: "E8A400", accent4: "C92A2A",
    accent5: "1971C2", accent6: "52606D", hlink: "1971C2", folHlink: "6D2E46",
  },
};
const H = THEME.colors; // ma hex cho cac tuy chon chi nhan hex

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "He thong giam sat ro ri khi gas nha bep - ESP32";
const C = pres.SchemeColor;

// ------------------------------------------------------------------ layouts
pres.defineSlideMaster({
  title: "TIEU_DE",
  background: { color: H.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.25, w: 5.6, h: 1.9, fontSize: 34, bold: true,
      color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.3, w: 5.6, h: 0.9, fontSize: 16,
      color: "F7B08A", valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "NOI_DUNG",
  background: { color: H.lt1 },
  margin: [0.5, 0.5, 0.45, 0.5],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.25, w: 9.0, h: 0.65, fontSize: 28, bold: true,
      color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: "Hệ thống giám sát rò rỉ khí gas nhà bếp · ESP32",
      options: { x: 0.5, y: 5.25, w: 6, h: 0.25, fontSize: 10, color: C.accent6, margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.25, w: 0.5, h: 0.25, fontSize: 10, color: H.accent6, align: "right" },
});
pres.defineSlideMaster({
  title: "PHAN",
  background: { color: H.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 0.9, w: 8.4, h: 1.0, fontSize: 36, bold: true,
      color: C.background1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 1.95, w: 8.4, h: 0.9, fontSize: 18,
      color: "F7B08A", valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});

// ------------------------------------------------------------------ helpers
async function icon(Ic, color = "#FFFFFF") {
  const svg = renderToStaticMarkup(React.createElement(Ic, { color, size: 256 }));
  const png = await sharp(Buffer.from(svg)).resize(256, 256).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}
async function kichThuoc(ten) {
  const m = await sharp(path.join(HINH, ten)).metadata();
  return { w: m.width, h: m.height };
}
// Dat anh vua khung (giu ti le), can giua
async function anh(slide, ten, x, y, w, h, ten_doi_tuong) {
  const k = await kichThuoc(ten);
  const s = Math.min(w / k.w, h / k.h);
  const ww = k.w * s, hh = k.h * s;
  slide.addImage({ path: path.join(HINH, ten), x: x + (w - ww) / 2, y: y + (h - hh) / 2, w: ww, h: hh,
    altText: ten_doi_tuong, objectName: ten_doi_tuong });
}
function noiDung(tieuDe, phan) {
  const s = pres.addSlide({ masterName: "NOI_DUNG", sectionTitle: phan });
  s.addText(tieuDe, { placeholder: "title" });
  return s;
}
function chu(slide, text, o) {
  slide.addText(text, Object.assign({ isTextBox: true, fontSize: 14, color: C.text1, margin: 0, valign: "top" }, o));
}
// The (card) nen nhat, co bong
function the(slide, x, y, w, h, o = {}) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.08, fill: { color: o.nen || C.background2 },
    line: o.vien ? { color: o.vien, width: 1.25 } : { type: "none" },
    shadow: o.bong === false ? undefined : { type: "outer", color: "000000", opacity: 0.12, blur: 4, offset: 1.5, angle: 90 },
    objectName: o.ten,
  });
}
async function huyHieu(slide, Ic, x, y, d = 0.5, mau = C.accent1) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: mau }, line: { type: "none" } });
  slide.addImage({ data: await icon(Ic), x: x + d * 0.22, y: y + d * 0.22, w: d * 0.56, h: d * 0.56 });
}
const dong = (arr) => arr.map((t, i) => {
  const r = typeof t === "string" ? { text: t, options: {} } : t;
  r.options = Object.assign({ bullet: { indent: 14 }, paraSpaceAfter: 5 }, r.options, i < arr.length - 1 ? { breakLine: true } : {});
  return r;
});
function muiTen(slide, x1, y1, x2, y2, mau = H.dk1) {
  slide.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.0001, h: Math.abs(y2 - y1) || 0.0001,
    flipH: x2 < x1, flipV: y2 < y1, line: { color: mau, width: 1.5, endArrowType: "triangle" } });
}
function doan(slide, x1, y1, x2, y2, mau = H.dk1) {
  slide.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.0001, h: Math.abs(y2 - y1) || 0.0001,
    flipH: x2 < x1, flipV: y2 < y1, line: { color: mau, width: 1.5 } });
}

(async () => {
  // =================================================================== 1. TIEU DE
  pres.addSection({ title: "Mở đầu" });
  let s = pres.addSlide({ masterName: "TIEU_DE", sectionTitle: "Mở đầu" });
  s.addText("Hệ thống giám sát rò rỉ khí gas nhà bếp", { placeholder: "title" });
  s.addText("Cảnh báo từ xa · Tự động khóa van gas · Nguồn dự phòng – ứng dụng vi điều khiển ESP32", { placeholder: "body" });
  chu(s, [{ text: "Sinh viên thực hiện: ……………………………", options: { breakLine: true } },
          { text: "Giảng viên hướng dẫn: ……………………………" }],
     { x: 0.6, y: 4.45, w: 5.6, h: 0.6, fontSize: 14, color: "CBD2D9", paraSpaceAfter: 4 });
  const ic3 = [[fa.FaFireFlameCurved, "Phát hiện sớm"], [fa.FaLock, "Khóa van gas"], [fa.FaTelegram, "Báo điện thoại"], [fa.FaBatteryThreeQuarters, "Chạy khi mất điện"]];
  for (let i = 0; i < ic3.length; i++) {
    const y = 0.95 + i * 1.05;
    await huyHieu(s, ic3[i][0], 6.95, y, 0.72);
    chu(s, ic3[i][1], { x: 7.85, y: y + 0.18, w: 1.9, h: 0.4, fontSize: 15, color: C.background1, bold: true });
  }
  s.addNotes("Giới thiệu đề tài: kế thừa mô hình cảnh báo rò rỉ gas và thông gió tự động bằng ESP32, mở rộng thêm 3 chức năng: cảnh báo từ xa qua Telegram, tự khóa van gas bằng van điện từ thường đóng và nguồn dự phòng UPS.");

  // =================================================================== 2. LY DO
  s = noiDung("Lý do chọn đề tài", "Mở đầu");
  chu(s, "Vì sao gas rò rỉ trong bếp nguy hiểm", { x: 0.5, y: 1.05, w: 4.3, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  const so = [["1,5–2×", "LPG nặng hơn không khí: chìm xuống, tích tụ sát sàn bếp"],
              ["1,8–9,5%", "giới hạn nổ của LPG trong không khí"],
              ["1 tia lửa", "từ công tắc đèn, ổ cắm hay rơ-le tủ lạnh là đủ kích nổ"]];
  so.forEach(([a, b], i) => {
    const y = 1.5 + i * 1.18;
    the(s, 0.5, y, 4.3, 1.0, { ten: "the-so-" + i });
    chu(s, a, { x: 0.65, y: y + 0.1, w: 1.55, h: 0.8, fontSize: 26, bold: true, color: C.accent1, valign: "middle", fontFace: THEME.headFontFace });
    chu(s, b, { x: 2.25, y: y + 0.1, w: 2.45, h: 0.8, fontSize: 14, valign: "middle" });
  });
  chu(s, "Khoảng trống của các giải pháp hiện có", { x: 5.2, y: 1.05, w: 4.3, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  const ktr = [[fa.FaHouseCircleXmark, "Vắng nhà, ban đêm", "Đầu báo chỉ hú tại chỗ, không ai nghe thấy"],
               [fa.FaFaucetDrip, "Chỉ báo, không cắt nguồn", "Gas vẫn tiếp tục xì ra trong khi chờ người xử lý"],
               [fa.FaPlugCircleXmark, "Mất điện", "Thiết bị tắt đúng lúc cần, quạt hút ngừng"]];
  for (let i = 0; i < ktr.length; i++) {
    const y = 1.5 + i * 1.18;
    await huyHieu(s, ktr[i][0], 5.2, y + 0.15, 0.6, C.text1);
    chu(s, ktr[i][1], { x: 6.0, y: y + 0.08, w: 3.5, h: 0.35, fontSize: 15, bold: true });
    chu(s, ktr[i][2], { x: 6.0, y: y + 0.43, w: 3.5, h: 0.55, fontSize: 14, color: C.accent6 });
  }
  s.addNotes("Nêu cơ chế gây nổ và 3 khoảng trống: vắng nhà không ai biết, thiết bị chỉ báo mà không cắt nguồn gas, và mất điện thì hệ thống tắt. Ba khoảng trống này chính là 3 hướng mở rộng của đề tài.");

  // =================================================================== 3. MUC TIEU
  s = noiDung("Mục tiêu đề tài", "Mở đầu");
  the(s, 0.5, 1.05, 9.0, 0.95, { nen: C.text1, bong: false, ten: "muc-tieu-tong-quat" });
  chu(s, [{ text: "Mục tiêu tổng quát  ", options: { bold: true, color: "F7B08A" } },
          { text: "Thiết kế, thi công mô hình giám sát rò rỉ gas cho bếp gia đình dùng ESP32: tự xử lý tại chỗ (thông gió, khóa van), báo về điện thoại chủ nhà và vẫn hoạt động khi mất điện lưới.", options: { color: "FFFFFF" } }],
     { x: 0.75, y: 1.12, w: 8.5, h: 0.8, fontSize: 14, valign: "middle" });
  const mt = [[fa.FaWaveSquare, "Thu nhận & xử lý tín hiệu", "ADC 12-bit, lọc trung bình trượt, vùng trễ và xác nhận lỗi để hạn chế báo động giả"],
              [fa.FaFan, "Phản ứng tại chỗ theo mức", "LED 3 màu, còi, servo mở cửa sổ, quạt hút PWM 2 tốc độ"],
              [fa.FaLock, "Cô lập nguồn gas & báo từ xa", "Van điện từ thường đóng; Telegram Bot gửi cảnh báo và nhận lệnh"],
              [fa.FaBatteryHalf, "Vận hành liên tục, tin cậy", "UPS 3 × 18650, giám sát điện lưới và pin, tự xử lý lỗi cảm biến"]];
  for (let i = 0; i < 4; i++) {
    const x = 0.5 + (i % 2) * 4.6, y = 2.25 + Math.floor(i / 2) * 1.45;
    the(s, x, y, 4.4, 1.25, { ten: "muc-tieu-" + i });
    await huyHieu(s, mt[i][0], x + 0.2, y + 0.3, 0.6, i >= 2 ? C.accent1 : C.text1);
    chu(s, mt[i][1], { x: x + 1.0, y: y + 0.15, w: 3.25, h: 0.35, fontSize: 15, bold: true });
    chu(s, mt[i][2], { x: x + 1.0, y: y + 0.5, w: 3.25, h: 0.7, fontSize: 14, color: C.accent6 });
  }
  s.addNotes("Hai mục tiêu đầu kế thừa mô hình cơ bản; hai mục tiêu sau (viền cam) là phần mở rộng của đề tài.");

  // =================================================================== 4. KHAO SAT
  s = noiDung("Khảo sát giải pháp hiện có", "Mở đầu");
  const ok = { text: "✓", options: { color: H.accent2, bold: true, align: "center" } };
  const no = { text: "✗", options: { color: H.accent4, bold: true, align: "center" } };
  const tuy = { text: "tùy loại", options: { color: H.accent6, align: "center", fontSize: 12 } };
  const hd = (t) => ({ text: t, options: { bold: true, color: "FFFFFF", fill: { color: H.dk1 }, align: "center", valign: "middle" } });
  const c1 = (t, sub) => ({ text: [{ text: t, options: { bold: true, breakLine: !!sub } }].concat(sub ? [{ text: sub, options: { fontSize: 11, color: H.accent6 } }] : []) });
  const rows = [
    [hd("Giải pháp"), hd("Báo tại chỗ"), hd("Thông gió"), hd("Khóa van"), hd("Báo từ xa"), hd("Khi mất điện"), hd("Giá tham khảo")],
    [c1("Đầu báo gas độc lập", "VD: Kawasan GL04, GL08"), ok, no, no, no, tuy, "300 – 450 nghìn"],
    [c1("Bộ báo gas thông minh", "Wi-Fi / ngõ ra relay, VD: GL05"), ok, no, ok, ok, tuy, "1,05 – 1,6 triệu"],
    [c1("Mô hình cơ bản", "ESP32 + MQ-2, thông gió"), ok, ok, no, no, no, "350 – 450 nghìn"],
    [c1("Đề tài này", "kế thừa + 3 mở rộng"), ok, ok, ok, ok, ok, "0,66 – 1,13 triệu*"],
  ].map((r, i) => r.map((c) => {
    const cell = typeof c === "string" ? { text: c, options: { align: "center" } } : JSON.parse(JSON.stringify(c));
    cell.options = Object.assign({ valign: "middle" }, cell.options || {});
    if (i === 4) cell.options.fill = { color: "FFF1E6" };
    return cell;
  }));
  s.addTable(rows, { x: 0.5, y: 1.1, w: 9.0, colW: [2.45, 1.0, 1.0, 1.0, 1.0, 1.1, 1.45], fontSize: 14, color: H.dk1,
    border: { type: "solid", color: "D9DEE3", pt: 0.75 }, rowH: [0.45, 0.68, 0.68, 0.68, 0.68], margin: 0.06, objectName: "bang-khao-sat" });
  chu(s, "* Ước tính chi phí linh kiện mô hình (xem danh sách linh kiện). Giá thiết bị thương mại theo khảo sát của mô hình cơ bản.",
     { x: 0.5, y: 4.55, w: 9.0, h: 0.5, fontSize: 11, color: C.accent6, italic: true });
  s.addNotes("Bảng so sánh theo 5 chức năng. Đề tài là phương án duy nhất có đủ thông gió chủ động, khóa van, báo từ xa và chạy khi mất điện, với chi phí ngang bộ báo gas thông minh.");

  // =================================================================== 5. CO SO LY THUYET - MQ-2
  pres.addSection({ title: "Cơ sở lý thuyết" });
  s = noiDung("Cơ sở lý thuyết: cảm biến khí MQ-2", "Cơ sở lý thuyết");
  const mq = [["1", "Cấu tạo", "Lớp bán dẫn SnO₂ được sợi đốt nung nóng ~200–300 °C để phản ứng hóa học diễn ra ổn định."],
              ["2", "Không khí sạch", "Oxy bám trên bề mặt SnO₂ giữ điện trở cảm biến Rs ở mức cao, điện áp AO thấp."],
              ["3", "Có khí dễ cháy", "LPG, CH₄, H₂, khói phản ứng với oxy bám bề mặt làm Rs giảm, AO tăng theo nồng độ."],
              ["4", "Đặc tính", "Dải 300–10.000 ppm, đáp ứng phi tuyến, trôi theo nhiệt độ và độ ẩm, nên cần hiệu chuẩn trên mô hình."]];
  mq.forEach(([n, t, d], i) => {
    const y = 1.1 + i * 0.97;
    s.addShape(pres.shapes.OVAL, { x: 0.5, y: y + 0.08, w: 0.42, h: 0.42, fill: { color: C.accent1 }, line: { type: "none" } });
    chu(s, n, { x: 0.5, y: y + 0.08, w: 0.42, h: 0.42, fontSize: 15, bold: true, color: C.background1, align: "center", valign: "middle" });
    chu(s, t, { x: 1.1, y, w: 4.6, h: 0.32, fontSize: 15, bold: true });
    chu(s, d, { x: 1.1, y: y + 0.32, w: 4.6, h: 0.6, fontSize: 14, color: C.accent6 });
  });
  the(s, 6.1, 1.1, 3.4, 3.85, { nen: "FFF1E6", ten: "the-lap-dat" });
  await huyHieu(s, fa.FaRulerVertical, 6.3, 1.28, 0.5);
  chu(s, "Quy cách lắp đặt", { x: 6.95, y: 1.36, w: 2.4, h: 0.35, fontSize: 16, bold: true });
  chu(s, dong(["Cách sàn 0,3–0,5 m vì LPG chìm xuống sát sàn",
               "Cách bếp và bình gas 1–1,5 m theo phương ngang",
               "Không đặt trước quạt hút, cửa sổ hay nơi có luồng gió lùa",
               "Tránh nơi hơi nước, dầu mỡ bám trực tiếp"]),
     { x: 6.3, y: 1.95, w: 3.05, h: 2.9, fontSize: 14 });
  s.addNotes("Nguyên lý: điện trở cảm biến giảm khi có khí dễ cháy nên điện áp AO tăng. Vì đáp ứng phi tuyến và phụ thuộc môi trường nên đề tài dùng ngưỡng ADC hiệu chuẩn thực nghiệm, không dùng công thức ppm lý thuyết.");

  // =================================================================== 6. CO SO LY THUYET - MO RONG
  s = noiDung("Cơ sở lý thuyết: các thành phần mở rộng", "Cơ sở lý thuyết");
  const mr = [[fa.FaLock, "Van điện từ thường đóng (NC)",
               ["Không cấp điện: lò xo ép van đóng", "Cấp 12V: cuộn dây hút lõi thép, van mở", "Mất điện hay hỏng mạch: van tự khóa (fail-safe)", "Diode 1N4007 dập xung ngược của cuộn dây"]],
              [fa.FaTelegram, "Telegram Bot API",
               ["ESP32 gọi HTTPS tới api.telegram.org", "sendMessage: gửi cảnh báo, trạng thái", "getUpdates: nhận lệnh /tatcoi, /molai", "Chỉ chấp nhận đúng chat ID của chủ nhà"]],
              [fa.FaCarBattery, "Nguồn dự phòng UPS",
               ["Có điện: adapter nuôi tải và sạc pin", "Mất điện: chuyển sang 3 × 18650 không gián đoạn", "Cầu chia 47k/10k báo trạng thái điện lưới, pin", "Pin yếu: tự khóa van"]]];
  for (let i = 0; i < 3; i++) {
    const x = 0.5 + i * 3.05;
    the(s, x, 1.1, 2.85, 3.85, { ten: "the-mo-rong-" + i });
    await huyHieu(s, mr[i][0], x + 0.2, 1.28, 0.6);
    chu(s, mr[i][1], { x: x + 0.2, y: 1.98, w: 2.5, h: 0.6, fontSize: 15, bold: true });
    chu(s, dong(mr[i][2]), { x: x + 0.2, y: 2.6, w: 2.5, h: 2.3, fontSize: 14 });
  }
  s.addNotes("Ba thành phần mới. Nhấn mạnh việc chọn van THƯỜNG ĐÓNG: hệ thống mất điện hoàn toàn thì gas cũng tự bị khóa. Mô hình dùng van điện từ nước 12V thường đóng (cùng nguyên lý) để minh họa; khi lắp vào bếp thật phải thay bằng van chuyên dụng cho gas, vì van nước loại có màng cần chênh áp tối thiểu khoảng 0,2 bar trong khi gas sau van giảm áp chỉ khoảng 0,03 bar, và gioăng EPDM không chịu được LPG.");

  // =================================================================== 7. SO DO KHOI
  pres.addSection({ title: "Thiết kế hệ thống" });
  s = noiDung("Sơ đồ khối hệ thống", "Thiết kế hệ thống");
  await anh(s, "so-do-khoi.png", 0.5, 1.0, 9.0, 4.15, "so-do-khoi");
  s.addNotes("Khối viền đen kế thừa từ mô hình cơ bản; khối viền cam là phần mở rộng: nút nhấn, giám sát nguồn, relay + van gas, UPS và đường truyền Telegram.");

  // =================================================================== 8. SO DO NOI DAY
  s = noiDung("Sơ đồ nối dây: bảng chân kết nối", "Thiết kế hệ thống");
  const NM = "FFF1E6";
  const chanRows = [["Chân ESP32", "Nối tới", "Ghi chú"],
    ["GPIO34 (ADC1)", "MQ-2 AO qua cầu chia 10k/20k", "tụ lọc 100 nF xuống GND"],
    ["GPIO35 (ADC1)", "Adapter 12V qua cầu chia 47k/10k", "phát hiện mất điện lưới", 1],
    ["GPIO39 (ADC1)", "(+) pin 3S qua cầu chia 47k/10k", "tính % pin dự phòng", 1],
    ["GPIO4", "Nút nhấn xuống GND", "INPUT_PULLUP · nhấn / giữ 3 s", 1],
    ["GPIO18 · 19 · 21", "LED xanh · vàng · đỏ", "nối tiếp 220 Ω"],
    ["GPIO23", "Còi 5V qua transistor S8050", "R base 1 kΩ"],
    ["GPIO13", "Servo MG90S (dây cam)", "PWM 50 Hz, 0° ↔ 90°"],
    ["GPIO14 · 27 · 26", "L298N: ENA · IN1 · IN2", "ENA nhận PWM 1 kHz"],
    ["GPIO16", "Module relay → van gas 12V NC", "relay hút = van mở", 1],
    ["VIN · GND", "5V từ LM2596 · GND chung", "tải 12V lấy thẳng từ UPS"]];
  s.addTable(chanRows.map((r, i) => r.slice(0, 3).map((c, j) => ({ text: c, options: Object.assign(
      i === 0 ? { bold: true, color: "FFFFFF", fill: { color: H.dk1 } } : (r[3] ? { fill: { color: NM } } : {}),
      j === 0 && i > 0 ? { bold: true, fontFace: "Courier New", fontSize: 12 } : {}) }))),
    { x: 0.5, y: 1.0, w: 9.0, colW: [2.1, 3.7, 3.2], fontSize: 13, color: H.dk1, valign: "middle",
      border: { type: "solid", color: "D9DEE3", pt: 0.75 }, rowH: 0.35, margin: 0.05, objectName: "bang-chan" });
  chu(s, [{ text: "■ ", options: { color: "F7B08A" } }, { text: "Hàng nền cam: phần mở rộng. Sơ đồ nối dây chi tiết: docs/hinh/so-do-noi-day.png" }],
     { x: 0.5, y: 4.95, w: 9.0, h: 0.28, fontSize: 11, color: C.accent6, italic: true });
  s.addNotes("Tín hiệu analog chỉ dùng ADC1 (GPIO34, 35, 39) vì ADC2 không dùng được khi bật Wi-Fi. Tải 12V lấy trực tiếp từ UPS.");

  // =================================================================== 9. NGUYEN LY 1
  s = noiDung("Sơ đồ nguyên lý: khối cảm biến và cảnh báo", "Thiết kế hệ thống");
  await anh(s, "nguyen-ly-cam-bien.png", 0.5, 1.15, 4.1, 2.9, "nl-cam-bien");
  await anh(s, "nguyen-ly-led-coi.png", 4.9, 1.15, 4.6, 2.9, "nl-led-coi");
  chu(s, "Cầu chia 10k/20k hạ AO 5V về ≤ 3,3V; trở lớn nên ít tải lên đầu ra cảm biến. Tụ 100 nF tạo lọc thông thấp.",
     { x: 0.5, y: 4.2, w: 4.1, h: 0.85, fontSize: 14, color: C.accent6 });
  chu(s, "LED qua 220 Ω (~6 mA). Còi 5V đóng cắt bằng S8050; diode 1N4148 bảo vệ transistor.",
     { x: 4.9, y: 4.2, w: 4.6, h: 0.85, fontSize: 14, color: C.accent6 });
  s.addNotes("Khác mô hình cơ bản (1k/2k): dùng cầu chia 10k/20k để giảm dòng tải lên chân AO của module MQ-2.");

  // =================================================================== 10. NGUYEN LY 2
  s = noiDung("Sơ đồ nguyên lý: khối quạt hút và van gas", "Thiết kế hệ thống");
  await anh(s, "nguyen-ly-quat-l298n.png", 0.5, 1.15, 4.4, 2.9, "nl-quat");
  await anh(s, "nguyen-ly-van-gas.png", 5.1, 1.15, 4.4, 2.9, "nl-van");
  chu(s, "ENA nhận PWM 1 kHz: 67% khi cảnh báo, 100% khi nguy hiểm. Tụ 470 µF chống sụt áp lúc quạt khởi động. Servo MG90S nối GPIO13.",
     { x: 0.5, y: 4.2, w: 4.4, h: 0.85, fontSize: 14, color: C.accent6 });
  chu(s, [{ text: "Mở rộng: ", options: { bold: true, color: H.accent1 } },
          { text: "relay hút (GPIO16) thì van mở; relay nhả hoặc mất điện thì van đóng. Mô hình dùng van nước 12V NC." }],
     { x: 5.1, y: 4.2, w: 4.4, h: 0.85, fontSize: 14, color: C.accent6 });
  s.addNotes("Van dùng tiếp điểm NO của relay: bình thường relay hút giữ van mở. Bất kỳ sự cố nào làm relay nhả đều dẫn đến khóa gas. Diode 1N4007 mắc song song cuộn van để dập xung ngược. Trong mô hình, van là van điện từ nước 12V thường đóng, chỉ để minh họa việc đóng ngắt; gas thử được xịt trực tiếp vào cảm biến, không đi qua van.");

  // =================================================================== 11. NGUON DU PHONG
  s = noiDung("Khối nguồn dự phòng (UPS)", "Thiết kế hệ thống");
  await anh(s, "nguyen-ly-nguon-ups.png", 0.5, 1.05, 5.3, 2.75, "nl-nguon");
  await anh(s, "bieu-do-thoi-gian-pin.png", 6.0, 1.05, 3.5, 2.75, "bd-pin");
  the(s, 0.5, 3.95, 9.0, 1.1, { nen: "FFF1E6", bong: false, ten: "the-chinh-sach-pin" });
  chu(s, [{ text: "Chính sách năng lượng: ", options: { bold: true, color: H.accent1 } },
          { text: "van thường đóng tốn ~6 W để giữ mở, chiếm phần lớn điện năng khi chạy pin. Khi mất điện lưới, hệ thống báo Telegram; khi pin còn ≤ 20% thì tự khóa van, giữ cảm biến và cảnh báo chạy lâu nhất có thể." }],
     { x: 0.7, y: 4.02, w: 8.6, h: 0.95, fontSize: 14, valign: "middle" });
  s.addNotes("Số giờ trên biểu đồ là tính toán lý thuyết (pin 2600 mAh, dùng được 85%). Cần đo thực tế để đưa vào báo cáo.");

  // =================================================================== 12. PROTEUS
  s = noiDung("Mô phỏng trên Proteus", "Thiết kế hệ thống");
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.05, w: 5.4, h: 3.95, rectRadius: 0.08, fill: { color: C.background2 },
    line: { color: H.accent6, width: 1.25, dashType: "dash" }, objectName: "khung-anh-proteus" });
  chu(s, "[ Chèn ảnh chụp mạch mô phỏng Proteus ]\nvẽ theo docs/huong-dan-proteus.md",
     { x: 0.7, y: 2.6, w: 5.0, h: 0.8, fontSize: 14, color: C.accent6, align: "center", valign: "middle", italic: true });
  chu(s, "Kịch bản kiểm tra", { x: 6.2, y: 1.05, w: 3.3, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  chu(s, dong(["Biến trở giả lập AO của MQ-2",
               "Vặn qua 1500: LED vàng, servo 90°, quạt chạy",
               "Vặn qua 2500: LED đỏ, còi hú, van đóng",
               "Hạ về thấp: LED xanh, van vẫn khóa",
               "Giữ nút 3 s: van mở lại",
               "Rút dây GPIO34: LỖI sau 3 s",
               "Ngắt công tắc 12V: giả lập mất điện"]),
     { x: 6.2, y: 1.5, w: 3.3, h: 3.5, fontSize: 14 });
  s.addNotes("Proteus không mô phỏng Wi-Fi, phần Telegram demo trên mạch thật. Van và UPS thay bằng đèn 12V và công tắc nguồn trong mô phỏng.");

  // =================================================================== 13. LUU DO (ve bang shape)
  pres.addSection({ title: "Thuật toán điều khiển" });
  s = noiDung("Lưu đồ hoạt động tổng quát", "Thuật toán điều khiển");
  const hop = (x, y, w, h, t, o = {}) => {
    s.addShape(o.hinh || pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: o.nen || "FFFFFF" },
      line: { color: o.vien || H.dk1, width: 1.25 }, objectName: o.ten });
    chu(s, t, { x: x + 0.04, y, w: w - 0.08, h, fontSize: o.co || 12, align: "center", valign: "middle", bold: !!o.dam, color: C.text1 });
  };
  const KC = pres.shapes.FLOWCHART_DECISION;
  hop(0.5, 1.15, 1.2, 0.55, "BẮT ĐẦU", { hinh: pres.shapes.FLOWCHART_TERMINATOR, dam: 1, ten: "ld-bat-dau" });
  hop(2.0, 1.1, 1.75, 0.65, "Khởi tạo\nĐÓNG van gas", { ten: "ld-khoi-tao" });
  hop(4.05, 1.1, 1.7, 0.65, "Làm nóng MQ-2\n30 s", { ten: "ld-lam-nong" });
  hop(6.05, 1.1, 2.1, 0.65, "Đọc ADC mỗi 100 ms\nlọc TB trượt N = 10", { ten: "ld-doc-adc", nen: "EEF2F6" });
  muiTen(s, 1.7, 1.425, 2.0, 1.425); muiTen(s, 3.75, 1.425, 4.05, 1.425); muiTen(s, 5.75, 1.425, 6.05, 1.425);
  hop(0.5, 2.15, 2.1, 0.95, "Bất thường\n≥ 3 s?", { hinh: KC, ten: "ld-q-loi" });
  hop(3.2, 2.15, 2.4, 0.95, "ADC > 2500 hoặc\ncảnh báo > 45 s?", { hinh: KC, ten: "ld-q-nguy" });
  hop(6.2, 2.15, 2.0, 0.95, "ADC > 1500?", { hinh: KC, ten: "ld-q-canh" });
  doan(s, 7.1, 1.75, 7.1, 1.95); doan(s, 7.1, 1.95, 1.55, 1.95); muiTen(s, 1.55, 1.95, 1.55, 2.15);
  muiTen(s, 2.6, 2.625, 3.2, 2.625); muiTen(s, 5.6, 2.625, 6.2, 2.625);
  chu(s, "Không", { x: 2.62, y: 2.35, w: 0.6, h: 0.25, fontSize: 11, color: C.accent6, align: "center" });
  chu(s, "Không", { x: 5.62, y: 2.35, w: 0.6, h: 0.25, fontSize: 11, color: C.accent6, align: "center" });
  const kq = [[0.5, 2.1, "LỖI CẢM BIẾN\nkhóa van · thông gió", "E9ECEF", "495057", 1.55],
              [3.3, 2.2, "NGUY HIỂM\nkhóa van · quạt 100%\nLED đỏ · còi hú", "FFE3E3", H.accent4, 4.4],
              [6.15, 2.1, "CẢNH BÁO\ncửa 90° · quạt 67%\nLED vàng · bíp", "FFF3BF", H.accent3, 7.2]];
  kq.forEach(([x, w, t, nen, vien, cx], i) => {
    hop(x, 3.4, w, 0.8, t, { nen, vien, ten: "ld-kq-" + i, co: 12 });
    muiTen(s, cx, 3.1, cx, 3.4);
    chu(s, "Có", { x: cx + 0.05, y: 3.12, w: 0.35, h: 0.25, fontSize: 11, color: C.accent6 });
  });
  hop(8.55, 3.4, 1.0, 0.8, "AN TOÀN\nLED xanh\nđóng cửa", { nen: "D3F9D8", vien: H.accent2, ten: "ld-kq-an-toan", co: 11 });
  doan(s, 8.2, 2.625, 9.05, 2.625); muiTen(s, 9.05, 2.625, 9.05, 3.4);
  chu(s, "Không", { x: 8.3, y: 2.35, w: 0.6, h: 0.25, fontSize: 11, color: C.accent6, align: "center" });
  hop(2.4, 4.5, 5.2, 0.5, "Xuất LED · còi · servo · quạt · van  →  đổi trạng thái thì gửi sự kiện Telegram", { nen: "EEF2F6", ten: "ld-xuat", co: 12 });
  [1.55, 4.4, 7.2, 9.05].forEach((cx) => doan(s, cx, 4.2, cx, 4.35));
  doan(s, 1.55, 4.35, 9.05, 4.35); muiTen(s, 5.0, 4.35, 5.0, 4.5);
  doan(s, 7.6, 4.75, 9.7, 4.75); doan(s, 9.7, 4.75, 9.7, 1.425); muiTen(s, 9.7, 1.425, 8.15, 1.425);
  s.addNotes("Vòng lặp không dùng delay(): mỗi 100 ms đọc ADC một lần, kiểm tra lỗi cảm biến trước rồi mới so ngưỡng. Lưu đồ chi tiết xem docs/hinh/luu-do-tong-quat.png.");

  // =================================================================== 14. SO DO TRANG THAI
  s = noiDung("Sơ đồ chuyển trạng thái và cơ chế khóa van", "Thuật toán điều khiển");
  await anh(s, "so-do-trang-thai.png", 0.5, 1.0, 9.0, 1.85, "so-do-trang-thai");
  const kv = [[fa.FaLock, "Khi nào khóa van?", "Khởi động (chưa làm nóng xong), NGUY HIỂM, LỖI CẢM BIẾN, pin dự phòng ≤ 20%"],
              [fa.FaLockOpen, "Khi nào mở lại?", "Chỉ khi đã AN TOÀN và người dùng xác nhận: giữ nút 3 s hoặc gửi /molai"],
              [fa.FaArrowsLeftRight, "Chống nhảy trạng thái", "Vùng trễ 120 đơn vị ADC; cảnh báo kéo dài > 45 s thì nâng lên NGUY HIỂM"]];
  for (let i = 0; i < 3; i++) {
    const x = 0.5 + i * 3.05;
    the(s, x, 3.05, 2.85, 1.95, { ten: "the-khoa-van-" + i });
    await huyHieu(s, kv[i][0], x + 0.18, 3.2, 0.5, i === 0 ? C.accent4 : i === 1 ? C.accent2 : C.text1);
    chu(s, kv[i][1], { x: x + 0.8, y: 3.27, w: 1.95, h: 0.4, fontSize: 15, bold: true });
    chu(s, kv[i][2], { x: x + 0.2, y: 3.8, w: 2.5, h: 1.15, fontSize: 14, color: C.accent6 });
  }
  s.addNotes("Mở rộng sơ đồ 5 trạng thái của mô hình cơ bản: thêm vùng trễ và cơ chế chốt khóa van. Van đã khóa không tự mở lại dù nồng độ đã giảm, để người dùng kiểm tra nguyên nhân trước.");

  // =================================================================== 15. KIEN TRUC 2 LOI
  s = noiDung("Kiến trúc phần mềm: tận dụng 2 lõi ESP32", "Thuật toán điều khiển");
  const loi = (x, tieu, mau, ds, ten) => {
    the(s, x, 1.05, 3.55, 2.65, { ten, vien: mau, nen: "FFFFFF" });
    s.addShape(pres.shapes.RECTANGLE, { x: x + 0.15, y: 1.17, w: 3.25, h: 0.42, fill: { color: mau }, line: { type: "none" } });
    chu(s, tieu, { x: x + 0.15, y: 1.17, w: 3.25, h: 0.42, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
    chu(s, dong(ds), { x: x + 0.2, y: 1.72, w: 3.2, h: 1.95, fontSize: 14 });
  };
  loi(0.5, "LÕI 1 · loop() · điều khiển", H.dk1, ["Đọc ADC 100 ms, lọc, máy trạng thái", "LED, còi, servo, quạt, van", "Nút nhấn, đo điện lưới và pin", "Không bao giờ bị chặn"], "loi-1");
  loi(5.95, "LÕI 0 · tác vụ FreeRTOS", H.accent5, ["Kết nối, tự nối lại Wi-Fi", "Gửi cảnh báo (HTTPS 1–3 s)", "Hỏi lệnh mới mỗi 2 s", "Mất mạng: giữ tin, gửi lại sau"], "loi-0");
  const hd2 = [["Hàng đợi sự kiện →", 1.35], ["← Hàng đợi lệnh", 2.05], ["Ảnh chụp trạng thái →", 2.75]];
  hd2.forEach(([t, y]) => {
    chu(s, t, { x: 4.12, y, w: 1.76, h: 0.3, fontSize: 12, bold: true, align: "center", color: C.accent1 });
    muiTen(s, t.startsWith("←") ? 5.9 : 4.1, y + 0.38, t.startsWith("←") ? 4.1 : 5.9, y + 0.38, H.accent1);
  });
  const lenh = [["/trangthai", "Mức gas, van, quạt, nguồn, pin"], ["/tatcoi", "Tạm tắt còi 2 phút"], ["/molai", "Mở lại van (chỉ khi AN TOÀN)"]];
  chu(s, "Lệnh Telegram", { x: 0.5, y: 3.9, w: 2.0, h: 0.3, fontSize: 15, bold: true });
  lenh.forEach(([a, b], i) => {
    const x = 0.5 + i * 3.05;
    the(s, x, 4.25, 2.85, 0.75, { bong: false, ten: "lenh-" + i });
    chu(s, a, { x: x + 0.15, y: 4.3, w: 2.6, h: 0.3, fontSize: 14, bold: true, color: C.accent5, fontFace: "Courier New" });
    chu(s, b, { x: x + 0.15, y: 4.6, w: 2.6, h: 0.35, fontSize: 13, color: C.accent6 });
  });
  s.addNotes("Mỗi lệnh gọi Telegram mất 1–3 giây. Nếu gọi trong loop() thì việc đọc cảm biến bị trễ. Tách sang lõi 0 và trao đổi qua hàng đợi FreeRTOS giúp vòng điều khiển luôn chạy đều 100 ms, kể cả khi mất mạng.");

  // =================================================================== 16. NHIEU
  pres.addSection({ title: "Phân tích và tối ưu" });
  s = noiDung("Phân tích nhiễu nguồn và nhiễu tín hiệu", "Phân tích và tối ưu");
  chu(s, "Phần cứng", { x: 0.5, y: 1.05, w: 3.9, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  chu(s, dong(["Tách nguồn động lực 12V (quạt, van) khỏi nguồn 5V logic, chỉ chung GND",
               "Tụ 470 µF + 100 nF gần L298N và servo chống sụt áp khi khởi động",
               "Diode dập xung ngược cho cuộn van và còi",
               "Tụ 100 nF tại GPIO34 tạo lọc RC thông thấp"]),
     { x: 0.5, y: 1.45, w: 3.9, h: 2.1, fontSize: 14 });
  chu(s, "Phần mềm", { x: 0.5, y: 3.55, w: 3.9, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  chu(s, [{ text: "Trung bình trượt N = 10 mẫu, cập nhật O(1):", options: { breakLine: true } },
          { text: "ADC_k = (1/N) · Σ x_(k−i),  i = 0…N−1", options: { fontFace: "Cambria Math", color: H.dk1, bold: true } }],
     { x: 0.5, y: 3.95, w: 3.9, h: 1.0, fontSize: 14 });
  await anh(s, "bieu-do-loc-trung-binh.png", 4.6, 1.05, 4.9, 3.95, "bd-loc");
  s.addNotes("Biểu đồ là dữ liệu mô phỏng minh họa. Khi bảo vệ nên thay bằng log thực tế (CSV từ Serial) để có số liệu thật.");

  // =================================================================== 17. SAI SO ADC
  s = noiDung("Sai số ADC, cầu chia áp và quy đổi ngưỡng", "Phân tích và tối ưu");
  the(s, 0.5, 1.05, 4.2, 3.95, { ten: "the-sai-so" });
  chu(s, [
    { text: "Bước lượng tử ADC 12-bit", options: { bold: true, breakLine: true } },
    { text: "ΔV = 3,3 V / 4095 ≈ 0,81 mV;  e_q = ΔV/2 ≈ 0,40 mV", options: { color: H.accent5, breakLine: true } },
    { text: "Quy về chân AO (×3/2): ≈ 1,21 mV/nấc", options: { breakLine: true } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "Sai số do điện trở chia áp", options: { bold: true, breakLine: true } },
    { text: "Dung sai ±1% làm hệ số ⅔ lệch tối đa ≈ ±0,7%; được bù khi hiệu chuẩn ngưỡng trên mô hình", options: { breakLine: true } },
    { text: " ", options: { fontSize: 6, breakLine: true } },
    { text: "Vùng phi tuyến của ADC ESP32", options: { bold: true, breakLine: true } },
    { text: "Dưới ~0,15 V và trên ~3,1 V sai lệch lớn, nên đặt ngưỡng ở giữa dải (1,2–2,0 V); đo pin dùng analogReadMilliVolts() có hiệu chuẩn eFuse" },
  ], { x: 0.7, y: 1.2, w: 3.85, h: 3.7, fontSize: 14 });
  await anh(s, "bieu-do-chia-ap.png", 4.9, 1.05, 4.6, 3.95, "bd-chia-ap");
  s.addNotes("Hai ngưỡng 1500 và 2500 tương ứng V_AO 1,81 V và 3,02 V, đều nằm trong vùng tuyến tính của ADC.");

  // =================================================================== 18. HYSTERESIS
  s = noiDung("Hạn chế báo động giả: vùng trễ và xác nhận", "Phân tích và tối ưu");
  await anh(s, "bieu-do-hysteresis.png", 0.5, 1.05, 5.6, 3.95, "bd-hysteresis");
  const bg = [["Vùng trễ 120", "Vào mức trên ở 1500 nhưng chỉ về mức dưới khi < 1380: hết bật/tắt còi liên tục quanh ngưỡng"],
              ["Xác nhận lỗi 3 s", "Chỉ kết luận lỗi cảm biến khi ADC bất thường liên tục; tự phục hồi sau 5 s hợp lệ"],
              ["Bỏ qua lúc làm nóng", "30 s đầu không đánh giá vì MQ-2 nguội cho giá trị cao giả"]];
  bg.forEach(([a, b], i) => {
    const y = 1.05 + i * 1.33;
    the(s, 6.3, y, 3.2, 1.2, { ten: "the-bao-gia-" + i });
    chu(s, a, { x: 6.45, y: y + 0.1, w: 2.9, h: 0.3, fontSize: 15, bold: true, color: C.accent1 });
    chu(s, b, { x: 6.45, y: y + 0.42, w: 2.9, h: 0.75, fontSize: 13, color: C.text1 });
  });
  s.addNotes("Trong mô phỏng minh họa, tín hiệu dao động quanh 1500: không có vùng trễ thì đổi trạng thái 13 lần trong 40 giây, có vùng trễ thì không đổi lần nào.");

  // =================================================================== 19. DO TRE
  s = noiDung("Độ trễ hệ thống và cơ chế định thời", "Phân tích và tối ưu");
  const tre = [["Cảm biến (T90)", "vài giây, phụ thuộc vị trí đặt và luồng gió"], ["Lấy mẫu + lọc", "100 ms × 10 mẫu: trễ trung bình ≈ 0,5 s"],
               ["Xử lý + chấp hành", "< 1 ms tính toán; servo ≈ 0,3 s quay 90°"], ["Báo Telegram", "≤ 2 s chờ + 1–3 s truyền HTTPS"]];
  chu(s, "Các thành phần tạo độ trễ", { x: 0.5, y: 1.05, w: 4.3, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  tre.forEach(([a, b], i) => {
    const y = 1.5 + i * 0.88;
    the(s, 0.5, y, 4.3, 0.75, { ten: "the-tre-" + i });
    chu(s, a, { x: 0.65, y: y + 0.05, w: 1.6, h: 0.65, fontSize: 14, bold: true, valign: "middle" });
    chu(s, b, { x: 2.3, y: y + 0.05, w: 2.4, h: 0.65, fontSize: 13, color: C.accent6, valign: "middle" });
  });
  chu(s, "delay() và millis()", { x: 5.2, y: 1.05, w: 4.3, h: 0.35, fontSize: 16, bold: true, color: C.accent1 });
  const truc = (y, nhan, khoi) => {
    chu(s, nhan, { x: 5.2, y, w: 4.3, h: 0.3, fontSize: 13, bold: true });
    doan(s, 5.2, y + 0.95, 9.5, y + 0.95, H.accent6);
    khoi.forEach(([x, w, mau, t]) => {
      s.addShape(pres.shapes.RECTANGLE, { x, y: y + 0.4, w, h: 0.5, fill: { color: mau }, line: { type: "none" } });
      if (t) chu(s, t, { x, y: y + 0.4, w, h: 0.5, fontSize: 11, color: C.background1, align: "center", valign: "middle", bold: true });
    });
  };
  truc(1.5, "delay(): CPU bị treo, bỏ lỡ tín hiệu gas", [[5.2, 1.9, H.accent4, "delay 5000 ms"], [7.3, 1.9, H.accent4, "delay 5000 ms"]]);
  truc(2.75, "millis(): mỗi tác vụ tự kiểm tra Δt ≥ T", Array.from({ length: 15 }, (_, i) => [5.2 + i * 0.29, 0.07, H.dk1, ""]));
  chu(s, "Δt = t_hiện_tại − t_mốc ≥ T_chu_kỳ  ⇒  đọc ADC 100 ms · nhấp nháy · bíp · đo nguồn 1 s, xen kẽ không chặn nhau",
     { x: 5.2, y: 4.0, w: 4.3, h: 0.95, fontSize: 13, color: C.accent6 });
  s.addNotes("Vòng loop() chạy hàng nghìn lần mỗi giây; mỗi tác vụ tự so millis() với chu kỳ của mình. Phần Telegram nằm ở lõi 0 nên không cộng thêm trễ cho phản ứng tại chỗ.");

  // =================================================================== 20. XU LY LOI
  s = noiDung("Xử lý lỗi và tình huống bất thường", "Phân tích và tối ưu");
  const loiRows = [["Tình huống", "Cách phát hiện", "Phản ứng của hệ thống"],
    ["Đứt dây AO / mất 5V cảm biến", "ADC < 50 liên tục 3 s", "LỖI CẢM BIẾN: khóa van, mở cửa, quạt 60%, báo Telegram"],
    ["Chập AO lên nguồn / hở R2", "ADC > 4090 liên tục 3 s", "Như trên; tự phục hồi sau 5 s hợp lệ"],
    ["Mất điện lưới", "GPIO35 < 9 V (quy đổi)", "Chạy bằng pin, báo \"mất điện\"; có điện lại thì báo"],
    ["Pin dự phòng yếu", "Pin ≤ 20% khi không có điện", "Khóa van để tiết kiệm, báo Telegram"],
    ["Mất Wi-Fi / Internet", "WiFi.status() ≠ CONNECTED", "Xử lý tại chỗ bình thường; giữ tối đa 12 sự kiện, gửi lại khi có mạng"],
    ["Người lạ nhắn bot", "Sai chat ID", "Từ chối, không thực hiện lệnh"],
    ["Mất điện hoàn toàn", "–", "Van thường đóng tự khóa gas (fail-safe cơ khí)"]];
  s.addTable(loiRows.map((r, i) => r.map((c) => ({ text: c, options: i === 0 ? { bold: true, color: "FFFFFF", fill: { color: H.dk1 } } : (i % 2 === 0 ? { fill: { color: H.lt2 } } : {}) }))),
    { x: 0.5, y: 1.05, w: 9.0, colW: [2.6, 2.4, 4.0], fontSize: 13, color: H.dk1, valign: "middle",
      border: { type: "solid", color: "D9DEE3", pt: 0.75 }, rowH: 0.48, margin: 0.06, objectName: "bang-xu-ly-loi" });
  s.addNotes("Nguyên tắc chung: khi hệ thống không chắc chắn về nồng độ gas thì ưu tiên trạng thái an toàn là khóa van và thông gió.");

  // =================================================================== 21. KET QUA
  pres.addSection({ title: "Kết quả" });
  s = noiDung("Kết quả mô phỏng và kiểm nghiệm thực tế", "Kết quả");
  const kqRows = [["Hạng mục kiểm thử", "Chuẩn / thiết kế", "Đo được", "Sai số ε", "Đánh giá"],
    ["Mức nền không khí sạch", "–", "", "", ""],
    ["Ngưỡng cảnh báo", "ADC 1500", "", "", ""],
    ["Ngưỡng nguy hiểm", "ADC 2500", "", "", ""],
    ["Phát hiện lỗi cảm biến", "3 s", "", "", ""],
    ["Từ vượt 2500 đến khi van đóng", "< 1 s", "", "", ""],
    ["Đổi trạng thái đến khi nhận Telegram", "< 5 s", "", "", ""],
    ["Chuyển sang pin khi rút adapter", "không gián đoạn", "", "", ""]];
  s.addTable(kqRows.map((r, i) => r.map((c, j) => ({ text: c, options: Object.assign(i === 0 ? { bold: true, color: "FFFFFF", fill: { color: H.dk1 } } : {}, j > 0 ? { align: "center" } : {}) }))),
    { x: 0.5, y: 1.05, w: 9.0, colW: [3.4, 1.7, 1.3, 1.2, 1.4], fontSize: 13, color: H.dk1, valign: "middle",
      border: { type: "solid", color: "D9DEE3", pt: 0.75 }, rowH: 0.42, margin: 0.06, objectName: "bang-ket-qua" });
  chu(s, "Điền số liệu đo trên mô hình thật. Công thức: ε = |X_đo − X_chuẩn| / X_chuẩn × 100%. Quy trình đo: docs/huong-dan-hieu-chuan-va-kiem-thu.md",
     { x: 0.5, y: 4.55, w: 9.0, h: 0.5, fontSize: 12, color: C.accent6, italic: true });
  s.addNotes("Bảng để trống để điền số liệu đo thật. Không dùng số liệu của nhóm đề tài gốc.");

  // =================================================================== 22. HUONG PHAT TRIEN
  pres.addSection({ title: "Kết luận" });
  s = noiDung("Hướng phát triển", "Kết luận");
  const hpt = [[fa.FaFan, "Quạt BLDC chống cháy nổ", "Loại bỏ tia lửa từ chổi than khi quạt khởi động trong môi trường có gas"],
               [fa.FaPlug, "Ngắt điện ổ cắm khu bếp", "Relay đặt ngoài vùng gas, cắt nguồn các thiết bị có thể phát tia lửa"],
               [fa.FaChartLine, "Bảng điều khiển web, lịch sử", "Lưu log lên cloud (MQTT), xem biểu đồ nồng độ theo thời gian"],
               [fa.FaNetworkWired, "Nhiều nút cảm biến", "Đặt cạnh bình gas và bếp, gửi về một gateway qua ESP-NOW"]];
  for (let i = 0; i < 4; i++) {
    const x = 0.5 + (i % 2) * 4.6, y = 1.1 + Math.floor(i / 2) * 1.95;
    the(s, x, y, 4.4, 1.75, { ten: "the-phat-trien-" + i });
    await huyHieu(s, hpt[i][0], x + 0.25, y + 0.25, 0.65, C.accent5);
    chu(s, hpt[i][1], { x: x + 1.1, y: y + 0.25, w: 3.1, h: 0.4, fontSize: 15, bold: true });
    chu(s, hpt[i][2], { x: x + 1.1, y: y + 0.7, w: 3.1, h: 0.95, fontSize: 14, color: C.accent6 });
  }
  s.addNotes("Ba hướng phát triển của mô hình cơ bản (UPS, van, IoT) đã được hiện thực trong đề tài này; đây là các hướng tiếp theo.");

  // =================================================================== 23. KET LUAN
  s = pres.addSlide({ masterName: "PHAN", sectionTitle: "Kết luận" });
  s.addText("Kết luận", { placeholder: "title" });
  const kl = [["Kế thừa trọn vẹn", "Giám sát MQ-2 qua ADC, 3 mức cảnh báo, thông gió bằng servo và quạt L298N, lọc nhiễu và định thời không chặn"],
              ["Mở rộng 3 chức năng", "Cảnh báo, điều khiển từ xa qua Telegram; tự khóa van gas thường đóng; nguồn UPS chạy khi mất điện"],
              ["Tin cậy hơn", "Vùng trễ, xác nhận lỗi, chốt khóa van, tách Wi-Fi sang lõi riêng; luôn ưu tiên trạng thái an toàn khi có sự cố"]];
  for (let i = 0; i < 3; i++) {
    const x = 0.8 + i * 2.85;
    chu(s, kl[i][0], { x, y: 3.25, w: 2.6, h: 0.35, fontSize: 15, bold: true, color: "F7B08A" });
    chu(s, kl[i][1], { x, y: 3.65, w: 2.6, h: 1.3, fontSize: 13, color: "E4E7EB" });
  }
  s.addText("Hệ thống không chỉ báo động mà còn tự cô lập nguồn nguy hiểm và luôn giữ liên lạc với chủ nhà", { placeholder: "body" });
  s.addNotes("Tóm tắt 3 ý chính. Cảm ơn hội đồng đã lắng nghe.");

  await pres.writeFile({ fileName: RA });
  if (APPLY_THEME) {
    const { applyTheme } = require(APPLY_THEME);
    await applyTheme(RA, THEME);
  }
  console.log("Da tao:", RA);
})();
