// Tao slide thuyet trinh: node tao_slide.js  (can: npm i pptxgenjs react react-dom react-icons sharp jszip)
// Bo cuc va trinh tu theo slide de tai goc, noi dung viet lai day du va mo rong.
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const JSZip = require("jszip");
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
const CAM = "FFF1E6";   // nen nhat danh dau phan mo rong

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "He thong canh bao ro ri khi gas nha bep - ESP32";
const C = pres.SchemeColor;

// ------------------------------------------------------------------ layouts
pres.defineSlideMaster({
  title: "TIEU_DE",
  background: { color: H.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.9, w: 8.8, h: 2.0, fontSize: 32, bold: true,
      color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.05, w: 8.8, h: 0.6, fontSize: 18,
      color: "F7B08A", valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "NOI_DUNG",
  background: { color: H.lt1 },
  margin: [0.5, 0.5, 0.45, 0.5],
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.22, w: 9.0, h: 0.62, fontSize: 26, bold: true,
      color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
    { text: { text: "Hệ thống cảnh báo rò rỉ khí gas nhà bếp · ESP32",
      options: { x: 0.5, y: 5.25, w: 6, h: 0.25, fontSize: 10, color: C.accent6, margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.25, w: 0.5, h: 0.25, fontSize: 10, color: H.accent6, align: "right" },
});
pres.defineSlideMaster({
  title: "PHAN",
  background: { color: H.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 1.6, w: 8.4, h: 1.2, fontSize: 34, bold: true,
      color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 2.95, w: 8.4, h: 0.8, fontSize: 18,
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
  slide.addText(text, Object.assign({ isTextBox: true, fontSize: 13, color: C.text1, margin: 0, valign: "top" }, o));
}
// Khoi van ban: {h} tieu de muc, {p} doan van, {b} gach dau dong; p/b nhan mang ["Nhan:", " noi dung"] de in dam nhan
function vb(slide, items, o) {
  const co = o.fontSize || 13;
  const runs = [];
  items.forEach((it, i) => {
    const cuoi = i === items.length - 1;
    if (it.h !== undefined) {
      runs.push({ text: it.h, options: { bold: true, color: H.accent1, fontSize: co + 1, paraSpaceBefore: i ? 6 : 0, paraSpaceAfter: 2, breakLine: !cuoi } });
      return;
    }
    const laDong = it.b !== undefined;
    const nd = laDong ? it.b : it.p;
    const phan = Array.isArray(nd) ? nd : [nd];
    phan.forEach((t, k) => {
      const opt = k === 0 ? (laDong ? { bullet: { indent: 11 }, paraSpaceAfter: 3 } : { paraSpaceAfter: 3 }) : {};
      if (phan.length > 1 && k === 0) opt.bold = true;
      if (k === phan.length - 1 && !cuoi) opt.breakLine = true;
      runs.push({ text: t, options: opt });
    });
  });
  chu(slide, runs, Object.assign({ fontSize: co }, o));
}
// Bang: hang 0 la tieu de; o.cam = cac hang to nen cam; o.dam0 = in dam cot dau
function bang(slide, rows, o = {}) {
  const data = rows.map((r, i) => r.map((c, j) => {
    const cell = (c && typeof c === "object" && c.text !== undefined) ? c : { text: String(c) };
    cell.options = Object.assign({},
      i === 0 ? { bold: true, color: "FFFFFF", fill: { color: H.dk1 } } : {},
      i > 0 && o.vang && i % 2 === 0 ? { fill: { color: H.lt2 } } : {},
      i > 0 && (o.cam || []).includes(i) ? { fill: { color: CAM } } : {},
      i > 0 && o.dam0 && j === 0 ? { bold: true } : {},
      cell.options || {});
    return cell;
  }));
  slide.addTable(data, Object.assign({ x: 0.5, y: 1.0, w: 9.0, fontSize: 12, color: H.dk1, valign: "middle",
    border: { type: "solid", color: "D9DEE3", pt: 0.75 }, margin: 0.05 }, o.bang));
}
// The (card) nen nhat
function the(slide, x, y, w, h, o = {}) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.06, fill: { color: o.nen || C.background2 },
    line: o.vien ? { color: o.vien, width: 1.25 } : { type: "none" },
    objectName: o.ten,
  });
}
function muiTen(slide, x1, y1, x2, y2, mau = H.dk1) {
  slide.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.0001, h: Math.abs(y2 - y1) || 0.0001,
    flipH: x2 < x1, flipV: y2 < y1, line: { color: mau, width: 1.5, endArrowType: "triangle" } });
}
function doan(slide, x1, y1, x2, y2, mau = H.dk1) {
  slide.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.0001, h: Math.abs(y2 - y1) || 0.0001,
    flipH: x2 < x1, flipV: y2 < y1, line: { color: mau, width: 1.5 } });
}
// pptxgenjs ghi <a:pPr> cho moi run, ke ca run thu 2 tro di trong cung doan van (XML khong hop le):
// chi giu <a:pPr> dung ngay sau <a:p>.
async function suaDoanVan(file) {
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const ppr = /<a:pPr\b[^>]*\/>|<a:pPr\b[^>]*>[\s\S]*?<\/a:pPr>/g;
  for (const ten of Object.keys(zip.files).filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))) {
    const xml = await zip.file(ten).async("string");
    const moi = xml.replace(/<a:p>([\s\S]*?)<\/a:p>/g, (m, trong) => {
      let dau = "";
      const mo = trong.match(/^<a:pPr\b[^>]*\/>|^<a:pPr\b[^>]*>[\s\S]*?<\/a:pPr>/);
      if (mo) { dau = mo[0]; trong = trong.slice(dau.length); }
      return "<a:p>" + dau + trong.replace(ppr, "") + "</a:p>";
    });
    zip.file(ten, moi);
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

(async () => {
  // =================================================================== 1. TIEU DE
  pres.addSection({ title: "Mở đầu" });
  let s = pres.addSlide({ masterName: "TIEU_DE", sectionTitle: "Mở đầu" });
  s.addText("Hệ thống cảnh báo rò rỉ khí gas nhà bếp có cảnh báo từ xa, tự động khóa van và nguồn dự phòng", { placeholder: "title" });
  s.addText("Ứng dụng vi điều khiển ESP32", { placeholder: "body" });
  chu(s, [{ text: "Sinh viên thực hiện: ……………………………", options: { breakLine: true } },
          { text: "Mã số sinh viên: ……………………………", options: { breakLine: true } },
          { text: "Giảng viên hướng dẫn: ……………………………" }],
     { x: 0.6, y: 3.95, w: 8.8, h: 1.0, fontSize: 15, color: "CBD2D9", paraSpaceAfter: 4 });
  s.addNotes("Giới thiệu tên đề tài. Đề tài kế thừa mô hình cảnh báo rò rỉ gas và thông gió tự động dùng ESP32, bổ sung ba chức năng: cảnh báo và điều khiển từ xa qua Telegram, tự động khóa van gas bằng van điện từ 12V thường đóng, và nguồn dự phòng UPS để hệ thống chạy khi mất điện.");

  // =================================================================== 2. LY DO
  s = noiDung("Lý do chọn đề tài", "Mở đầu");
  vb(s, [
    { h: "Thực trạng" },
    { p: "Khí dầu mỏ hóa lỏng (LPG) là nhiên liệu nấu ăn phổ biến trong hộ gia đình, phòng trọ, chung cư mini và quán ăn. Lực lượng Cảnh sát PCCC hằng năm vẫn ghi nhận nhiều vụ cháy nổ do rò rỉ gas, phần lớn xảy ra khi rò rỉ không được phát hiện kịp thời." },
    { h: "Cơ chế gây cháy nổ" },
    { p: "LPG nặng hơn không khí khoảng 1,5–2 lần nên khi rò rỉ sẽ lắng xuống và tích tụ sát sàn bếp thay vì bay lên. Khi nồng độ nằm trong giới hạn cháy nổ 1,8%–9,5% thể tích, một tia lửa nhỏ từ công tắc đèn, ổ cắm điện hoặc rơ-le tủ lạnh cũng đủ gây nổ." },
  ], { x: 0.5, y: 1.0, w: 4.3, h: 4.1, fontSize: 13 });
  vb(s, [
    { h: "Hạn chế của các giải pháp hiện có" },
    { b: ["Phụ thuộc con người:", " phần lớn gia đình phát hiện rò rỉ bằng cách ngửi mùi, không có tác dụng vào ban đêm hoặc khi vắng nhà."] },
    { b: ["Đầu báo gas độc lập:", " chỉ hú còi tại chỗ, không thông gió và không cắt được nguồn gas."] },
    { b: ["Mô hình thông gió tự động (đề tài tham khảo):", " đã tự mở cửa và chạy quạt hút, nhưng chưa báo được về điện thoại, chưa khóa van gas và ngừng hoạt động khi mất điện."] },
    { h: "Tính cấp thiết" },
    { p: "Bếp gia đình cần một hệ thống phát hiện rò rỉ sớm, tự thông gió, tự cô lập nguồn gas, báo cho chủ nhà khi vắng nhà và vẫn chạy khi mất điện lưới. Đề tài kế thừa mô hình thông gió tự động và bổ sung ba chức năng còn thiếu nêu trên." },
  ], { x: 5.1, y: 1.0, w: 4.4, h: 4.1, fontSize: 13 });
  s.addNotes("Trình bày thực trạng, cơ chế gây nổ của LPG, rồi đi qua từng hạn chế. Ba hạn chế của mô hình tham khảo (không báo từ xa, không khóa van, mất điện thì tắt) chính là ba hướng mở rộng của đề tài.");

  // =================================================================== 3. MUC TIEU
  s = noiDung("Mục tiêu đề tài", "Mở đầu");
  vb(s, [
    { h: "1. Mục tiêu tổng quát" },
    { p: "Nghiên cứu, thiết kế và thi công mô hình hệ thống cảnh báo rò rỉ khí gas cho bếp gia đình dùng vi điều khiển ESP32 và cảm biến MQ-2. Hệ thống tự xử lý tại chỗ (cảnh báo, thông gió, khóa van gas), gửi cảnh báo về điện thoại qua Telegram và tiếp tục hoạt động khi mất điện lưới nhờ nguồn dự phòng." },
    { h: "2. Mục tiêu cụ thể" },
    { b: ["Thu nhận và xử lý tín hiệu:", " đọc điện áp ngõ ra MQ-2 bằng ADC 12-bit, lọc nhiễu bằng trung bình trượt, phân 3 mức an toàn, cảnh báo, nguy hiểm theo ngưỡng hiệu chuẩn thực nghiệm."] },
    { b: ["Cảnh báo và thông gió tại chỗ:", " điều khiển LED 3 màu, còi báo, servo MG90S mở cửa sổ 90° và quạt hút qua mạch cầu H L298N với 2 mức tốc độ."] },
    { b: ["Tự động khóa van gas:", " dùng van điện từ 12V thường đóng điều khiển qua relay; van khóa khi nguy hiểm, khi lỗi cảm biến, khi mất điện hoàn toàn và chỉ mở lại khi người dùng xác nhận."] },
    { b: ["Cảnh báo và điều khiển từ xa:", " gửi tin nhắn Telegram khi đổi trạng thái, mất điện, pin yếu; nhận lệnh xem trạng thái, tắt còi, mở lại van."] },
    { b: ["Nguồn dự phòng:", " mạch UPS 12V với 3 pin 18650, ESP32 giám sát điện lưới và dung lượng pin, tự khóa van khi pin còn dưới 20%."] },
    { b: ["Độ tin cậy:", " phân tích nhiễu, sai số ADC, độ trễ; xây dựng cơ chế phát hiện lỗi cảm biến và hạn chế báo động giả."] },
  ], { x: 0.5, y: 1.0, w: 9.0, h: 4.15, fontSize: 13 });
  s.addNotes("Mục tiêu thứ nhất, thứ hai và thứ sáu kế thừa mô hình tham khảo; mục tiêu thứ ba, tư, năm là phần mở rộng.");

  // =================================================================== 4. DOI TUONG, PHAM VI, PHUONG PHAP
  s = noiDung("Đối tượng, phạm vi và phương pháp nghiên cứu", "Mở đầu");
  vb(s, [
    { h: "Đối tượng nghiên cứu" },
    { p: "Cảm biến khí MQ-2; vi điều khiển ESP32 DevKit V1; các cơ cấu chấp hành gồm servo MG90S, quạt DC 12V qua mạch cầu H L298N, van điện từ 12V thường đóng qua relay; mạch UPS 12V dùng pin Li-ion 18650; giao thức Telegram Bot API." },
    { h: "Phạm vi nghiên cứu" },
    { b: "Mô hình thu nhỏ khu vực bếp gia đình dùng gas LPG, có mạng Wi-Fi." },
    { b: "Hệ thống phân mức theo giá trị ADC đã hiệu chuẩn trên mô hình, không đo nồng độ ppm tuyệt đối." },
    { b: "Quạt hút, relay trong mô hình là loại thông thường, chưa đạt chuẩn chống cháy nổ." },
  ], { x: 0.5, y: 1.0, w: 4.4, h: 4.1, fontSize: 13 });
  vb(s, [
    { h: "Phương pháp nghiên cứu" },
    { b: ["Nghiên cứu tài liệu:", " datasheet MQ-2, ESP32, L298N, servo MG90S; tài liệu Telegram Bot API; mô hình của đề tài tham khảo."] },
    { b: ["Mô phỏng:", " vẽ và kiểm tra mạch nguyên lý, kịch bản hoạt động trên phần mềm Proteus."] },
    { b: ["Lập trình:", " viết chương trình cho ESP32 bằng Arduino framework trên PlatformIO, chia thành các module cảm biến, chấp hành, nguồn, cảnh báo từ xa."] },
    { b: ["Thực nghiệm:", " thi công mô hình, hiệu chuẩn ngưỡng bằng gas thật, ghi dữ liệu CSV qua cổng Serial để vẽ đồ thị và tính sai số."] },
  ], { x: 5.1, y: 1.0, w: 4.4, h: 4.1, fontSize: 13 });
  s.addNotes("Nêu rõ giới hạn của mô hình để hội đồng nắm phạm vi: không đo ppm, cần Wi-Fi cho phần báo từ xa, linh kiện chấp hành chưa đạt chuẩn chống cháy nổ.");

  // =================================================================== 5. KHAO SAT
  s = noiDung("Khảo sát sản phẩm và giải pháp liên quan", "Mở đầu");
  const ks = (t, sub) => ({ text: [{ text: t, options: { bold: true, breakLine: true } }, { text: sub, options: { fontSize: 10.5, color: H.accent6 } }] });
  bang(s, [
    ["Đối tượng khảo sát", "Chức năng chính", "Giá tham khảo", "Hạn chế"],
    [ks("Đầu báo gas độc lập", "VD: Kawasan GL04, GL08"), "Phát hiện LPG, CH₄ bằng cảm biến bán dẫn; hú còi và nháy đèn tại chỗ", "300.000 – 450.000 đ", "Chỉ báo bằng âm thanh, ánh sáng; không thông gió, không khóa van, không báo khi vắng nhà"],
    [ks("Bộ báo gas thông minh", "Wi-Fi hoặc ngõ ra relay, VD: Kawasan GL05"), "Cảnh báo tại chỗ, báo qua ứng dụng điện thoại, kích relay đóng van gas", "1.050.000 – 1.600.000 đ", "Giá cao so với hộ gia đình nhỏ; không có thông gió chủ động theo mức nồng độ"],
    [ks("Mô hình thông gió tự động", "Đề tài tham khảo, ESP32 + MQ-2"), "Phân 3 mức theo ADC; LED, còi; servo mở cửa sổ; quạt hút qua L298N", "350.000 – 450.000 đ", "Chưa báo từ xa, chưa khóa van gas, ngừng hoạt động khi mất điện"],
    [ks("Đề tài này", "Kế thừa và mở rộng"), "Toàn bộ chức năng của mô hình tham khảo, thêm Telegram, van điện từ thường đóng, UPS 3 × 18650", "660.000 – 1.130.000 đ*", "Cần Wi-Fi để báo từ xa; quạt, relay chưa đạt chuẩn chống cháy nổ"],
  ], { cam: [4], bang: { colW: [2.0, 2.65, 1.75, 2.6], rowH: [0.38, 0.85, 0.85, 0.85, 0.85], fontSize: 12 } });
  chu(s, "* Ước tính chi phí linh kiện mô hình (xem danh sách linh kiện). Giá thiết bị thương mại và mô hình tham khảo lấy theo khảo sát của đề tài tham khảo.",
     { x: 0.5, y: 4.85, w: 9.0, h: 0.35, fontSize: 10.5, color: C.accent6, italic: true });
  s.addNotes("So sánh theo chức năng và giá. Đề tài có chi phí linh kiện thấp hơn bộ báo gas thông minh nhưng có thêm thông gió chủ động, và có thêm báo từ xa, khóa van, nguồn dự phòng so với mô hình tham khảo.");

  // =================================================================== 6. CO SO LY THUYET - MQ-2
  pres.addSection({ title: "Cơ sở lý thuyết" });
  s = noiDung("Cơ sở lý thuyết: cảm biến khí MQ-2", "Cơ sở lý thuyết");
  vb(s, [
    { h: "Cấu tạo" },
    { p: "Phần tử cảm biến là lớp bán dẫn thiếc dioxit (SnO₂) phủ trên ống gốm, bên trong có sợi đốt. Sợi đốt dùng nguồn 5V, công suất dưới 800 mW, nung lớp SnO₂ lên khoảng 200–300 °C để phản ứng bề mặt diễn ra ổn định. Module MQ-2 có 4 chân: VCC, GND, AO (ngõ ra tương tự) và DO (ngõ ra số qua bộ so sánh LM393, chỉnh ngưỡng bằng biến trở)." },
    { h: "Nguyên lý hoạt động" },
    { p: "Trong không khí sạch, oxy hấp phụ trên bề mặt SnO₂ làm điện trở cảm biến Rs lớn. Khi có khí dễ cháy (LPG, propan, metan, H₂) hoặc khói, phân tử khí phản ứng với oxy bề mặt và giải phóng điện tử, làm Rs giảm. Rs mắc nối tiếp với điện trở tải RL nên điện áp AO tăng theo nồng độ khí." },
    { h: "Đặc tính cần lưu ý" },
    { b: "Dải đo khoảng 300–10.000 ppm; quan hệ Rs/R0 theo nồng độ là phi tuyến (đường log-log trong datasheet)." },
    { b: "Cần thời gian làm nóng; giá trị trôi theo nhiệt độ, độ ẩm và tuổi thọ. Không phân biệt được LPG với khói hay hơi cồn." },
    { p: "Vì vậy đề tài dùng ngưỡng ADC hiệu chuẩn trên mô hình thay vì quy đổi ra ppm." },
  ], { x: 0.5, y: 1.0, w: 5.6, h: 4.15, fontSize: 12.5 });
  the(s, 6.35, 1.0, 3.15, 4.1, { nen: CAM, ten: "the-lap-dat" });
  vb(s, [
    { h: "Vị trí lắp đặt cảm biến" },
    { b: "Cách sàn 0,3–0,5 m, vì LPG nặng hơn không khí và tích tụ sát sàn." },
    { b: "Cách bếp và bình gas 1–1,5 m theo phương ngang để phát hiện sớm nhưng không bị hơi nóng của bếp ảnh hưởng." },
    { b: "Không đặt trước quạt hút, cửa sổ hoặc nơi có gió lùa, vì luồng gió làm loãng khí cục bộ." },
    { b: "Tránh nơi hơi nước, dầu mỡ bám trực tiếp lên lưới cảm biến." },
  ], { x: 6.55, y: 1.15, w: 2.8, h: 3.85, fontSize: 12.5 });
  s.addNotes("Giải thích ngắn nguyên lý điện trở thay đổi theo nồng độ khí. Nhấn mạnh đặc tính phi tuyến và phụ thuộc môi trường, đó là lý do dùng ngưỡng ADC hiệu chuẩn.");

  // =================================================================== 7. CO SO LY THUYET - ESP32
  s = noiDung("Cơ sở lý thuyết: vi điều khiển ESP32", "Cơ sở lý thuyết");
  vb(s, [
    { h: "Thông số chính của ESP32 DevKit V1" },
    { b: "CPU Xtensa LX6 hai lõi, xung nhịp tối đa 240 MHz, 520 KB SRAM, bộ nhớ Flash 4 MB." },
    { b: "Tích hợp Wi-Fi 802.11 b/g/n và Bluetooth, không cần module mạng rời." },
    { b: "Hai bộ ADC 12-bit kiểu SAR, giá trị 0–4095. ADC2 dùng chung phần cứng với Wi-Fi nên không đọc được khi Wi-Fi đang bật; đề tài chỉ dùng các chân ADC1 (GPIO34, 35, 39)." },
    { b: "Bộ LEDC tạo PWM bằng phần cứng, 16 kênh, tần số và độ phân giải chỉnh được; dùng cho servo (50 Hz) và quạt (1 kHz)." },
    { b: "Chạy hệ điều hành thời gian thực FreeRTOS, cho phép tạo tác vụ và gán tác vụ cho từng lõi." },
  ], { x: 0.5, y: 1.0, w: 5.0, h: 4.15, fontSize: 13 });
  vb(s, [
    { h: "Lý do chọn ESP32" },
    { p: "So với Arduino Uno, ESP32 có sẵn Wi-Fi để gửi tin nhắn Telegram, ADC có độ phân giải 12-bit (Uno 10-bit) và có hai lõi để tách phần kết nối mạng khỏi vòng điều khiển." },
    { h: "Lưu ý về mức điện áp" },
    { b: "ESP32 làm việc ở mức logic 3,3 V; chân ADC chỉ đo được tới khoảng 3,3 V. Ngõ AO của MQ-2 lên tới 5 V nên phải qua cầu chia áp." },
    { b: "Board được cấp 5 V vào chân VIN từ mạch hạ áp LM2596, mạch ổn áp trên board tạo ra 3,3 V." },
    { b: "Dòng ra mỗi chân GPIO nhỏ, nên còi, relay, quạt đều đóng cắt qua transistor, module relay hoặc L298N." },
  ], { x: 5.8, y: 1.0, w: 3.7, h: 4.15, fontSize: 13 });
  s.addNotes("Hai điểm quan trọng cho thiết kế: chỉ dùng ADC1 vì có Wi-Fi, và mọi tín hiệu analog phải hạ về dưới 3,3 V.");

  // =================================================================== 8. CO SO LY THUYET - CHAP HANH
  s = noiDung("Cơ sở lý thuyết: cơ cấu chấp hành và cảnh báo", "Cơ sở lý thuyết");
  const ch = [
    ["Servo MG90S (mở cửa sổ)", "Động cơ servo bánh răng kim loại, điều khiển bằng xung PWM chu kỳ 20 ms (50 Hz). Độ rộng xung 0,5–2,4 ms tương ứng góc 0–180°. Đề tài dùng 2 vị trí: 0° (cửa đóng) và 90° (cửa mở). Mô-men xoắn khoảng 1,8 kg·cm ở 4,8 V."],
    ["Mạch cầu H L298N (quạt hút)", "IC cầu H kép, mỗi kênh chịu dòng tới 2 A. Hai chân IN1, IN2 quyết định chiều quay; chân ENA nhận PWM để thay đổi điện áp trung bình cấp cho quạt, U_tb = D × U_nguồn. L298N dùng transistor lưỡng cực, đóng cắt chậm và sụt áp khoảng 2 V, nên đề tài chọn tần số PWM 1 kHz."],
    ["Quạt hút DC 12V", "Tốc độ quạt tăng theo điện áp trung bình. Đề tài dùng 2 mức: 67% (duty 170/255) khi cảnh báo để giảm ồn, 100% khi nguy hiểm để hút khí nhanh nhất. Sau khi về an toàn, quạt chạy thêm 60 s ở mức thấp."],
    ["Còi chủ động 5V và LED", "Còi chủ động có mạch dao động bên trong, chỉ cần cấp nguồn là kêu. Dòng còi khoảng 30 mA, lớn hơn mức nên lấy từ GPIO, nên đóng cắt qua transistor S8050. LED xanh, vàng, đỏ mắc nối tiếp điện trở 220 Ω, dòng khoảng 6 mA."],
  ];
  ch.forEach(([t, d], i) => {
    const x = 0.5 + (i % 2) * 4.6, y = 1.0 + Math.floor(i / 2) * 2.08;
    the(s, x, y, 4.4, 1.95, { ten: "the-chap-hanh-" + i });
    vb(s, [{ h: t }, { p: d }], { x: x + 0.15, y: y + 0.1, w: 4.1, h: 1.8, fontSize: 12.5 });
  });
  s.addNotes("Các linh kiện này kế thừa từ mô hình tham khảo. Điểm mới là quạt chạy 2 tốc độ bằng PWM và có giai đoạn thông gió bổ sung.");

  // =================================================================== 9. CO SO LY THUYET - VAN DIEN TU
  s = noiDung("Cơ sở lý thuyết: van điện từ 12V thường đóng", "Cơ sở lý thuyết");
  vb(s, [
    { h: "Cấu tạo" },
    { p: "Van gồm thân van có lỗ thông, lõi thép (piston) di động, lò xo hồi vị, gioăng làm kín và cuộn dây quấn quanh ống dẫn hướng lõi thép." },
    { h: "Nguyên lý của van thường đóng (NC)" },
    { b: "Không cấp điện: lò xo đẩy lõi thép ép gioăng vào lỗ van, van đóng." },
    { b: "Cấp 12 V: cuộn dây tạo từ trường hút lõi thép lên, thắng lực lò xo, van mở cho dòng khí đi qua." },
    { b: "Ngắt điện: từ trường mất, lò xo đẩy lõi thép về, van đóng lại." },
    { h: "Phân loại theo cách tác động" },
    { b: ["Tác động trực tiếp:", " lõi thép đóng mở trực tiếp lỗ van, làm việc được từ áp suất 0 bar, phù hợp đường gas áp thấp."] },
    { b: ["Tác động gián tiếp (có màng):", " dùng áp suất của môi chất để hỗ trợ mở van, cần chênh áp tối thiểu nên không phù hợp áp gas dân dụng sau van giảm áp (khoảng 30 mbar)."] },
  ], { x: 0.5, y: 1.0, w: 5.4, h: 4.15, fontSize: 12.5 });
  the(s, 6.15, 1.0, 3.35, 4.1, { nen: CAM, ten: "the-ly-do-nc" });
  vb(s, [
    { h: "Lý do chọn loại thường đóng" },
    { p: "Van thường đóng an toàn khi có sự cố (fail-safe): mất điện lưới và hết pin, ESP32 bị treo hoặc khởi động lại, đứt dây điều khiển relay thì van đều tự đóng, gas bị cô lập." },
    { h: "Nhược điểm và cách xử lý" },
    { b: "Phải cấp điện liên tục để giữ van mở, công suất khoảng 6 W, cuộn dây nóng lên khi làm việc lâu. Khi chạy bằng pin, phần này chiếm phần lớn điện năng nên hệ thống tự khóa van khi pin yếu." },
    { b: "Khi ngắt, cuộn dây sinh điện áp cảm ứng lớn; diode 1N4007 mắc song song ngược với cuộn dây để dập xung này, bảo vệ tiếp điểm relay." },
  ], { x: 6.35, y: 1.15, w: 3.0, h: 3.85, fontSize: 12.5 });
  s.addNotes("Nhấn mạnh lý do chọn van thường đóng: mọi sự cố làm mất điện cuộn van đều dẫn đến khóa gas. Phân biệt van tác động trực tiếp và gián tiếp để giải thích yêu cầu chọn van.");

  // =================================================================== 10. CO SO LY THUYET - TELEGRAM
  s = noiDung("Cơ sở lý thuyết: cảnh báo từ xa qua Telegram Bot", "Cơ sở lý thuyết");
  vb(s, [
    { h: "Telegram Bot API" },
    { p: "Người dùng tạo bot qua tài khoản BotFather và nhận một mã token bí mật. Thiết bị gửi yêu cầu HTTPS tới máy chủ api.telegram.org kèm token để gửi và nhận tin nhắn." },
    { b: ["sendMessage:", " gửi tin nhắn tới một chat_id, ở đây là tài khoản Telegram của chủ nhà."] },
    { b: ["getUpdates:", " hỏi máy chủ các tin nhắn mới. ESP32 hỏi định kỳ 2 s một lần nên không cần IP tĩnh hay mở cổng trên router."] },
    { h: "Bảo mật" },
    { b: "Kết nối mã hóa TLS; ESP32 kiểm tra chứng chỉ gốc của máy chủ Telegram." },
    { b: "Bot chỉ thực hiện lệnh khi chat_id người gửi trùng với chat_id đã cấu hình." },
    { b: "Token và mật khẩu Wi-Fi để trong tệp riêng, không đưa lên kho mã nguồn." },
  ], { x: 0.5, y: 1.0, w: 4.5, h: 4.15, fontSize: 12.5 });
  chu(s, "So sánh các phương án báo từ xa", { x: 5.25, y: 1.0, w: 4.25, h: 0.3, fontSize: 13.5, bold: true, color: H.accent1 });
  bang(s, [
    ["Phương án", "Ưu điểm", "Nhược điểm"],
    ["Telegram Bot", "Miễn phí, có thông báo đẩy trên điện thoại, không cần viết ứng dụng", "Cần Wi-Fi và Internet"],
    ["Blynk", "Có sẵn giao diện nút, đồ thị", "Gói miễn phí giới hạn, phụ thuộc máy chủ Blynk"],
    ["MQTT", "Nhẹ, phù hợp hệ nhiều thiết bị", "Cần máy chủ broker và ứng dụng riêng"],
    ["SMS (module SIM)", "Không cần Wi-Fi", "Thêm module SIM800L, tốn phí mỗi tin nhắn"],
  ], { cam: [1], dam0: true, bang: { x: 5.25, y: 1.38, w: 4.25, colW: [1.2, 1.75, 1.3], rowH: [0.32, 0.8, 0.6, 0.6, 0.6], fontSize: 11 } });
  s.addNotes("Giải thích vì sao chọn Telegram: miễn phí, không phải viết ứng dụng điện thoại, có thông báo đẩy. Nhược điểm chung của các phương án qua Internet là phụ thuộc mạng, nên mọi xử lý an toàn vẫn chạy tại chỗ.");

  // =================================================================== 11. CO SO LY THUYET - UPS
  s = noiDung("Cơ sở lý thuyết: nguồn dự phòng UPS", "Cơ sở lý thuyết");
  vb(s, [
    { h: "Mạch UPS mini 12V" },
    { p: "Là loại mạch nguồn dùng cho modem Wi-Fi, gồm khối sạc pin và khối chuyển mạch. Khi có điện lưới, adapter 12V vừa cấp cho tải vừa sạc pin. Khi mất điện, tải được chuyển sang pin mà không bị ngắt, ESP32 không bị khởi động lại." },
    { h: "Khối pin Li-ion 18650 ghép 3S" },
    { b: "3 cell nối tiếp: điện áp 9,6 V khi cạn, 12,6 V khi đầy, danh định 11,1 V." },
    { b: "Dung lượng 2600 mAh mỗi cell, năng lượng khoảng 29 Wh; tính dùng được 85% là khoảng 24 Wh." },
    { b: "Cần mạch bảo vệ (BMS) chống sạc quá, xả quá và ngắn mạch; nên dùng pin cùng loại, cùng lô." },
  ], { x: 0.5, y: 1.0, w: 4.5, h: 4.15, fontSize: 12.5 });
  vb(s, [
    { h: "Giám sát nguồn bằng ESP32" },
    { b: "Điện áp adapter và điện áp pin được đưa qua cầu chia 47 kΩ/10 kΩ (hệ số 5,7) vào GPIO35 và GPIO39. Ví dụ 12,6 V chia còn 2,21 V, nằm trong dải đo của ADC." },
    { b: "Đọc bằng hàm analogReadMilliVolts() (đã hiệu chuẩn theo eFuse), lấy trung bình 8 mẫu, đo mỗi 1 s." },
    { b: "Điện áp adapter lớn hơn 9 V thì coi là có điện lưới." },
    { b: "Phần trăm pin tính gần đúng tuyến tính theo điện áp từ 9,6 V (0%) đến 12,6 V (100%)." },
    { h: "Ứng dụng trong đề tài" },
    { p: "Mất điện lưới: báo Telegram, hệ thống tiếp tục giám sát. Pin còn ≤ 20%: báo pin yếu và tự khóa van. Có điện lại: báo Telegram." },
  ], { x: 5.25, y: 1.0, w: 4.25, h: 4.15, fontSize: 12.5 });
  s.addNotes("Phần trăm pin tính theo điện áp chỉ là gần đúng vì đường xả của pin Li-ion không tuyến tính; đủ dùng cho mục đích cảnh báo pin yếu.");

  // =================================================================== 12. SO DO KHOI
  pres.addSection({ title: "Thiết kế hệ thống" });
  s = noiDung("Sơ đồ khối hệ thống", "Thiết kế hệ thống");
  await anh(s, "so-do-khoi.png", 0.5, 0.95, 9.0, 4.25, "so-do-khoi");
  s.addNotes("Khối viền đen kế thừa từ mô hình tham khảo; khối nền cam là phần mở rộng: nút nhấn, giám sát nguồn, relay và van gas, khối UPS và đường truyền Telegram. Đường nét đứt là đường cấp nguồn.");

  // =================================================================== 13. CHUC NANG CAC KHOI
  s = noiDung("Chức năng các khối", "Thiết kế hệ thống");
  bang(s, [
    ["Khối", "Thành phần", "Chức năng"],
    ["Cảm biến", "MQ-2, cầu chia 10 kΩ/20 kΩ, tụ 100 nF", "Đổi nồng độ khí thành điện áp, hạ về dưới 3,3 V, lọc nhiễu"],
    ["Xử lý trung tâm", "ESP32 DevKit V1", "Lõi 1: đọc cảm biến, xét trạng thái, điều khiển; lõi 0: Telegram"],
    ["Nhập lệnh tại chỗ", "Nút 1 (GPIO4), nút RESET (GPIO32)", "Nút 1: tắt còi, giữ 3 s mở van. RESET: tắt quạt, đóng cửa, mở van"],
    ["Cảnh báo tại chỗ", "LED xanh, vàng, đỏ; còi 5V qua S8050", "Hiển thị trạng thái, phát âm báo khác nhau theo từng mức"],
    ["Thông gió", "Servo MG90S; quạt 12V qua L298N", "Mở cửa sổ 90°, hút gas ra ngoài với 2 mức tốc độ"],
    ["Cô lập nguồn gas", "Relay 5V, van điện từ 12V thường đóng, 1N4007", "Khóa van khi nguy hiểm, lỗi cảm biến, pin yếu, mất điện"],
    ["Giám sát nguồn", "Cầu chia 47 kΩ/10 kΩ vào GPIO35, GPIO39", "Phát hiện mất điện lưới, đo điện áp và phần trăm pin"],
    ["Nguồn", "Adapter 12V-2A, UPS 3 × 18650, LM2596", "12 V cho quạt, van; 5 V cho ESP32, cảm biến, servo, relay"],
    ["Truyền thông", "Router Wi-Fi, Telegram Bot", "Gửi cảnh báo về điện thoại, nhận lệnh từ chủ nhà"],
  ], { cam: [3, 6, 7, 8, 9], dam0: true, bang: { colW: [1.75, 3.0, 4.25], rowH: 0.39, fontSize: 12 } });
  s.addNotes("Đi lần lượt từng khối theo sơ đồ khối. Các hàng nền cam là khối mở rộng hoặc khối được sửa đổi so với mô hình tham khảo.");

  // =================================================================== 14. BANG CHAN
  s = noiDung("Sơ đồ nối dây: bảng chân kết nối", "Thiết kế hệ thống");
  bang(s, [
    ["Chân ESP32", "Nối tới", "Ghi chú"],
    ["GPIO34 (ADC1)", "MQ-2 AO qua cầu chia 10 kΩ/20 kΩ", "Tụ lọc 100 nF xuống GND"],
    ["GPIO35 (ADC1)", "Adapter 12V qua cầu chia 47 kΩ/10 kΩ", "Phát hiện mất điện lưới"],
    ["GPIO39 (ADC1)", "Cực dương khối pin 3S qua cầu chia 47 kΩ/10 kΩ", "Tính phần trăm pin dự phòng"],
    ["GPIO4", "Nút 1 xuống GND", "INPUT_PULLUP, chống dội 40 ms"],
    ["GPIO32", "Nút RESET xuống GND", "INPUT_PULLUP, chống dội 40 ms"],
    ["GPIO18, 19, 21", "LED xanh, vàng, đỏ", "Nối tiếp 220 Ω"],
    ["GPIO23", "Còi 5V qua transistor S8050", "Điện trở nền 1 kΩ"],
    ["GPIO13", "Servo MG90S (dây tín hiệu màu cam)", "PWM 50 Hz, 0° và 90°"],
    ["GPIO14, 27, 26", "L298N: ENA, IN1, IN2", "ENA nhận PWM 1 kHz"],
    ["GPIO16", "Module relay, tiếp điểm NO cấp 12 V cho van", "Kích mức thấp; relay hút thì van mở"],
    ["VIN, GND", "5 V từ LM2596, GND chung toàn mạch", "Tải 12 V lấy trực tiếp từ UPS"],
  ], { cam: [2, 3, 4, 5, 10], bang: { colW: [1.8, 3.9, 3.3], rowH: 0.325, fontSize: 12 } });
  chu(s, "Hàng nền cam: phần mở rộng. Sơ đồ nối dây chi tiết: docs/hinh/so-do-noi-day.png",
     { x: 0.5, y: 5.0, w: 9.0, h: 0.22, fontSize: 10.5, color: C.accent6, italic: true });
  s.addNotes("Tín hiệu analog chỉ dùng ADC1 (GPIO34, 35, 39) vì ADC2 không dùng được khi bật Wi-Fi. GPIO34, 35, 39 là chân chỉ vào, không có điện trở kéo trong, phù hợp đọc analog.");

  // =================================================================== 15. NGUYEN LY 1
  s = noiDung("Sơ đồ nguyên lý: khối cảm biến và khối cảnh báo", "Thiết kế hệ thống");
  await anh(s, "nguyen-ly-cam-bien.png", 0.5, 1.0, 4.2, 2.15, "nl-cam-bien");
  await anh(s, "nguyen-ly-led-coi.png", 4.95, 1.0, 4.55, 2.15, "nl-led-coi");
  vb(s, [
    { h: "Mạch cảm biến và cầu chia áp" },
    { p: "V_ADC = V_AO × 20 / (10 + 20) = ⅔ V_AO. Khi AO lên tối đa 5 V thì V_ADC = 3,33 V, vừa với dải đo ADC. Tổng trở cầu chia 30 kΩ nên dòng qua cầu chỉ khoảng 0,17 mA, ít ảnh hưởng tới điện áp AO (mô hình tham khảo dùng 1 kΩ/2 kΩ). Tụ 100 nF cùng điện trở tương đương 6,7 kΩ tạo bộ lọc thông thấp, tần số cắt khoảng 240 Hz." },
  ], { x: 0.5, y: 3.3, w: 4.3, h: 1.85, fontSize: 12.5 });
  vb(s, [
    { h: "Mạch LED và còi" },
    { p: "Dòng LED: I = (3,3 − 2,0) / 220 ≈ 6 mA. Còi 5 V đóng cắt bằng S8050: dòng nền I_B ≈ (3,3 − 0,7) / 1 kΩ = 2,6 mA, đủ đưa transistor vào bão hòa với dòng còi khoảng 30 mA. Diode 1N4148 mắc song song còi bảo vệ transistor khỏi xung ngược." },
  ], { x: 5.1, y: 3.3, w: 4.4, h: 1.85, fontSize: 12.5 });
  s.addNotes("So với mô hình tham khảo, cầu chia dùng điện trở lớn hơn (10k/20k) để giảm dòng tải lên ngõ AO của module.");

  // =================================================================== 16. NGUYEN LY 2
  s = noiDung("Sơ đồ nguyên lý: khối quạt hút và khối van gas", "Thiết kế hệ thống");
  await anh(s, "nguyen-ly-quat-l298n.png", 0.5, 1.0, 4.4, 2.15, "nl-quat");
  await anh(s, "nguyen-ly-van-gas.png", 5.1, 1.0, 4.4, 2.15, "nl-van");
  vb(s, [
    { h: "Mạch quạt hút và servo" },
    { p: "Quạt 12 V nối OUT1, OUT2 của L298N; IN1 = 1, IN2 = 0 cho quạt quay một chiều. ENA nhận PWM 1 kHz từ GPIO14: duty 170/255 khi cảnh báo, 255/255 khi nguy hiểm, 150/255 khi lỗi cảm biến, 110/255 khi thông gió bổ sung. Tụ 470 µF giữ áp lúc quạt khởi động. Servo MG90S lấy nguồn 5 V, tín hiệu từ GPIO13." },
  ], { x: 0.5, y: 3.3, w: 4.4, h: 1.85, fontSize: 12.5 });
  vb(s, [
    { h: "Mạch van điện từ (mở rộng)" },
    { p: "GPIO16 điều khiển module relay có opto, kích mức thấp. Van nối vào tiếp điểm thường hở (NO): relay hút thì van được cấp 12 V và mở; relay nhả thì van mất điện và đóng. Khi ESP32 khởi động lại, mất nguồn hoặc đứt dây điều khiển, relay luôn nhả nên van luôn về trạng thái đóng. Diode 1N4007 dập xung ngược của cuộn van." },
  ], { x: 5.1, y: 3.3, w: 4.4, h: 1.85, fontSize: 12.5 });
  s.addNotes("Cách nối van vào tiếp điểm NO là chủ ý: trạng thái mặc định của mọi linh kiện khi có sự cố (relay nhả, van không có điện) đều là khóa gas.");

  // =================================================================== 17. NGUON DU PHONG
  s = noiDung("Sơ đồ nguyên lý: khối nguồn dự phòng", "Thiết kế hệ thống");
  await anh(s, "nguyen-ly-nguon-ups.png", 0.5, 0.95, 5.4, 2.05, "nl-nguon");
  await anh(s, "bieu-do-thoi-gian-pin.png", 6.1, 0.95, 3.4, 2.05, "bd-pin");
  vb(s, [
    { h: "Ước tính công suất và thời gian chạy pin" },
    { p: "Tải nền gồm ESP32 (có Wi-Fi), sợi đốt MQ-2, relay, LED khoảng 2,2 W; van giữ mở thêm khoảng 6 W. Với khoảng 24 Wh pin dùng được, hệ thống chạy khoảng 2,9 giờ khi van mở (8,2 W) và khoảng 11 giờ khi van đóng (2,2 W). Đây là số tính toán lý thuyết, cần đo kiểm chứng trên mô hình." },
  ], { x: 0.5, y: 3.15, w: 4.5, h: 2.0, fontSize: 12.5 });
  the(s, 5.25, 3.15, 4.25, 1.95, { nen: CAM, ten: "the-chinh-sach-pin" });
  vb(s, [
    { h: "Chính sách năng lượng khi mất điện" },
    { b: "Mất điện lưới: chuyển sang pin, gửi Telegram báo mất điện." },
    { b: "Pin còn ≤ 20%: báo pin yếu và tự khóa van để kéo dài thời gian giám sát, cảnh báo." },
    { b: "Có điện lại: báo Telegram; van chỉ mở khi người dùng xác nhận." },
  ], { x: 5.4, y: 3.25, w: 4.0, h: 1.8, fontSize: 12.5 });
  s.addNotes("Pin 2600 mAh, dùng 85%, tổng khoảng 24 Wh. Van chiếm phần lớn điện năng nên khóa van khi pin yếu giúp kéo dài thời gian giám sát gần gấp 4 lần.");

  // =================================================================== 18. PROTEUS
  s = noiDung("Mô phỏng trên Proteus", "Thiết kế hệ thống");
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 1.0, w: 4.4, h: 4.1, rectRadius: 0.06, fill: { color: C.background2 },
    line: { color: H.accent6, width: 1.25, dashType: "dash" }, objectName: "khung-anh-proteus" });
  chu(s, "[ Chèn ảnh chụp mạch mô phỏng Proteus ]\nvẽ theo docs/huong-dan-proteus.md",
     { x: 0.7, y: 2.6, w: 4.0, h: 0.8, fontSize: 13, color: C.accent6, align: "center", valign: "middle", italic: true });
  vb(s, [
    { h: "Linh kiện thay thế khi mô phỏng" },
    { b: "Biến trở thay cho ngõ AO của MQ-2, vặn để thay đổi mức gas." },
    { b: "Relay và đèn 12 V (LAMP) thay van điện từ: đèn sáng là van mở." },
    { b: "Công tắc thay tín hiệu có hoặc mất điện lưới vào GPIO35." },
    { b: "Wi-Fi và Telegram không mô phỏng được, kiểm tra trên mạch thật." },
    { h: "Kịch bản kiểm tra" },
    { b: "Vượt 1500: LED vàng, servo quay 90°, quạt chạy 67%." },
    { b: "Vượt 2500: LED đỏ, còi hú, quạt 100%, relay nhả (van đóng)." },
    { b: "Hạ dưới 1380: LED xanh, quạt chạy thêm 60 s, van vẫn khóa." },
    { b: "Giữ nút 1 trong 3 s: relay hút lại, van mở." },
    { b: "Bấm nút RESET lúc quạt còn chạy thêm: quạt tắt, servo về 0°, van mở." },
    { b: "Rút dây GPIO34: sau 3 s chuyển LỖI CẢM BIẾN." },
  ], { x: 5.15, y: 1.0, w: 4.35, h: 4.15, fontSize: 12 });
  s.addNotes("Proteus không có Wi-Fi nên phần Telegram được kiểm tra trên mạch thật. Nếu thư viện ESP32 trong Proteus không chạy được chương trình, mô phỏng dùng để trình bày mạch nguyên lý.");

  // =================================================================== 19. LUU DO (ve bang shape)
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
  s.addNotes("Khi cấp nguồn, chương trình đóng van trước tiên, chờ MQ-2 làm nóng 30 s. Sau đó mỗi 100 ms đọc ADC một lần, kiểm tra lỗi cảm biến trước rồi mới so ngưỡng nguy hiểm, cảnh báo. Kết quả được xuất ra các cơ cấu chấp hành; nếu trạng thái thay đổi thì một sự kiện được đưa vào hàng đợi để gửi Telegram. Vòng lặp không dùng delay(). Lưu đồ chi tiết: docs/hinh/luu-do-tong-quat.png.");

  // =================================================================== 20. BANG TRANG THAI
  s = noiDung("Các trạng thái hoạt động và đáp ứng đầu ra", "Thuật toán điều khiển");
  const tt = (t, mau) => ({ text: t, options: { bold: true, color: mau } });
  bang(s, [
    ["Trạng thái", "Điều kiện", "LED", "Còi", "Cửa sổ", "Quạt", "Van gas"],
    [tt("KHỞI ĐỘNG", H.dk1), "30 s đầu sau khi cấp nguồn", "Vàng nháy", "Tắt", "Đóng", "Tắt", "Đóng"],
    [tt("AN TOÀN", H.accent2), "ADC ≤ 1500 (từ mức trên về khi < 1380)", "Xanh", "Tắt", "Đóng", "Tắt", "Mở, nếu chưa bị khóa"],
    [tt("CẢNH BÁO", "B07D00"), "1500 < ADC ≤ 2500", "Vàng", "Bíp 0,2 s mỗi 1 s", "Mở 90°", "67%", "Mở"],
    [tt("NGUY HIỂM", H.accent4), "ADC > 2500, hoặc cảnh báo kéo dài quá 45 s", "Đỏ", "Kêu 0,4 s, nghỉ 0,5 s", "Mở 90°", "100%", "Khóa"],
    [tt("LỖI CẢM BIẾN", H.accent6), "ADC < 50 hoặc > 4090 liên tục 3 s", "Vàng, đỏ luân phiên", "3 tiếng bíp mỗi 5 s", "Mở 90°", "60%", "Khóa"],
  ], { bang: { colW: [1.35, 2.35, 1.05, 1.35, 0.85, 0.65, 1.4], rowH: [0.36, 0.55, 0.55, 0.55, 0.55, 0.55], fontSize: 12 } });
  vb(s, [
    { b: "Khi vừa thoát sự cố về AN TOÀN, cửa sổ vẫn mở và quạt chạy thêm 60 s ở mức 43% (110/255) để hút nốt khí còn lại." },
    { b: "Ở AN TOÀN mà van đang bị khóa, LED đỏ chớp ngắn 150 ms mỗi 2 s để nhắc người dùng kiểm tra và mở lại van." },
    { b: "Nhấn nút ngắn tắt còi 2 phút; nếu trạng thái nặng lên trong lúc đó thì còi kêu lại ngay. Mỗi lần đổi trạng thái đều gửi tin nhắn Telegram." },
  ], { x: 0.5, y: 4.2, w: 9.0, h: 0.95, fontSize: 12 });
  s.addNotes("Bảng tóm tắt đáp ứng của từng trạng thái. Trạng thái KHỞI ĐỘNG và cơ chế khóa van là phần bổ sung so với mô hình tham khảo.");

  // =================================================================== 21. SO DO TRANG THAI
  s = noiDung("Sơ đồ chuyển trạng thái và cơ chế khóa van", "Thuật toán điều khiển");
  await anh(s, "so-do-trang-thai.png", 0.5, 0.95, 9.0, 1.75, "so-do-trang-thai");
  const kv = [["Khi nào van bị khóa", H.accent4, "Van được giữ đóng trong 30 s khởi động và bị khóa (chốt lại) khi hệ thống vào NGUY HIỂM, vào LỖI CẢM BIẾN, hoặc khi đang mất điện lưới mà pin còn ≤ 20%."],
              ["Khi nào van được mở lại", H.accent2, "Van không tự mở khi nồng độ giảm. Chỉ khi đã về AN TOÀN và người dùng xác nhận (giữ nút 1 trong 3 s, bấm nút RESET, gửi /molai hoặc /reset) thì relay mới hút lại. Chưa an toàn thì lệnh bị từ chối."],
              ["Chống nhảy trạng thái", H.dk1, "Ngưỡng lên và ngưỡng xuống lệch nhau 120 đơn vị ADC. Cảnh báo kéo dài quá 45 s được coi là rò rỉ kéo dài và nâng lên NGUY HIỂM, giữ mức này cho đến khi ADC < 1380."]];
  kv.forEach(([t, mau, d], i) => {
    const x = 0.5 + i * 3.05;
    the(s, x, 2.85, 2.85, 2.25, { ten: "the-khoa-van-" + i, vien: mau, nen: "FFFFFF" });
    vb(s, [{ h: t }, { p: d }], { x: x + 0.15, y: 2.95, w: 2.55, h: 2.1, fontSize: 12.5 });
  });
  s.addNotes("Mở rộng sơ đồ trạng thái của mô hình tham khảo bằng vùng trễ và cơ chế chốt khóa van. Van đã khóa không tự mở lại dù nồng độ đã giảm, để người dùng kiểm tra nguyên nhân rò rỉ trước.");

  // =================================================================== 21b. NUT RESET
  s = noiDung("Nút RESET: đưa hệ thống về hoạt động bình thường", "Thuật toán điều khiển");
  vb(s, [
    { h: "Mục đích" },
    { p: "Sau sự cố, khi người dùng đã kiểm tra và xử lý nguyên nhân rò rỉ, chỉ cần bấm một nút để hệ thống chạy lại bình thường, không phải chờ hết 60 s thông gió bổ sung và không phải mở van riêng." },
    { h: "Khi bấm RESET (đã AN TOÀN)" },
    { b: "Quạt hút tắt ngay." },
    { b: "Servo gập cửa sổ về 0°." },
    { b: "Relay hút, van gas mở lại." },
    { b: "Bật lại còi nếu đang tạm tắt; gửi tin \"Đã RESET\" qua Telegram." },
    { h: "Phần cứng" },
    { p: "Nút nhấn thường hở giữa GPIO32 và GND, dùng điện trở kéo lên nội, chống dội 40 ms. Lệnh /reset trên Telegram cho kết quả giống nút." },
  ], { x: 0.5, y: 1.0, w: 4.2, h: 4.15, fontSize: 12.5 });
  chu(s, "Các thao tác của người dùng", { x: 4.95, y: 1.0, w: 4.55, h: 0.3, fontSize: 13.5, bold: true, color: H.accent1 });
  bang(s, [
    ["Thao tác", "Trạng thái", "Kết quả"],
    ["Nút 1, nhấn ngắn", "Đang có báo động", "Tắt còi 2 phút, đèn và quạt vẫn chạy"],
    ["Nút 1, giữ 3 s (/molai)", "AN TOÀN, van đang khóa", "Mở lại van; quạt vẫn chạy hết 60 s thông gió bổ sung"],
    ["Nút RESET (/reset)", "AN TOÀN", "Tắt quạt, đóng cửa, mở van, chạy lại bình thường"],
    ["Nút RESET (/reset)", "CẢNH BÁO, NGUY HIỂM, LỖI CẢM BIẾN", "Từ chối: còi bíp dài 1 s, Telegram báo lý do; quạt, cửa, van giữ nguyên"],
  ], { cam: [3, 4], dam0: true, bang: { x: 4.95, y: 1.38, w: 4.55, colW: [1.35, 1.35, 1.85], rowH: [0.34, 0.6, 0.72, 0.6, 0.85], fontSize: 11.5 } });
  the(s, 4.95, 4.62, 4.55, 0.5, { nen: CAM, ten: "the-reset-an-toan" });
  chu(s, "Khi còn gas, quạt và cửa sổ đang thoát khí và mở van sẽ cấp thêm gas, nên RESET chỉ chạy khi đã AN TOÀN.",
     { x: 5.07, y: 4.62, w: 4.35, h: 0.5, fontSize: 11.5, valign: "middle" });
  s.addNotes("Nút RESET là chức năng bổ sung theo yêu cầu vận hành: sau khi xử lý xong sự cố, bấm một lần là quạt tắt, cửa đóng, van mở. Điều kiện an toàn được giữ: hệ thống chỉ reset khi nồng độ đã dưới ngưỡng.");

  // =================================================================== 22. KIEN TRUC 2 LOI
  s = noiDung("Kiến trúc phần mềm: phân chia tác vụ trên 2 lõi ESP32", "Thuật toán điều khiển");
  const loi = (x, tieu, mau, ds, ten) => {
    the(s, x, 1.0, 3.6, 2.85, { ten, vien: mau, nen: "FFFFFF" });
    s.addShape(pres.shapes.RECTANGLE, { x: x + 0.12, y: 1.1, w: 3.36, h: 0.38, fill: { color: mau }, line: { type: "none" } });
    chu(s, tieu, { x: x + 0.12, y: 1.1, w: 3.36, h: 0.38, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
    vb(s, ds.map((t) => ({ b: t })), { x: x + 0.15, y: 1.58, w: 3.3, h: 2.22, fontSize: 12 });
  };
  loi(0.5, "LÕI 1 · loop() · điều khiển tại chỗ", H.dk1, ["Đọc ADC mỗi 100 ms, lọc trung bình 10 mẫu", "Xác định trạng thái; điều khiển LED, còi, servo, quạt, relay van", "Đọc 2 nút nhấn; đo điện lưới và pin mỗi 1 s", "Ghi log CSV qua Serial mỗi 1 s", "Không có lệnh nào phải chờ mạng"], "loi-1");
  loi(5.9, "LÕI 0 · tác vụ FreeRTOS · Telegram", H.accent5, ["Kết nối Wi-Fi, thử lại mỗi 15 s khi mất mạng", "Lấy sự kiện từ hàng đợi (tối đa 12), gửi sendMessage", "Gọi getUpdates mỗi 2 s, kiểm tra chat_id", "Chuyển lệnh /tatcoi, /molai, /reset sang lõi 1", "Đang NGUY HIỂM: nhắc lại cảnh báo mỗi 60 s"], "loi-0");
  const hd2 = [["Hàng đợi sự kiện →", 1.3], ["← Hàng đợi lệnh", 2.05], ["Ảnh chụp trạng thái →", 2.8]];
  hd2.forEach(([t, y]) => {
    chu(s, t, { x: 4.12, y, w: 1.76, h: 0.3, fontSize: 11.5, bold: true, align: "center", color: C.accent1 });
    muiTen(s, t.startsWith("←") ? 5.88 : 4.12, y + 0.38, t.startsWith("←") ? 4.12 : 5.88, y + 0.38, H.accent1);
  });
  chu(s, "Lệnh Telegram", { x: 0.5, y: 4.0, w: 2.0, h: 0.28, fontSize: 13.5, bold: true, color: H.accent1 });
  const lenh = [["/trangthai", "Mức gas, ADC, van, quạt, cửa, nguồn, pin"], ["/tatcoi", "Tạm tắt còi 2 phút"], ["/molai", "Mở lại van, chỉ khi đã AN TOÀN"], ["/reset", "Tắt quạt, đóng cửa, mở van khi AN TOÀN"]];
  lenh.forEach(([a, b], i) => {
    const x = 0.5 + i * 2.3;
    the(s, x, 4.32, 2.15, 0.8, { ten: "lenh-" + i });
    chu(s, a, { x: x + 0.12, y: 4.37, w: 1.95, h: 0.28, fontSize: 13, bold: true, color: C.accent5, fontFace: "Courier New" });
    chu(s, b, { x: x + 0.12, y: 4.66, w: 1.95, h: 0.42, fontSize: 11.5, color: C.accent6 });
  });
  s.addNotes("Mỗi lần gọi Telegram mất 1–3 giây. Nếu gọi trong loop() thì việc đọc cảm biến bị trễ theo. Tách sang lõi 0 và trao đổi qua hàng đợi FreeRTOS giúp vòng điều khiển luôn chạy đều 100 ms, kể cả khi mất mạng. Ảnh chụp trạng thái được bảo vệ bằng khóa portMUX khi đọc, ghi.");

  // =================================================================== 23. LUU DO TELEGRAM (ve bang shape)
  s = noiDung("Lưu đồ tác vụ cảnh báo từ xa (lõi 0)", "Thuật toán điều khiển");
  {
    const o = (x, y, w, h, t, op = {}) => {
      s.addShape(op.hinh || pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: op.nen || "FFFFFF" },
        line: { color: op.vien || H.dk1, width: 1.25 }, objectName: op.ten });
      chu(s, t, { x: x + 0.04, y, w: w - 0.08, h, fontSize: op.co || 11, align: "center", valign: "middle", bold: !!op.dam, color: C.text1 });
    };
    const nhan = (t, x, y, w = 0.5) => chu(s, t, { x, y, w, h: 0.22, fontSize: 10.5, color: C.accent6, align: "center" });
    const KC = pres.shapes.FLOWCHART_DECISION;
    // Hang 1 (y giua 1.55)
    o(0.5, 1.27, 1.3, 0.56, "TÁC VỤ\nTELEGRAM", { hinh: pres.shapes.FLOWCHART_TERMINATOR, dam: 1, ten: "tg-bat-dau" });
    o(2.05, 1.22, 1.55, 0.66, "Kết nối Wi-Fi\nnạp chứng chỉ gốc", { ten: "tg-wifi" });
    o(3.95, 1.12, 1.55, 0.86, "Wi-Fi đã\nkết nối?", { hinh: KC, ten: "tg-q-wifi" });
    o(5.85, 1.12, 1.75, 0.86, "Còn sự kiện\nchưa gửi?", { hinh: KC, ten: "tg-q-sk" });
    o(7.9, 1.17, 1.6, 0.76, "sendMessage\nthành công thì xóa\nkhỏi hàng đợi", { nen: CAM, vien: H.accent1, ten: "tg-gui" });
    muiTen(s, 1.8, 1.55, 2.05, 1.55); muiTen(s, 3.6, 1.55, 3.95, 1.55); muiTen(s, 5.5, 1.55, 5.85, 1.55); muiTen(s, 7.6, 1.55, 7.9, 1.55);
    nhan("Rồi", 5.43, 1.3); nhan("Có", 7.5, 1.3);
    // Chua co Wi-Fi -> cho, thu lai
    o(3.95, 2.3, 1.55, 0.5, "Chờ, thử lại\nsau mỗi 15 s", { ten: "tg-cho" });
    muiTen(s, 4.725, 1.98, 4.725, 2.3); nhan("Chưa", 4.76, 2.03);
    doan(s, 3.95, 2.55, 3.78, 2.55); doan(s, 3.78, 2.55, 3.78, 1.55);
    // Khong co su kien / gui xong -> hoi lenh
    doan(s, 6.725, 1.98, 6.725, 2.95); doan(s, 6.725, 2.95, 8.7, 2.95); nhan("Không", 6.75, 2.03, 0.6);
    muiTen(s, 8.7, 1.93, 8.7, 3.12);
    // Hang 2 (y giua 3.55), di tu phai sang trai
    o(7.9, 3.12, 1.6, 0.86, "Đủ 2 s từ\nlần hỏi trước?", { hinh: KC, ten: "tg-q-2s" });
    o(5.85, 3.22, 1.75, 0.66, "getUpdates:\nđọc lệnh mới", { nen: CAM, vien: H.accent1, ten: "tg-doc" });
    o(3.95, 3.12, 1.55, 0.86, "Đúng chat ID\nchủ nhà?", { hinh: KC, ten: "tg-q-id" });
    o(2.05, 3.17, 1.55, 0.76, "/trangthai: trả lời\n/tatcoi, /molai,\n/reset: sang lõi 1", { nen: CAM, vien: H.accent1, ten: "tg-lenh", co: 10.5 });
    o(0.5, 3.27, 1.3, 0.56, "Nghỉ 100 ms\n(vTaskDelay)", { ten: "tg-nghi" });
    muiTen(s, 7.9, 3.55, 7.6, 3.55); muiTen(s, 5.85, 3.55, 5.5, 3.55); muiTen(s, 3.95, 3.55, 3.6, 3.55); muiTen(s, 2.05, 3.55, 1.8, 3.55);
    nhan("Rồi", 7.5, 3.3); nhan("Có", 3.55, 3.3);
    // Chua du 2 s, sai chat ID -> nghi
    doan(s, 8.7, 3.98, 8.7, 4.2); doan(s, 4.725, 3.98, 4.725, 4.2); doan(s, 8.7, 4.2, 1.15, 4.2); muiTen(s, 1.15, 4.2, 1.15, 3.83);
    nhan("Chưa", 8.73, 3.98); nhan("Không: từ chối", 4.76, 3.98, 1.2);
    // Nghi xong -> quay lai kiem tra Wi-Fi
    doan(s, 1.15, 3.27, 1.15, 2.55); doan(s, 1.15, 2.55, 3.78, 2.55);
  }
  vb(s, [
    { b: "Sự kiện phát sinh lúc mất mạng vẫn nằm trong hàng đợi (tối đa 12, đầy thì bỏ sự kiện cũ nhất); chỉ xóa khi đã gửi thành công." },
    { b: "Lệnh /tatcoi, /molai, /reset liên quan tới phần cứng nên được chuyển sang lõi 1 qua hàng đợi lệnh; tin nhắn sai chat ID bị từ chối." },
  ], { x: 0.5, y: 4.4, w: 9.0, h: 0.75, fontSize: 12 });
  s.addNotes("Phần nền cam là các bước gọi máy chủ Telegram. Các tin nhắn hệ thống gửi đi: hệ thống sẵn sàng; đổi trạng thái; nhắc lại khi đang nguy hiểm (mỗi 60 s); đã tắt còi; van đã mở lại hoặc bị từ chối mở; đã reset hoặc bị từ chối reset; mất điện lưới; có điện lại; pin yếu và đã khóa van. Lưu đồ đầy đủ: docs/hinh/luu-do-telegram.png.");

  // =================================================================== 24. NHIEU
  pres.addSection({ title: "Phân tích và tối ưu" });
  s = noiDung("Phân tích nhiễu nguồn và nhiễu tín hiệu", "Phân tích và tối ưu");
  vb(s, [
    { h: "Nguồn gây nhiễu" },
    { b: "Quạt DC có chổi than và cuộn van tạo xung điện áp, nhiễu điện từ khi đóng cắt." },
    { b: "Servo và quạt khởi động kéo dòng lớn, gây sụt áp tức thời trên đường nguồn." },
    { b: "Wi-Fi của ESP32 phát theo từng cụm, làm dao động nguồn 3,3 V và gây nhiễu lên ADC." },
    { h: "Biện pháp phần cứng" },
    { b: "Tách nguồn 12 V cho quạt, van khỏi nguồn 5 V logic, chỉ nối chung GND." },
    { b: "Tụ 470 µF và 100 nF đặt gần L298N, servo; diode dập xung trên cuộn van và còi." },
    { b: "Tụ 100 nF tại GPIO34 tạo bộ lọc RC thông thấp." },
    { h: "Biện pháp phần mềm" },
    { p: "Lọc trung bình trượt 10 mẫu, chu kỳ 100 ms (cửa sổ khoảng 1 s). Tổng được cộng dồn: mỗi lần chỉ cộng mẫu mới, trừ mẫu cũ nhất." },
    { p: "Công thức: ADC_k = (1/N) · Σ x_(k−i), với i = 0…N−1 và N = 10." },
  ], { x: 0.5, y: 1.0, w: 4.3, h: 4.15, fontSize: 12 });
  await anh(s, "bieu-do-loc-trung-binh.png", 4.95, 1.0, 4.55, 3.6, "bd-loc");
  chu(s, "Dữ liệu mô phỏng minh họa. Khi bảo vệ thay bằng log CSV đo trên mô hình.",
     { x: 4.95, y: 4.7, w: 4.55, h: 0.3, fontSize: 10.5, color: C.accent6, italic: true, align: "center" });
  s.addNotes("Bộ lọc trung bình trượt làm phẳng tín hiệu nhưng gây trễ khoảng nửa cửa sổ (0,5 s), chấp nhận được với bài toán phát hiện rò rỉ gas.");

  // =================================================================== 25. SAI SO MQ-2
  s = noiDung("Sai số do cảm biến MQ-2 và điều kiện môi trường", "Phân tích và tối ưu");
  bang(s, [
    ["Yếu tố", "Ảnh hưởng đến số đo", "Biện pháp trong đề tài"],
    ["Thời gian làm nóng", "Khi mới cấp nguồn, sợi đốt chưa đủ nhiệt, giá trị AO cao giả", "Bỏ qua 30 s đầu, giữ van đóng; cảm biến mới nên cấp nguồn liên tục 24–48 giờ trước khi hiệu chuẩn"],
    ["Nhiệt độ, độ ẩm", "Điện trở Rs thay đổi theo nhiệt độ và độ ẩm, mức nền dao động theo ngày, mùa", "Hiệu chuẩn tại vị trí lắp đặt; đặt ngưỡng cách mức nền đủ xa; dùng vùng trễ"],
    ["Nhạy chéo", "Khói, hơi cồn, hơi dầu mỡ khi nấu ăn cũng làm AO tăng", "Đặt cảm biến tránh hơi nấu trực tiếp; lọc trung bình để bỏ qua xung ngắn"],
    ["Luồng gió", "Gió lùa làm loãng khí cục bộ quanh cảm biến, phát hiện chậm", "Không đặt trước quạt hút, cửa sổ; lắp thấp gần sàn"],
    ["Lão hóa, bụi bẩn", "Độ nhạy giảm dần theo thời gian sử dụng", "Kiểm tra định kỳ bằng gas thử, cập nhật ngưỡng trong tệp cấu hình"],
    ["Sai lệch giữa các cảm biến", "Mỗi con MQ-2 có R0 khác nhau, cùng nồng độ cho AO khác nhau", "Hiệu chuẩn riêng cho từng cảm biến, không dùng lại ngưỡng của mô hình khác"],
  ], { dam0: true, vang: true, bang: { colW: [1.75, 3.3, 3.95], rowH: [0.36, 0.6, 0.6, 0.55, 0.55, 0.55, 0.6], fontSize: 12 } });
  s.addNotes("Các yếu tố này là lý do ngưỡng 1500 và 2500 chỉ là giá trị khởi đầu, phải hiệu chuẩn lại trên mô hình thật theo quy trình trong tài liệu hiệu chuẩn.");

  // =================================================================== 26. SAI SO ADC
  s = noiDung("Sai số ADC, cầu chia áp và quy đổi ngưỡng", "Phân tích và tối ưu");
  the(s, 0.5, 1.0, 4.3, 4.1, { ten: "the-sai-so" });
  vb(s, [
    { h: "Bước lượng tử ADC 12-bit" },
    { p: "ΔV = 3,3 V / 4095 ≈ 0,81 mV; sai số lượng tử e_q = ΔV/2 ≈ 0,40 mV. Quy về chân AO (nhân 3/2): khoảng 1,21 mV mỗi nấc." },
    { h: "Sai số do điện trở chia áp" },
    { p: "Điện trở dung sai ±1% làm hệ số ⅔ lệch tối đa khoảng ±0,7%. Sai lệch này được bù khi hiệu chuẩn ngưỡng trực tiếp trên mô hình." },
    { h: "Vùng phi tuyến của ADC ESP32" },
    { p: "Dưới khoảng 0,15 V và trên khoảng 3,1 V ADC của ESP32 sai lệch lớn, nên ngưỡng được đặt ở giữa dải. Hai ngưỡng 1500 và 2500 tương ứng V_ADC 1,21 V và 2,01 V (V_AO 1,81 V và 3,02 V). Điện áp nguồn và pin đọc bằng analogReadMilliVolts() có hiệu chuẩn eFuse." },
  ], { x: 0.7, y: 1.12, w: 3.95, h: 3.9, fontSize: 12.5 });
  await anh(s, "bieu-do-chia-ap.png", 5.0, 1.0, 4.5, 4.1, "bd-chia-ap");
  s.addNotes("Công thức quy đổi: V_ADC = ADC × 3,3 / 4095; V_AO = V_ADC × 1,5.");

  // =================================================================== 27. HYSTERESIS
  s = noiDung("Hạn chế báo động giả: vùng trễ và xác nhận lỗi", "Phân tích và tối ưu");
  await anh(s, "bieu-do-hysteresis.png", 0.5, 1.0, 5.4, 3.7, "bd-hysteresis");
  chu(s, "Mô phỏng minh họa: tín hiệu dao động quanh ngưỡng 1500 trong 40 s.",
     { x: 0.5, y: 4.75, w: 5.4, h: 0.3, fontSize: 10.5, color: C.accent6, italic: true, align: "center" });
  vb(s, [
    { h: "Vùng trễ (hysteresis) 120" },
    { p: "Hệ thống lên mức CẢNH BÁO khi ADC vượt 1500 nhưng chỉ về AN TOÀN khi ADC giảm dưới 1380. Trong mô phỏng, không có vùng trễ thì trạng thái đổi 13 lần trong 40 s; có vùng trễ thì không đổi lần nào." },
    { h: "Xác nhận lỗi 3 s" },
    { p: "Chỉ kết luận lỗi cảm biến khi ADC bất thường liên tục 3 s, tránh báo lỗi vì một mẫu nhiễu. Hợp lệ liên tục 5 s thì tự phục hồi." },
    { h: "Bỏ qua giai đoạn làm nóng" },
    { p: "30 s đầu không đánh giá mức gas vì MQ-2 còn nguội cho giá trị cao giả." },
  ], { x: 6.15, y: 1.0, w: 3.35, h: 4.15, fontSize: 12.5 });
  s.addNotes("Hiện tượng còi bật tắt liên tục khi nồng độ dao động quanh ngưỡng gây khó chịu và làm người dùng mất tin tưởng vào hệ thống; vùng trễ giải quyết vấn đề này.");

  // =================================================================== 28. DO TRE
  s = noiDung("Độ trễ hệ thống và cơ chế định thời", "Phân tích và tối ưu");
  chu(s, "Các thành phần tạo độ trễ", { x: 0.5, y: 1.0, w: 4.3, h: 0.3, fontSize: 13.5, bold: true, color: C.accent1 });
  bang(s, [
    ["Giai đoạn", "Độ trễ"],
    ["Cảm biến phản ứng (T90)", "Vài giây, tùy vị trí đặt và luồng gió"],
    ["Lấy mẫu và lọc", "100 ms × 10 mẫu, trễ trung bình ≈ 0,5 s"],
    ["Xử lý và xuất tín hiệu", "Dưới 1 ms; relay đóng cắt vài chục ms"],
    ["Servo mở cửa", "Khoảng 0,3 s cho góc 90°"],
    ["Báo Telegram", "Chờ tới 2 s và 1–3 s truyền HTTPS"],
  ], { dam0: true, vang: true, bang: { x: 0.5, y: 1.38, w: 4.3, colW: [1.9, 2.4], rowH: [0.34, 0.5, 0.5, 0.5, 0.5, 0.5], fontSize: 12 } });
  chu(s, "So sánh delay() và millis()", { x: 5.2, y: 1.0, w: 4.3, h: 0.3, fontSize: 13.5, bold: true, color: C.accent1 });
  const truc = (y, nhan, khoi) => {
    chu(s, nhan, { x: 5.2, y, w: 4.3, h: 0.3, fontSize: 12, bold: true });
    doan(s, 5.2, y + 0.9, 9.5, y + 0.9, H.accent6);
    khoi.forEach(([x, w, mau, t]) => {
      s.addShape(pres.shapes.RECTANGLE, { x, y: y + 0.38, w, h: 0.48, fill: { color: mau }, line: { type: "none" } });
      if (t) chu(s, t, { x, y: y + 0.38, w, h: 0.48, fontSize: 11, color: C.background1, align: "center", valign: "middle", bold: true });
    });
  };
  truc(1.38, "delay(): CPU đứng chờ, bỏ lỡ tín hiệu gas trong lúc chờ", [[5.2, 1.9, H.accent4, "delay 5000 ms"], [7.3, 1.9, H.accent4, "delay 5000 ms"]]);
  truc(2.48, "millis(): mỗi tác vụ tự kiểm tra Δt ≥ T", Array.from({ length: 15 }, (_, i) => [5.2 + i * 0.29, 0.07, H.dk1, ""]));
  vb(s, [
    { p: "Mỗi tác vụ lưu một mốc thời gian; khi millis() − mốc ≥ chu kỳ thì thực hiện và cập nhật mốc. Nhờ vậy đọc ADC (100 ms), nháy LED, phát còi, đo nguồn (1 s), ghi log (1 s) chạy xen kẽ, không tác vụ nào chặn tác vụ khác. Phần Telegram nằm ở lõi 0 nên không cộng thêm trễ cho phản ứng tại chỗ." },
  ], { x: 5.2, y: 3.55, w: 4.3, h: 1.6, fontSize: 12 });
  s.addNotes("Từ lúc ADC vượt 2500 đến khi relay nhả, độ trễ chủ yếu do bộ lọc (khoảng 0,5 s). Thời gian thực tế cần đo và điền vào bảng kết quả.");

  // =================================================================== 29. XU LY LOI
  s = noiDung("Xử lý lỗi và tình huống bất thường", "Phân tích và tối ưu");
  bang(s, [
    ["Tình huống", "Cách phát hiện", "Phản ứng của hệ thống"],
    ["Đứt dây AO, mất nguồn 5 V cảm biến", "ADC < 50 liên tục 3 s", "LỖI CẢM BIẾN: khóa van, mở cửa, quạt 60%, báo Telegram"],
    ["Chập AO lên nguồn, hở điện trở chia áp", "ADC > 4090 liên tục 3 s", "Như trên; tự phục hồi khi hợp lệ liên tục 5 s"],
    ["Mất điện lưới", "Điện áp adapter < 9 V (GPIO35)", "Chạy bằng pin, báo mất điện; có điện lại thì báo"],
    ["Pin dự phòng yếu", "Pin ≤ 20% khi không có điện lưới", "Khóa van để tiết kiệm điện, báo Telegram"],
    ["Mất Wi-Fi hoặc Internet", "WiFi.status() khác WL_CONNECTED", "Xử lý tại chỗ bình thường; giữ tối đa 12 sự kiện, gửi lại khi có mạng"],
    ["Người lạ nhắn tin cho bot", "chat_id không đúng", "Từ chối, không thực hiện lệnh"],
    ["ESP32 khởi động lại", "Hàm setup() chạy lại", "Đóng van trước tiên, chờ làm nóng 30 s rồi mới đánh giá"],
    ["Mất điện hoàn toàn", "Không cần phát hiện", "Van thường đóng tự khóa gas bằng lò xo (fail-safe)"],
  ], { vang: true, cam: [3, 4, 5, 6, 8], bang: { colW: [2.65, 2.45, 3.9], rowH: 0.43, fontSize: 12 } });
  s.addNotes("Nguyên tắc chung: khi hệ thống không chắc chắn về nồng độ gas thì ưu tiên trạng thái an toàn là khóa van và thông gió. Hàng nền cam là các tình huống phát sinh từ phần mở rộng.");

  // =================================================================== 30. KET QUA
  pres.addSection({ title: "Kết quả" });
  s = noiDung("Kết quả mô phỏng và kiểm nghiệm thực tế", "Kết quả");
  bang(s, [
    ["Hạng mục kiểm thử", "Chuẩn / thiết kế", "Đo được", "Sai số ε", "Đánh giá"],
    ["Mức nền trong không khí sạch", "–", "", "", ""],
    ["Ngưỡng cảnh báo", "ADC 1500", "", "", ""],
    ["Ngưỡng nguy hiểm", "ADC 2500", "", "", ""],
    ["Thời gian phát hiện lỗi cảm biến", "3 s", "", "", ""],
    ["Từ lúc vượt 2500 đến khi van đóng", "< 1 s", "", "", ""],
    ["Từ lúc đổi trạng thái đến khi nhận Telegram", "< 5 s", "", "", ""],
    ["Chuyển sang pin khi rút adapter", "Không gián đoạn", "", "", ""],
    ["Thời gian chạy pin, van đóng", "≈ 11 giờ (tính toán)", "", "", ""],
  ], { bang: { colW: [3.4, 1.8, 1.25, 1.15, 1.4], rowH: 0.4, fontSize: 12 } });
  chu(s, "Điền số liệu đo trên mô hình thật. Sai số tương đối: ε = |X_đo − X_chuẩn| / X_chuẩn × 100%. Quy trình đo: xem tài liệu hiệu chuẩn và kiểm thử.",
     { x: 0.5, y: 4.75, w: 9.0, h: 0.4, fontSize: 11, color: C.accent6, italic: true });
  s.addNotes("Bảng để trống để điền số liệu đo thật trên mô hình. Không dùng số liệu của đề tài tham khảo.");

  // =================================================================== 31. HUONG PHAT TRIEN
  pres.addSection({ title: "Kết luận" });
  s = noiDung("Hướng phát triển", "Kết luận");
  vb(s, [
    { h: "1. Thiết bị chấp hành chống cháy nổ" },
    { p: "Thay quạt DC chổi than bằng quạt không chổi than (BLDC) loại chống cháy nổ; đặt relay và mạch điều khiển trong hộp kín, ngoài vùng tích tụ gas; dùng van điện từ chuyên dụng cho gas có chứng nhận khi lắp đặt thực tế." },
    { h: "2. Ngắt điện các thiết bị trong bếp" },
    { p: "Thêm relay hoặc contactor cắt nguồn các ổ cắm khu vực bếp khi ở mức nguy hiểm, loại bỏ nguồn phát tia lửa từ ấm điện, lò vi sóng, tủ lạnh." },
  ], { x: 0.5, y: 1.0, w: 4.4, h: 4.15, fontSize: 13 });
  vb(s, [
    { h: "3. Lưu trữ dữ liệu và bảng điều khiển web" },
    { p: "Gửi dữ liệu nồng độ lên máy chủ qua MQTT, lưu lịch sử và vẽ biểu đồ theo thời gian; bổ sung cảnh báo bằng cuộc gọi hoặc SMS qua module SIM khi mất Internet." },
    { h: "4. Nhiều điểm đo và cảm biến chính xác hơn" },
    { p: "Đặt thêm nút cảm biến cạnh bình gas và dưới gầm bếp, truyền về bộ trung tâm qua ESP-NOW; dùng cảm biến có bù nhiệt độ, độ ẩm hoặc đo được ppm để giảm sai số." },
  ], { x: 5.1, y: 1.0, w: 4.4, h: 4.15, fontSize: 13 });
  s.addNotes("Ba hướng phát triển của mô hình tham khảo (nguồn dự phòng, khóa van, cảnh báo từ xa) đã được hiện thực trong đề tài này. Đây là các hướng tiếp theo.");

  // =================================================================== 32. KET LUAN
  s = noiDung("Kết luận", "Kết luận");
  vb(s, [
    { h: "Kết quả đạt được" },
    { b: "Kế thừa đầy đủ mô hình tham khảo: giám sát MQ-2 qua ADC 12-bit, phân 3 mức theo ngưỡng 1500 và 2500, cảnh báo bằng LED và còi, mở cửa sổ bằng servo, hút khí bằng quạt qua L298N, lọc trung bình trượt và định thời bằng millis()." },
    { b: "Bổ sung cảnh báo và điều khiển từ xa qua Telegram: báo đổi trạng thái, mất điện, pin yếu; nhận lệnh xem trạng thái, tắt còi, mở lại van; chỉ nhận lệnh từ chat ID của chủ nhà." },
    { b: "Bổ sung tự động khóa van gas bằng van điện từ 12V thường đóng, có cơ chế chốt: van chỉ mở lại khi đã an toàn và có xác nhận của người dùng; nút RESET đưa hệ thống về hoạt động bình thường." },
    { b: "Bổ sung nguồn dự phòng UPS 3 × 18650, giám sát điện lưới và dung lượng pin, tự khóa van khi pin yếu." },
    { b: "Tăng độ tin cậy bằng vùng trễ, xác nhận lỗi cảm biến, tự nâng mức khi cảnh báo kéo dài, tách Wi-Fi và Telegram sang lõi riêng." },
  ], { x: 0.5, y: 1.0, w: 5.5, h: 4.15, fontSize: 12.5 });
  the(s, 6.25, 1.0, 3.25, 4.1, { ten: "the-han-che" });
  vb(s, [
    { h: "Hạn chế" },
    { b: "Phân mức theo ADC, chưa quy đổi ra nồng độ ppm." },
    { b: "Báo từ xa phụ thuộc Wi-Fi và Internet của gia đình." },
    { b: "Quạt, relay trong mô hình chưa đạt chuẩn chống cháy nổ." },
    { b: "Proteus không mô phỏng được Wi-Fi và Telegram." },
    { b: "Thời gian chạy pin hiện là số tính toán, cần đo kiểm chứng." },
  ], { x: 6.45, y: 1.15, w: 2.9, h: 3.85, fontSize: 12.5 });
  s.addNotes("Tóm tắt kết quả theo đúng các mục tiêu đã đặt ra, sau đó nêu thẳng các hạn chế còn lại.");

  // =================================================================== 33. CAM ON
  s = pres.addSlide({ masterName: "PHAN", sectionTitle: "Kết luận" });
  s.addText("Cảm ơn quý thầy cô đã lắng nghe", { placeholder: "title" });
  s.addText("Rất mong nhận được góp ý của hội đồng", { placeholder: "body" });
  s.addNotes("Mời hội đồng đặt câu hỏi.");

  await pres.writeFile({ fileName: RA });
  await suaDoanVan(RA);
  if (APPLY_THEME) {
    const { applyTheme } = require(APPLY_THEME);
    await applyTheme(RA, THEME);
  }
  console.log("Da tao:", RA);
})();
