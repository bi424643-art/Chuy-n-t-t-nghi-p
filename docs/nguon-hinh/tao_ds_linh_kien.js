// Tao file Word danh sach linh kien can mua: node tao_ds_linh_kien.js
// Ket qua: ../danh-sach-linh-kien-can-mua.docx
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, PageOrientation, LevelFormat, VerticalAlign, BorderStyle, Footer, PageNumber,
} = require("docx");

const NHOM = [
  ["A. KHỐI ĐIỀU KHIỂN VÀ CẢM BIẾN", [
    ["ESP32 DevKit V1", "Bản 30 chân, chip ESP32-WROOM-32, cổng micro-USB hoặc Type-C, chip nạp CP2102 hoặc CH340", "1", "100.000 – 130.000",
      ["Chọn đúng bản 30 chân để khớp sơ đồ chân trong đề tài (bản 38 chân xếp chân khác).",
       "Mua kèm cáp USB có truyền dữ liệu; cáp chỉ để sạc thì máy tính không nhận board.",
       "Hỏi shop chip nạp là CP2102 hay CH340 để cài đúng driver."]],
    ["Module cảm biến khí gas MQ-2", "Module 4 chân VCC, GND, DO, AO; nguồn 5 V; có IC so sánh LM393 và biến trở chỉnh", "1", "25.000 – 35.000",
      ["Bắt buộc phải có chân AO (ngõ ra analog). Loại 3 chân chỉ có DO thì không đo được nồng độ.",
       "Không mua nhầm MQ-5, MQ-6 (hình giống nhau, xem chữ in trên cảm biến)."]],
  ]],
  ["B. KHỐI CHẤP HÀNH", [
    ["Van điện từ 12 V thường đóng", "12 V DC, thường đóng (N/C, normally closed), tác động trực tiếp, ren 1/2\" hoặc 1/4\"", "1", "50.000 – 250.000",
      ["Trên thân van phải ghi N/C (hoặc NC) và DC 12V. Không mua loại thường mở (N/O) hay loại 220 V AC.",
       "Làm mô hình không cho gas thật chạy qua thì dùng van nước nhựa 12 V NC (khoảng 50.000 – 90.000 đ) là đủ.",
       "Lắp vào bình gas thật thì phải dùng van chuyên dùng cho gas, gioăng NBR, tác động trực tiếp (làm việc từ 0 bar)."]],
    ["Module relay 1 kênh 5 V", "Có opto cách ly; chân IN, VCC, GND; tiếp điểm COM, NO, NC chịu 10 A", "1", "15.000 – 25.000",
      ["Chọn loại cuộn hút 5 V (in chữ SRD-05VDC trên relay), không lấy loại 12 V.",
       "Code mặc định cho relay kích mức thấp (low level trigger). Module có jumper H/L thì gạt về L."]],
    ["Servo MG90S", "5 V, bánh răng kim loại, góc quay 180°, kèm tay đòn", "1", "40.000 – 55.000",
      ["Lấy MG90S (bánh răng kim loại), không lấy SG90 (bánh răng nhựa, yếu, dễ trượt răng khi đẩy cửa)."]],
    ["Module L298N", "Mạch cầu H kép, có tản nhiệt, ổn áp 5 V và jumper ENA", "1", "35.000 – 50.000",
      ["Lấy loại module có tản nhiệt nhôm và jumper ENA. Khi lắp, rút jumper ENA ra để nối GPIO14 (chỉnh tốc độ PWM)."]],
    ["Quạt hút DC 12 V", "Cỡ 8 cm (8025), 2 dây, dòng khoảng 0,1 – 0,3 A", "1", "25.000 – 40.000",
      ["Chọn quạt 12 V, không lấy quạt 5 V. Loại 2 dây (đỏ, đen) là đủ."]],
    ["Còi chủ động 5 V", "Active buzzer 5 V, đường kính 12 mm", "1", "3.000 – 5.000",
      ["Phải là còi chủ động (active): cấp 5 V là kêu, thường có tem dán, mặt dưới bịt kín. Còi thụ động (passive) cấp điện không kêu."]],
    ["LED 5 mm", "1 đỏ, 1 xanh lá", "2", "1.000 – 2.000",
      ["Nên mua dư vài con để thay khi lắp sai chiều (chân dài là cực dương)."]],
  ]],
  ["C. KHỐI NGUỒN", [
    ["Adapter 12 V – 2 A", "Đầu jack DC 5.5 × 2.1 mm, kèm jack DC cái", "1", "40.000 – 60.000",
      ["Dòng từ 2 A trở lên vì quạt, van và mạch 5 V cùng lấy từ adapter này.",
       "Mua kèm jack DC cái (loại có dây hoặc gắn mạch) cho khớp đầu cắm."]],
    ["Mạch hạ áp LM2596", "DC-DC hạ áp, vào 12 V, ra chỉnh được bằng biến trở; nên chọn loại có màn hình đo áp", "1", "15.000 – 25.000",
      ["Chỉnh đầu ra về 5,0 V bằng đồng hồ đo TRƯỚC khi nối vào ESP32. Mới mua thường để sẵn mức áp khác, cắm luôn có thể cháy board."]],
    ["Công tắc nguồn", "Công tắc gạt hoặc bập bênh 2 chân, chịu 3 A", "1", "3.000 – 5.000", []],
  ]],
  ["D. LINH KIỆN LẺ", [
    ["Transistor S8050", "NPN, vỏ TO-92", "1", "500", ["Dùng đóng cắt còi. Có thể thay bằng 2N2222. Nên mua dư 1 con."]],
    ["Diode 1N4148", "Diode tín hiệu, vỏ thủy tinh", "1", "500", ["Mắc song song còi để chặn xung ngược."]],
    ["Diode 1N4007", "Diode chỉnh lưu 1 A, vỏ đen", "2", "1.000", ["1 con chống cắm ngược cực nguồn 12 V, 1 con mắc song song cuộn van để dập xung ngược."]],
    ["Điện trở 1/4 W", "10 kΩ × 2; 20 kΩ × 1; 1 kΩ × 1; 220 Ω × 2", "6", "3.000 – 5.000",
      ["10 kΩ và 20 kΩ làm cầu chia áp cho MQ-2, 10 kΩ còn lại kéo lên cho nút RESET; 1 kΩ cho chân B của S8050; 220 Ω cho 2 LED.",
       "Nên chọn loại sai số 1 % (thân xanh dương). Không mua được 20 kΩ thì ghép 2 con 10 kΩ nối tiếp."]],
    ["Tụ điện", "Tụ gốm 100 nF (ghi 104) × 1; tụ hóa 470 µF 25 V × 1; tụ hóa 100 µF 16 V × 1", "3", "3.000 – 5.000",
      ["Tụ 470 µF đặt ở phía 12 V nên chọn loại chịu từ 25 V trở lên. Tụ hóa có cực, chân dài là cực dương."]],
    ["Nút nhấn RESET", "Nút nhấn nhả 2 chân (6 × 6 mm hoặc nút tròn gắn vỏ hộp)", "1", "2.000 – 5.000",
      ["Chọn nút nhấn nhả (thả tay ra tự bật lên), không chọn nút giữ trạng thái."]],
  ]],
  ["E. VẬT TƯ LẮP RÁP", [
    ["Board test hoặc PCB đục lỗ", "Breadboard 830 lỗ hoặc PCB đục lỗ 7 × 9 cm", "1", "15.000 – 25.000", []],
    ["Dây cắm", "Đực – đực và đực – cái, mỗi loại 1 bó 20 sợi", "2 bó", "15.000 – 25.000", []],
    ["Dây điện 2 lõi", "Tiết diện 0,5 mm², dài khoảng 1 m", "1", "5.000 – 10.000", ["Dùng cho đường 12 V tới quạt và van, không dùng dây cắm board test cho đường này."]],
    ["Vật liệu mô hình nhà bếp", "Tấm mica hoặc formex, keo nến, ốc vít, bản lề cửa sổ", "1 bộ", "30.000 – 60.000", []],
  ]],
];

const FONT = "Times New Roman";
const W = [600, 2400, 3600, 800, 1700, 5578];  // tong 14678 = A4 ngang tru le 0,75"
const TONG_W = W.reduce((a, b) => a + b, 0);
const VIEN = { style: BorderStyle.SINGLE, size: 4, color: "808080" };
const VIENS = { top: VIEN, bottom: VIEN, left: VIEN, right: VIEN };

const chu = (t, o = {}) => new TextRun({ text: t, font: FONT, size: o.size || 22, bold: o.bold, italics: o.italics, color: o.color });
const doan = (t, o = {}) => new Paragraph({ alignment: o.align, spacing: { before: 0, after: o.after ?? 0 }, children: [chu(t, o)] });

function o(noiDung, w, opt = {}) {
  const ds = Array.isArray(noiDung) ? noiDung : [noiDung];
  const children = ds.length && opt.gach
    ? ds.map((t) => new Paragraph({ numbering: { reference: "gach", level: 0 }, spacing: { after: 40 }, children: [chu(t)] }))
    : ds.map((t) => doan(t, { align: opt.align, bold: opt.bold, color: opt.color }));
  return new TableCell({
    width: { size: w, type: WidthType.DXA }, borders: VIENS, columnSpan: opt.span,
    verticalAlign: opt.va || VerticalAlign.CENTER,
    shading: opt.nen ? { type: ShadingType.CLEAR, color: "auto", fill: opt.nen } : undefined,
    margins: { top: 60, bottom: 60, left: 90, right: 90 },
    children: children.length ? children : [doan("")],
  });
}

const hang = [new TableRow({
  tableHeader: true,
  children: ["STT", "Linh kiện", "Thông số cần chọn", "SL", "Giá ước tính (đ)", "Lưu ý để chọn đúng"]
    .map((t, i) => o(t, W[i], { bold: true, align: AlignmentType.CENTER, nen: "1F3864", color: "FFFFFF" })),
})];
let stt = 0;
for (const [tenNhom, ds] of NHOM) {
  hang.push(new TableRow({ children: [o(tenNhom, TONG_W, { span: 6, bold: true, nen: "D9E2F3" })] }));
  for (const [ten, ts, sl, gia, luuY] of ds) {
    stt++;
    hang.push(new TableRow({ cantSplit: true, children: [
      o(String(stt), W[0], { align: AlignmentType.CENTER }),
      o(ten, W[1], { bold: true }),
      o(ts, W[2]),
      o(sl, W[3], { align: AlignmentType.CENTER }),
      o(gia, W[4], { align: AlignmentType.CENTER }),
      o(luuY.length ? luuY : "", W[5], { gach: luuY.length > 0 }),
    ] }));
  }
}

const gach = (t) => new Paragraph({ numbering: { reference: "gach", level: 0 }, spacing: { after: 60 }, children: [chu(t, { size: 24 })] });
const tieuDe = (t) => new Paragraph({ heading: "Heading1", children: [new TextRun({ text: t, font: FONT })] });

const doc = new Document({
  styles: {
    default: { document: { run: { font: FONT, size: 24 } } },
    paragraphStyles: [{ id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { font: FONT, size: 28, bold: true, color: "1F3864" },
      paragraph: { spacing: { before: 240, after: 120 }, keepNext: true, outlineLevel: 0 } }],
  },
  numbering: { config: [{ reference: "gach", levels: [{ level: 0, format: LevelFormat.BULLET, text: "–",
    alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 260, hanging: 200 } } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE },
      margin: { top: 1080, bottom: 1080, left: 1080, right: 1080 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
      children: [chu("Trang ", { size: 20 }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 })] })] }) },
    children: [
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
        children: [chu("DANH SÁCH LINH KIỆN CẦN MUA", { size: 32, bold: true, color: "1F3864" })] }),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 },
        children: [chu("Đề tài: Hệ thống cảnh báo rò rỉ khí gas và tự động khóa van khu vực nhà bếp", { size: 24, italics: true })] }),
      doan("Giá là mức tham khảo ở các shop linh kiện điện tử, có thể chênh tùy nơi bán. Khi đưa vào báo cáo, ghi lại theo hóa đơn thực tế.", { size: 22, italics: true, after: 160 }),
      new Table({ width: { size: TONG_W, type: WidthType.DXA }, columnWidths: W, rows: hang }),
      new Paragraph({ spacing: { before: 200, after: 0 }, children: [
        chu("Tổng chi phí ước tính: ", { size: 24, bold: true }),
        chu("khoảng 430.000 – 820.000 đ. Mức thấp là khi dùng van nước nhựa cho mô hình, mức cao là khi dùng van chuyên dùng cho gas.", { size: 24 })] }),

      tieuDe("Những điểm hay mua nhầm"),
      gach("Van: phải là thường đóng (N/C) và 12 V DC. Mua nhầm van thường mở thì khi mất điện van lại mở, mất tác dụng an toàn."),
      gach("MQ-2: phải có chân AO. Loại chỉ có DO chỉ báo có hoặc không, không đặt được ngưỡng 2000."),
      gach("Còi: phải là còi chủ động. Còi thụ động cần phát xung mới kêu, code của đề tài không phát xung."),
      gach("Relay: cuộn hút 5 V, kích mức thấp. Mua loại kích mức cao thì sửa RELAY_KICH_MUC_THAP = false trong CauHinh.h."),
      gach("Servo: MG90S chứ không phải SG90."),

      tieuDe("Kiểm tra sau khi mua về"),
      gach("Chỉnh LM2596 ra đúng 5,0 V bằng đồng hồ rồi mới nối ESP32, servo, relay."),
      gach("Cấp 12 V thẳng vào van: van kêu \"tách\" là cuộn dây tốt. Thổi thử qua van lúc chưa cấp điện, không thông là đúng loại thường đóng."),
      gach("Cấp 5 V cho MQ-2, đo chân AO: để sợi đốt nóng vài phút, bấm xả nhẹ gas từ bật lửa gần cảm biến (không đánh lửa) thì điện áp AO phải tăng."),
      gach("Cắm ESP32 vào máy tính, mở Arduino IDE hoặc PlatformIO thấy cổng COM là board và cáp đều dùng được."),
    ],
  }],
});

const RA = path.join(__dirname, "..", "danh-sach-linh-kien-can-mua.docx");
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(RA, b); console.log("Da tao:", RA); });
