# Hướng dẫn vẽ mạch mô phỏng trên Proteus

## Lưu ý quan trọng trước khi làm

1. **Proteus không có sẵn ESP32.** Bạn cần cài thêm thư viện ESP32 cho Proteus (bản mà nhóm đề tài gốc đã dùng: *ESP32 DEVKIT V1*). Phần lớn các thư viện ESP32 cho Proteus **chỉ dùng để vẽ sơ đồ nguyên lý, không chạy được code**. Nếu thư viện của bạn có mục *Program File*, hãy nạp file `.bin` như mục 4 bên dưới. Nếu không có, mô phỏng Proteus chỉ dùng để trình bày sơ đồ mạch.
2. **Proteus không mô phỏng được Wi-Fi.** Phần Telegram chỉ demo được trên mạch thật.
3. **Không có mô hình MQ-2 thật.** Thay chân AO bằng **biến trở 10 kΩ** nối giữa 5V và GND, con chạy đưa vào R1. Vặn biến trở để giả lập nồng độ gas tăng hoặc giảm.
4. **Module UPS và van điện từ** không có trong thư viện. Thay bằng:
   - Nguồn DC 12V kèm **công tắc (SW-SPST)** để giả lập lúc có và mất điện lưới.
   - Van điện từ thay bằng **cuộn cảm (INDUCTOR)** hoặc **đèn 12V (LAMP)** nối qua relay.

## Danh sách linh kiện trong Proteus (Pick Devices)

| Khối | Tên linh kiện trong Proteus | Giá trị / ghi chú |
|---|---|---|
| Vi điều khiển | ESP32 DEVKIT V1 (thư viện ngoài) | |
| Cảm biến | POT-HG (biến trở) | 10 kΩ, giả lập AO của MQ-2 |
| Cầu chia áp | RES ×2 | R1 = 10 kΩ, R2 = 20 kΩ |
| Lọc tín hiệu | CAP | 100 nF |
| LED | LED-GREEN, LED-YELLOW, LED-RED, RES ×3 | 220 Ω |
| Còi | BUZZER, NPN (hoặc 2N2222), RES, DIODE 1N4148 | R base = 1 kΩ |
| Servo | MOTOR-PWMSERVO | Mở cửa 0° ↔ 90° |
| Quạt | L298, MOTOR-DC, CAP-ELEC 470 µF, CAP 100 nF, 1N4007 ×4 | Quạt hút 12V |
| **Van gas (mở rộng)** | RELAY (5V), INDUCTOR hoặc LAMP 12V, 1N4007, NPN + RES 1 kΩ | Relay qua transistor nếu không dùng module relay |
| **Giám sát nguồn (mở rộng)** | BATTERY 12V, SW-SPST, RES 47 kΩ ×2, RES 10 kΩ ×2 | Cầu chia vào GPIO35 / GPIO39 |
| **Nút nhấn (mở rộng)** | BUTTON ×2 | Nút 1: GPIO4 xuống GND; nút RESET: GPIO32 xuống GND |
| Nguồn | DC voltage source 5V và 12V, GROUND | |

## Bảng nối dây (vẽ theo đúng bảng này)

| Chân ESP32 | Nối tới |
|---|---|
| GPIO34 | Nút giữa R1 (10 kΩ) / R2 (20 kΩ) / C 100 nF |
| GPIO35 | Cầu chia 47 kΩ / 10 kΩ từ nguồn 12V adapter (phía trước công tắc giả lập mất điện) |
| GPIO39 (VN) | Cầu chia 47 kΩ / 10 kΩ từ cực (+) pin 12V |
| GPIO18 / 19 / 21 | LED xanh / vàng / đỏ qua 220 Ω |
| GPIO23 | 1 kΩ đến cực B của transistor còi |
| GPIO13 | Chân tín hiệu servo |
| GPIO14 | ENA của L298 |
| GPIO27 / GPIO26 | IN1 / IN2 của L298 |
| GPIO16 | IN relay (hoặc qua 1 kΩ đến B của transistor kéo relay) |
| GPIO4 | Nút 1 (tắt còi / giữ 3 s mở van), đầu còn lại xuống GND |
| GPIO32 | Nút RESET, đầu còn lại xuống GND |
| VIN, GND | 5V và GND chung |

Xem hình `hinh/so-do-noi-day.png` và các hình `hinh/nguyen-ly-*.png` để vẽ đúng từng khối.

## Nạp chương trình (nếu thư viện ESP32 hỗ trợ)

1. Build firmware bằng PlatformIO, xem [README](../README.md).
2. Lấy file `firmware/.pio/build/esp32dev/firmware.bin`. Nếu thư viện cần file gộp, dùng `firmware.factory.bin`.
3. Trong Proteus: nhấp đúp vào ESP32, mục *Program File*, chọn file `.bin`.
4. Để mô phỏng nhanh, có thể giảm `THOI_GIAN_LAM_NONG_MS` trong `CauHinh.h` xuống `3000`.

## Kịch bản demo trên Proteus

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Chạy mô phỏng | LED vàng nháy trong lúc làm nóng; van (đèn 12V) tắt |
| 2 | Hết thời gian làm nóng, biến trở ở mức thấp | LED xanh; van mở (đèn sáng) |
| 3 | Vặn biến trở để ADC > 1500 | LED vàng, còi bíp, servo quay 90°, quạt chạy |
| 4 | Vặn tiếp để ADC > 2500 | LED đỏ, còi hú, quạt nhanh, **van đóng** |
| 5 | Vặn về mức thấp | LED xanh, đèn đỏ lóe nhắc van đang khóa, quạt chạy thêm 60 s |
| 6 | Giữ nút 1 trong 3 s | Van mở lại |
| 6b | Làm lại bước 3–5, trong lúc quạt còn chạy thêm thì bấm nút RESET | Quạt tắt ngay, servo về 0°, van mở |
| 6c | Bấm nút RESET khi ADC còn > 1500 | Không reset; còi bíp dài 1 s |
| 7 | Rút dây vào GPIO34 (ADC ≈ 0) | Sau 3 s: LỖI CẢM BIẾN, vàng/đỏ nháy luân phiên, van khóa |
| 8 | Ngắt công tắc nguồn 12V adapter | Serial Monitor: `dien_luoi = 0` |
