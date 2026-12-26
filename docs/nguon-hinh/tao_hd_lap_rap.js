// Tao file Word huong dan lap mo hinh nha bep bang Formex.
// Chay: NODE_PATH=$(npm root -g) node docs/nguon-hinh/tao_hd_lap_rap.js
// Can chay ve_lap_rap.js truoc de co hinh. Ra: docs/huong-dan-lap-mo-hinh.docx
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, LevelFormat, VerticalAlign, BorderStyle, Footer, PageNumber, PageBreak,
} = require("docx");

const HINH = path.join(__dirname, "..", "hinh");
const FONT = "Times New Roman";
const RONG_TRANG = 9638; // A4 doc, le 2 cm (DXA)
const RONG_HINH_PX = 640;

const chu = (t, o = {}) => new TextRun({ text: t, font: FONT, size: o.size || 26, bold: o.bold, italics: o.italics, color: o.color });
const doan = (t, o = {}) => new Paragraph({
  alignment: o.align || AlignmentType.JUSTIFIED, spacing: { before: o.before ?? 0, after: o.after ?? 120, line: 300 },
  children: Array.isArray(t) ? t : [chu(t, o)],
});
let dsSo = 0;
const tieuDe1 = (t) => (dsSo++, new Paragraph({ heading: "Heading1", children: [new TextRun({ text: t, font: FONT })] }));
const tieuDe2 = (t) => (dsSo++, new Paragraph({ heading: "Heading2", children: [new TextRun({ text: t, font: FONT })] }));
const gach = (t) => new Paragraph({ numbering: { reference: "gach", level: 0 }, spacing: { after: 80, line: 300 },
  children: Array.isArray(t) ? t : [chu(t)] });
const buoc = (t) => new Paragraph({ numbering: { reference: "so", level: 0, instance: dsSo }, spacing: { after: 80, line: 300 },
  children: Array.isArray(t) ? t : [chu(t)] });
const dam = (t) => chu(t, { bold: true });

function kichThuocPng(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}
let soHinh = 0;
function hinh(ten, chuThich, rong = RONG_HINH_PX) {
  const file = path.join(HINH, ten);
  const { w, h } = kichThuocPng(file);
  soHinh++;
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 60 }, keepNext: true,
      children: [new ImageRun({ type: "png", data: fs.readFileSync(file), transformation: { width: rong, height: Math.round((rong * h) / w) },
        altText: { title: chuThich, description: chuThich, name: ten } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 },
      children: [chu(`Hình ${soHinh}. ${chuThich}`, { size: 24, italics: true })] }),
  ];
}

const VIEN = { style: BorderStyle.SINGLE, size: 4, color: "808080" };
const VIENS = { top: VIEN, bottom: VIEN, left: VIEN, right: VIEN };
function bang(tieuDeCot, rongCot, dong) {
  const o = (t, w, opt = {}) => new TableCell({
    width: { size: w, type: WidthType.DXA }, borders: VIENS, verticalAlign: VerticalAlign.CENTER,
    shading: opt.nen ? { type: ShadingType.CLEAR, color: "auto", fill: opt.nen } : undefined,
    margins: { top: 50, bottom: 50, left: 90, right: 90 },
    children: [new Paragraph({ alignment: opt.giua ? AlignmentType.CENTER : AlignmentType.LEFT,
      children: [chu(t, { size: 23, bold: opt.dam, color: opt.mau })] })],
  });
  const tong = rongCot.reduce((a, b) => a + b, 0);
  return new Table({
    width: { size: tong, type: WidthType.DXA }, columnWidths: rongCot,
    rows: [
      new TableRow({ tableHeader: true, children: tieuDeCot.map((t, i) => o(t, rongCot[i], { dam: true, giua: true, nen: "1F3864", mau: "FFFFFF" })) }),
      ...dong.map((d) => new TableRow({ cantSplit: true, children: d.map((t, i) => o(t, rongCot[i], { giua: i === 0 || (tieuDeCot[i] || "").startsWith("SL") })) })),
    ],
  });
}

const noiDung = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 },
    children: [chu("HƯỚNG DẪN LẮP RÁP MÔ HÌNH NHÀ BẾP", { size: 34, bold: true, color: "1F3864" })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 60 },
    children: [chu("Đề tài: Hệ thống cảnh báo rò rỉ khí gas và tự động khóa van khu vực nhà bếp", { size: 24, italics: true })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 },
    children: [chu("Nhóm 27", { size: 24, italics: true })] }),

  tieuDe1("1. Mô hình gồm những gì"),
  doan("Mô hình là một gian bếp thu nhỏ làm bằng tấm Formex 5 mm, kích thước phòng 30 × 25 × 25 cm. Bên phải phòng là hộp điều khiển rộng 15 cm, cao 10 cm, chứa ESP32, relay, L298N, LM2596 và van điện từ. Mặt trước phòng dùng mica trong để người xem thấy bên trong, trần đặt rời để mở ra khi cần sửa."),
  doan("Khi chạy thử, cầm lon gas mini xịt vào đầu vào ở mặt trước hộp. Gas đi qua van, theo ống silicon tới bếp giả và tỏa ra cạnh cảm biến MQ-2. Hệ thống phát hiện gas thì khóa van, bật quạt hút, mở cửa sổ, bật LED đỏ và còi. Lúc này xịt tiếp cũng không có gas ra bếp vì van đã đóng."),
  ...hinh("lap-rap-tong-the.png", "Tổng thể mô hình và vị trí các bộ phận"),

  tieuDe1("2. Vật tư và dụng cụ"),
  tieuDe2("2.1. Vật tư làm mô hình"),
  doan("Phần linh kiện điện tử đã có trong file danh-sach-linh-kien-can-mua.docx. Bảng dưới chỉ liệt kê vật tư làm vỏ mô hình và đường ống gas. Giá chỉ để tham khảo, mỗi tiệm một khác.", { size: 24, italics: true }),
  bang(["STT", "Vật tư", "Quy cách", "SL", "Ghi chú"], [750, 2050, 2850, 750, 3238], [
    ["1", "Tấm Formex", "Dày 5 mm, khổ 40 × 60 cm, màu trắng", "3 tấm", "Mua combo 2 tấm × 2 để dư 1 tấm phòng cắt hỏng"],
    ["2", "Mica trong", "Dày 2 mm, 30 × 25 cm", "1", "Mặt trước phòng bếp"],
    ["3", "Đuôi chuột đồng", "Ren ngoài 1/2\" (21 mm), cắm ống phi 8–10 mm", "2", "Vặn vào 2 đầu van"],
    ["4", "Ống silicon", "Phi trong 8 mm, chịu nhiệt", "0,6 m", "Đường gas từ đầu vào tới bếp"],
    ["5", "Kẹp ống (cổ dê nhỏ)", "Cỡ 8–12 mm", "4", "Hoặc dùng dây rút thay"],
    ["6", "Băng tan", "Cuộn nhỏ", "1", "Quấn ren đuôi chuột"],
    ["7", "Ốc vít M3", "Dài 10–15 mm, kèm đai ốc", "1 bộ", "Bắt quạt, MQ-2, nắp hộp"],
    ["8", "Keo nến + súng bắn keo", "Thanh keo nhỏ 7 mm", "1 bộ", "Dán các vách, cố định linh kiện"],
    ["9", "Băng dính 2 mặt, dây rút", "Loại dày", "1", "Cố định board, bó dây"],
    ["10", "Lon gas mini", "Lon nạp bật lửa (butan)", "1", "Chỉ dùng để chạy thử"],
    ["11", "Dây nối dài servo", "Loại 100 cm, 1 đầu đực 1 đầu cái, có sẵn giắc", "1", "Servo ở vách trái, đường dây tới hộp khoảng 75 cm"],
  ]),
  tieuDe2("2.2. Dụng cụ"),
  gach("Dao rọc giấy loại lớn và vài lưỡi dự phòng, thước sắt 50 cm, ê ke vuông, bút chì."),
  gach("Khoan tay (hoặc máy khoan pin) với mũi 3,5 mm, 5 mm, 10 mm, 12 mm, 16 mm. Lỗ quạt Ø 56 mm thì khoét bằng dao hoặc mũi khoét lỗ."),
  gach("Mỏ hàn, thiếc, đồng hồ vạn năng, kìm tuốt dây, tua vít nhỏ."),

  tieuDe1("3. Bước 1: Cắt tấm Formex"),
  doan("Kẻ các miếng lên tấm theo Hình 2 bằng bút chì và ê ke. Cắt bằng dao rọc giấy: đặt thước sắt dọc đường kẻ, rạch nhẹ 3–4 lượt cho tới khi được khoảng nửa bề dày, rồi bẻ gập dọc đường rạch và cắt nốt lớp còn lại. Không cố cắt đứt trong một lần, mép sẽ bị xơ và lệch."),
  ...hinh("lap-rap-cat-tam.png", "Sơ đồ cắt tấm Formex"),
  bang(["Miếng", "Tên", "Kích thước (cm)", "SL", "Ghi chú"], [900, 2300, 1900, 700, 3838], [
    ["A", "Đế", "45 × 25", "1", "Đặt dưới cùng, chứa cả phòng bếp và hộp điều khiển"],
    ["B", "Vách sau", "30 × 25", "1", "Khoét lỗ quạt, gắn MQ-2"],
    ["C", "Vách trái", "24,5 × 25", "1", "Khoét cửa sổ, gắn servo"],
    ["D", "Vách phải (vách ngăn)", "24,5 × 25", "1", "Khoan lỗ luồn ống và dây"],
    ["E", "Trần", "30 × 25", "1", "Đặt rời, không dán"],
    ["F", "Nắp hộp điều khiển", "14,5 × 25", "1", "Gắn LED, còi, nút RESET"],
    ["G, H", "Mặt trước, mặt sau hộp", "14,5 × 10", "2", "G khoan lỗ đầu vào gas; H khoan lỗ jack DC và công tắc"],
    ["I", "Vách ngoài hộp", "25 × 10", "1", "Dán đứng L298N, LM2596 ở mặt trong"],
    ["J", "Cánh cửa sổ", "10,5 × 8,5", "1", "Lớn hơn lỗ 0,5 cm để che kín"],
    ["K1–K5", "Bếp giả", "8 × 6; 8 × 3 (×2); 5 × 3 (×2)", "5", "Dán thành hộp nhỏ cao 3 cm"],
  ]),
  doan(""),

  tieuDe1("4. Bước 2: Khoét lỗ trên các vách"),
  doan("Khoét và khoan hết lỗ khi các tấm còn nằm phẳng trên bàn, dựng khung xong mới khoan sẽ rất khó và dễ nứt tấm."),
  tieuDe2("4.1. Vách trái: cửa sổ"),
  doan("Lỗ cửa sổ 10 × 8 cm, cách mép trước 8 cm, cách sàn 12 cm. Đánh dấu luôn vị trí servo ở góc trên phía sau cửa sổ: trục servo phải nằm đúng trên mép sau của lỗ."),
  ...hinh("lap-rap-vach-trai.png", "Vách trái: kích thước cửa sổ và vị trí servo"),
  tieuDe2("4.2. Vách sau: lỗ quạt và chỗ gắn MQ-2"),
  doan("Lỗ quạt tròn Ø 56 mm, tâm cách vách trái 7 cm, cách sàn 8 cm, kèm 4 lỗ vít Ø 3,5 mm theo hình vuông cạnh 50 mm (áp quạt lên tấm rồi chấm bút qua lỗ vít cho khớp). Phòng chỉ cao 25 cm nên dùng quạt 60 mm, không dùng quạt 80 mm. MQ-2 gắn sát sàn, mép trái cách vách trái 18 cm, cách sàn khoảng 3 cm."),
  ...hinh("lap-rap-vach-sau.png", "Vách sau: lỗ quạt hút và vị trí cảm biến MQ-2"),
  tieuDe2("4.3. Vách phải, hộp điều khiển và nắp hộp"),
  gach("Vách phải (D): khoan 2 lỗ, tâm cách sàn 1,5 cm. Lỗ Ø 11 mm cách mép trước 3,5 cm để luồn ống gas; lỗ Ø 10 mm cách mép trước 20 cm để luồn dây quạt, MQ-2 và servo."),
  gach("Mặt trước hộp (G): khoan lỗ Ø 11 mm cách mép trái 10,5 cm, cách đáy 3,5 cm cho đầu vào gas."),
  gach("Mặt sau hộp (H): khoan lỗ vừa jack DC cái (thường Ø 8 mm) và lỗ cho công tắc."),
  gach("Nắp hộp (F): khoan theo Hình 5: 2 lỗ Ø 5 mm cho LED, 1 lỗ Ø 12 mm cho còi, 1 lỗ Ø 16 mm cho nút RESET DS-212. Viết hoặc dán nhãn BÌNH THƯỜNG, RÒ GAS, RESET cạnh lỗ."),
  ...hinh("lap-rap-nap-hop.png", "Nắp hộp điều khiển: vị trí LED, còi, nút RESET", 460),

  tieuDe1("5. Bước 3: Dựng khung"),
  buoc("Dán vách sau (B) lên đế (A), mép trái vách sau trùng mép trái đế. Dùng ê ke giữ vuông góc trong lúc keo nến nguội (khoảng 1 phút)."),
  buoc("Dán vách trái (C) áp vào đầu trái vách sau, rồi dán vách phải (D) sao cho mặt ngoài vách phải cách mép trái đế đúng 30 cm. Hai lỗ trên vách phải nằm sát sàn, phía dưới."),
  buoc("Dựng hộp điều khiển bên phải vách ngăn: dán mặt trước (G), mặt sau (H), vách ngoài (I). Nắp (F) để rời, lắp ở bước cuối."),
  buoc("Đặt thử trần (E) lên trên. Trần chỉ đặt, không dán, để mở ra lắp và sửa bên trong."),
  buoc("Mica trước: dán 2 miếng băng dính trong ở cạnh trên làm bản lề, hoặc gắn 2 bản lề nhỏ, để mở ra được. Phần lớn thời gian để mica đóng cho gas không thoát ra quá nhanh."),
  doan([dam("Mẹo: "), chu("bắn keo nến ở mặt trong các góc, dọc theo cạnh tiếp xúc. Keo ở mặt ngoài nhìn sẽ xấu. Formex mỏng, ấn tay vừa phải để tấm không bị lõm.")]),

  tieuDe1("6. Bước 4: Lắp quạt, cảm biến và cửa sổ"),
  tieuDe2("6.1. Quạt hút"),
  doan("Đặt quạt ở mặt trong vách sau, mặt có dán nhãn (mặt có thanh chống) quay ra ngoài để gió thổi từ trong phòng ra. Bắt 4 vít M3 xuyên tấm, siết vừa tay. Cấp thử 12 V vào 2 dây quạt, đưa tay ra sau vách thấy gió thổi ra là đúng chiều."),
  tieuDe2("6.2. Cảm biến MQ-2"),
  doan("Gắn MQ-2 vào vị trí đã đánh dấu, mặt lưới cảm biến quay vào phòng. Dùng băng dính 2 mặt loại dày hoặc 2 vít M3 qua lỗ trên module. Hàn hoặc cắm 3 dây VCC, GND, AO, cho dây chạy dọc chân vách sau sang lỗ dây ở vách phải. Gas butan nặng hơn không khí nên cảm biến đặt thấp, gần đầu ra của bếp (khoảng 7 cm)."),
  tieuDe2("6.3. Cửa sổ và servo"),
  buoc("Nạp code vào ESP32, cắm servo vào để servo tự quay về 0° (vị trí đóng), rồi rút điện."),
  buoc("Dán servo ở góc trên phía sau cửa sổ, mặt trong vách trái, trục quay chúc xuống và nằm thẳng trên mép sau của lỗ cửa sổ."),
  buoc("Gắn tay servo vào trục, hướng tay servo song song với vách. Dán cánh cửa (J) vào tay servo sao cho cánh che kín lỗ."),
  buoc("Dán khối chốt nhỏ ở góc dưới phía sau cửa sổ, ghim 1 đinh ghim xuyên qua khối và mép dưới cánh cửa làm trục phụ, để cánh không bị xệ."),
  buoc("Cấp điện chạy thử: lúc báo động servo quay 90°, cánh mở vào trong phòng; RESET về bình thường thì cánh đóng lại. Cánh bị kẹt thì cắt bớt mép cánh 1–2 mm."),

  tieuDe1("7. Bước 5: Bếp giả và đường ống gas"),
  doan("Dán 5 miếng K1–K5 thành hộp nhỏ 8 × 6 × 3 cm. Khoan lỗ Ø 10 mm giữa mặt bếp (K1) và một lỗ ở thành trước để luồn ống. Dán một nắp chai nhựa đã khoan lỗ lên mặt bếp làm mâm lửa. Đặt bếp sát vách sau, tâm bếp cách vách trái 11 cm (ngay trước quạt, cách MQ-2 khoảng 7 cm)."),
  ...hinh("lap-rap-duong-ong.png", "Đường ống gas và cách nối điện cho van"),
  buoc("Quấn 5–6 vòng băng tan vào ren của 2 đuôi chuột (quấn theo chiều kim đồng hồ khi nhìn vào đầu ren), vặn vào 2 cửa van, siết chặt bằng cờ lê."),
  buoc("Xem mũi tên trên thân van. Đầu đuôi của mũi tên là phía đầu vào, đầu nhọn là phía bếp. Lắp ngược thì van không chặn được gas."),
  buoc("Van nằm ngang sát mặt trước hộp, đầu vào quay sang phải, đầu ra quay về vách ngăn. Cắt ống silicon: một đoạn khoảng 6 cm từ đầu vào (lỗ ở mặt trước hộp) vòng tới van; một đoạn khoảng 35 cm từ van, qua lỗ Ø 11 ở vách ngăn, chạy dọc mép trước sàn rồi rẽ vào bếp. Mỗi chỗ cắm ống vào đuôi chuột siết 1 kẹp ống."),
  buoc("Đầu ống trong bếp luồn lên lỗ giữa mặt bếp, nhô lên khoảng 2–3 mm. Dán keo nến quanh ống để ống không tụt."),
  buoc("Cố định van xuống đế hộp điều khiển bằng keo nến hoặc dây rút, để lúc cắm lon gas vào đầu vào không làm van xoay."),
  buoc("Kiểm tra kín: chưa cấp điện, thổi vào đầu vào thì không thông (van thường đóng). Cấp 12 V thẳng vào van, nghe tiếng \"tách\", thổi lại thì thông tới bếp."),

  tieuDe1("8. Bước 6: Lắp hộp điều khiển"),
  doan("Bố trí linh kiện trong hộp như Hình 7. Hộp khá chật nên xếp đúng thứ tự: van nằm ngang sát mặt trước; 2 breadboard có ESP32 nằm dọc phía sau van; relay đặt cạnh breadboard; L298N và LM2596 dán đứng lên mặt trong vách ngoài (I); jack DC và công tắc ở mặt sau. Dán board bằng băng dính 2 mặt hoặc bắt vít qua lỗ trên board, chừa khoảng trống để luồn dây."),
  ...hinh("lap-rap-mat-bang.png", "Mặt bằng mô hình (đã bỏ trần và nắp hộp)"),
  gach([dam("Chỉnh LM2596 trước: "), chu("cấp 12 V vào LM2596, vặn biến trở cho đầu ra đúng 5,0 V (đo bằng đồng hồ), rồi mới nối vào ESP32, servo, relay, MQ-2.")]),
  gach("L298N: rút jumper ENA để nối GPIO14, giữ jumper 5V-EN vì cấp 12 V."),
  gach("Relay: nếu có jumper H/L thì gạt về H (kích mức cao), khớp với code và mức 3,3 V của ESP32."),
  gach("Đường 12 V (adapter, quạt, van, L298N) dùng dây đỏ đen 0,5 mm², không dùng dây cắm board test."),

  tieuDe1("9. Bước 7: Đi dây"),
  doan("Nối theo sơ đồ ở Hình 8. Mọi GND phải nối chung: GND adapter 12 V, GND của LM2596, ESP32, L298N, relay, MQ-2, servo."),
  ...hinh("so-do-noi-day.png", "Sơ đồ nối dây ESP32 với các khối"),
  bang(["Thiết bị", "Đường dây", "Nối vào"], [2200, 3900, 3538], [
    ["MQ-2", "3 dây dọc chân vách sau, qua lỗ dây ở vách ngăn", "AO qua cầu chia 10k/20k → GPIO34; VCC → 5V; GND"],
    ["Quạt", "2 dây 0,5 mm² dọc chân vách sau, qua lỗ dây", "OUT1, OUT2 của L298N"],
    ["Servo", "Dây nối dài servo 100 cm, đi xuống chân vách trái, dọc chân vách sau tới lỗ dây", "Cam → GPIO13; Đỏ → 5V; Nâu → GND"],
    ["Van", "2 dây trong hộp", "Một dây → NO của relay; dây kia → GND 12 V; diode 1N4007 song song cuộn van"],
    ["LED, còi, nút", "Dây dài 20 cm từ nắp xuống board", "GPIO18, GPIO21, GPIO23 (qua S8050), GPIO32"],
    ["Nguồn", "Jack DC → công tắc", "+12 V tới L298N, LM2596 IN, COM của relay"],
  ]),
  doan(""),
  doan("Bó dây bằng dây rút, dán dọc chân tường. Dây trong phòng bếp không được nằm ngang qua giữa sàn, vừa xấu vừa vướng bếp."),

  tieuDe1("10. Bước 8: Kiểm tra và chạy thử"),
  tieuDe2("10.1. Trước khi cấp điện"),
  gach("Đo thông mạch giữa +12 V và GND: không được chập."),
  gach("Đo đầu ra LM2596 đúng 5,0 V."),
  gach("Xem lại chiều diode 1N4007 ở van: vạch trắng về phía chân NO (+12 V)."),
  gach("Kiểm tra mũi tên trên van chỉ về phía bếp."),
  tieuDe2("10.2. Chạy thử"),
  buoc("Bật công tắc. 30 giây đầu LED xanh nhấp nháy (MQ-2 đang làm nóng). Sau đó LED xanh sáng, van mở, cửa đóng, quạt tắt."),
  buoc("Mở mica trước, cầm lon gas, ấn đầu lon vào ống ở đầu vào, xịt 1–2 giây rồi thả. Gas ra ở bếp, tới cảm biến."),
  buoc("Vài giây sau hệ thống báo động: LED đỏ, còi kêu, quạt hút chạy, cửa sổ mở, van đóng (nghe tiếng \"tách\"), điện thoại nhận tin Telegram."),
  buoc("Xịt thêm lần nữa: gas không qua được van, ở bếp không có gas ra. Đây là phần trình diễn chính của đề tài."),
  buoc("Bấm RESET khi gas còn: chỉ tắt còi. Chờ quạt hút hết gas (ADC dưới 1880 trong 10 giây): quạt tự tắt, cửa tự đóng, van vẫn khóa. Bấm RESET lần nữa: LED xanh, van mở lại."),
  tieuDe2("10.3. An toàn khi chạy thử"),
  gach("Không có lửa, không hút thuốc, không bật lửa gần mô hình trong lúc thử."),
  gach("Thử ở chỗ thoáng, mỗi lần chỉ xịt 1–2 giây. Lượng gas này đủ để MQ-2 báo nhưng không đủ tạo hỗn hợp cháy."),
  gach("Khi van đã đóng thì không ấn giữ lon gas lâu, áp trong đoạn ống trước van sẽ tăng và ống có thể tuột."),
  gach("Thử xong cất lon gas xa mô hình và xa nguồn nhiệt (adapter, LM2596, L298N đều nóng khi chạy lâu)."),
];

const doc = new Document({
  styles: {
    default: { document: { run: { font: FONT, size: 26 } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 30, bold: true, color: "1F3864" },
        paragraph: { spacing: { before: 280, after: 140 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font: FONT, size: 27, bold: true, color: "2E5597" },
        paragraph: { spacing: { before: 180, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: [
    { reference: "gach", levels: [{ level: 0, format: LevelFormat.BULLET, text: "–", alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] },
    { reference: "so", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 400, hanging: 300 } } } }] },
  ] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
      children: [chu("Trang ", { size: 20 }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 20 })] })] }) },
    children: noiDung,
  }],
});

const RA = path.join(__dirname, "..", "huong-dan-lap-mo-hinh.docx");
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(RA, b); console.log("Da tao:", RA); });
