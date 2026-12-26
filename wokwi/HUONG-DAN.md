# Mô phỏng mạch trên Wokwi

Thư mục này chứa bản mô phỏng của hệ thống trên [wokwi.com](https://wokwi.com) (trình mô phỏng ESP32 chạy trên trình duyệt). Code giống firmware thật trong `firmware/BaoGasESP32/`, chỉ khác vài chỗ ghi ở cuối trang.

| File | Nội dung |
|------|----------|
| `sketch.ino` | Toàn bộ firmware gộp thành 1 file (tạo bằng `tao_sketch.py`, không sửa tay) |
| `diagram.json` | Sơ đồ nối dây trên Wokwi (tạo bằng `tao_diagram.py`) |
| `libraries.txt` | Thư viện Wokwi tự cài: UniversalTelegramBot, ArduinoJson 6.21.5 |

Ảnh chụp sơ đồ: `docs/hinh/wokwi-binh-thuong.png` và `docs/hinh/wokwi-ro-gas.png` (vẽ bằng `docs/nguon-hinh/ve_wokwi.js`).

## Cách chạy

1. Vào wokwi.com, đăng nhập, chọn **New Project → ESP32**.
2. Mở tab `sketch.ino`, xóa hết, dán nội dung file `wokwi/sketch.ino`.
3. Mở tab `diagram.json`, xóa hết, dán nội dung file `wokwi/diagram.json`.
4. Bấm dấu **+** cạnh tên tab (hoặc mũi tên ▾) → **New file** → đặt tên `libraries.txt` → dán nội dung `wokwi/libraries.txt`.
5. Bấm nút ▶ (Start Simulation). Lần đầu Wokwi biên dịch mất khoảng 30–60 giây.
6. Bấm **Save** để lưu dự án, có link gửi cho thầy hoặc mở lại khi báo cáo.

## Linh kiện trên Wokwi tương ứng mạch thật

| Trên Wokwi | Mạch thật | Chân ESP32 |
|-----------|-----------|-----------|
| Gas sensor (MQ-2) | Cảm biến MQ-2 | GPIO34 |
| Nút xanh dương | Nút RESET | GPIO32 |
| LED xanh lá / LED đỏ | LED báo trạng thái | GPIO18 / GPIO21 |
| Buzzer | Còi 5V qua S8050 | GPIO23 |
| Servo | Servo mở cửa sổ | GPIO13 |
| LED xanh dương (sáng khi quạt chạy) | Quạt hút 12V qua L298N | GPIO14 (ENA) |
| Relay + LED vàng (sáng khi van mở) | Relay + van điện từ 12V thường đóng | GPIO16 |

Wokwi không có động cơ DC, L298N và van điện từ nên dùng LED để thể hiện trạng thái quạt và van.

## Kịch bản chạy thử

1. **Khởi động (10 giây đầu):** LED xanh nhấp nháy, Serial Monitor in dữ liệu cảm biến.
2. **Bình thường:** LED xanh sáng, LED vàng sáng (van mở), servo ở 0° (cửa đóng), quạt tắt.
3. **Rò gas:** bấm vào cảm biến gas, kéo thanh ppm lên cao (khoảng 5000 ppm trở lên). Hệ thống chuyển sang báo động: LED đỏ sáng, còi kêu ngắt quãng, LED xanh dương sáng (quạt chạy), servo quay 90° (mở cửa), relay nhả nên LED vàng tắt (van khóa).
4. **Bấm RESET khi còn gas:** chỉ tắt còi, các thứ khác giữ nguyên.
5. **Kéo ppm xuống thấp** (khoảng 400 ppm) trong 10 giây: còi, quạt tự tắt, cửa tự đóng, LED đỏ vẫn sáng, van vẫn khóa. Bấm RESET thì về bình thường, mở lại van.

Theo dõi giá trị ADC và trạng thái trên Serial Monitor (dòng CSV `ms,adc_tho,adc_loc,trang_thai,...`). Ngưỡng báo động là ADC ≥ 2000, về bình thường khi ADC < 1880.

## Những chỗ khác với mạch thật

- Thời gian làm nóng MQ-2 rút còn 10 giây (mạch thật 30 giây).
- Còi trên Wokwi là loa piezo, phải phát tần số mới kêu, nên `datCoi()` dùng `tone(2000 Hz)`. Mạch thật dùng còi chủ động, chỉ cần mức HIGH.
- MQ-2 nối thẳng vào GPIO34, không qua cầu chia áp 10k/20k (Wokwi không mô phỏng mạch chia áp cho cảm biến này).
- Relay lấy nguồn 3V3 cho gọn dây; mạch thật cấp 5V từ LM2596.
- Wi-Fi dùng mạng ảo `Wokwi-GUEST`. Token Telegram trong `sketch.ino` là giá trị giả, muốn nhận tin nhắn thật thì thay token và chat id của nhóm vào (đừng lưu dự án công khai khi đã điền token thật).

## Nếu kết quả không như mong đợi

- **LED vàng sáng ngược** (sáng khi báo động, tắt khi bình thường): bấm vào relay, thêm thuộc tính `"transistor": "pnp"` trong `diagram.json` hoặc đổi `RELAY_KICH_MUC_THAP` trong `sketch.ino`.
- **Báo lỗi cảm biến** (ADC dưới 50 hoặc trên 4090 liên tục 3 giây): chỉnh thanh ppm về khoảng giữa rồi chờ 5 giây để hệ thống tự phục hồi.
- **Không báo động dù đã kéo ppm lên:** xem cột `adc_loc` trên Serial Monitor, nếu chưa tới 2000 thì kéo ppm cao hơn nữa.
