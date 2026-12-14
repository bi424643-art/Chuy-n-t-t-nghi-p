# Hướng dẫn vẽ mạch mô phỏng trên Proteus

## Lưu ý quan trọng trước khi làm

1. **Proteus không có sẵn ESP32.** Bạn cần cài thêm thư viện ESP32 cho Proteus (bản mà nhóm đề tài gốc đã dùng: *ESP32 DEVKIT V1*). Phần lớn các thư viện ESP32 cho Proteus **chỉ dùng để vẽ sơ đồ nguyên lý, không chạy được code**. Nếu thư viện của bạn có mục *Program File*, hãy nạp file `.bin` như mục 4 bên dưới. Nếu không có, mô phỏng Proteus chỉ dùng để trình bày sơ đồ mạch.
2. **Proteus không mô phỏng được Wi-Fi.** Phần Telegram chỉ demo được trên mạch thật.
3. **Cảm biến MQ-2** dùng module trong thư viện cảm biến gas ngoài cho Proteus (bài mẫu dùng linh kiện `MQ2ADVTEP`). Khi chạy mô phỏng, kéo thanh chỉnh nồng độ trên module để giả lập gas tăng hoặc giảm. Nếu chưa cài được thư viện, thay chân A0 bằng **biến trở 10 kΩ** nối giữa 5V và GND, con chạy đưa vào R_DIV1.
4. **Module UPS và van điện từ** không có trong thư viện. Thay bằng:
   - Nguồn DC 12V kèm **công tắc (SW-SPST)** để giả lập lúc có và mất điện lưới.
   - Van điện từ thay bằng **cuộn cảm (INDUCTOR)** hoặc **đèn 12V (LAMP)** nối qua relay.

## Danh sách linh kiện trong Proteus (Pick Devices)

| Khối | Tên linh kiện trong Proteus | Giá trị / ghi chú |
|---|---|---|
| Vi điều khiển | ESP32 DEVKIT V1 (thư viện ngoài) | |
| Cảm biến | MQ-2 (thư viện ngoài, ví dụ MQ2ADVTEP) | VCC 5V, A0 vào cầu chia, D0 để trống. Không có thư viện thì dùng POT-HG 10 kΩ |
| Cầu chia áp | RES ×2 | R1 = 10 kΩ, R2 = 20 kΩ |
| Lọc tín hiệu | CAP | 100 nF |
| LED | LED-GREEN, LED-RED, RES ×2 | 220 Ω |
| Còi | BUZZER, NPN (hoặc 2N2222), RES, DIODE 1N4148 | R base = 1 kΩ |
| Servo | MOTOR-PWMSERVO | Mở cửa 0° ↔ 90° |
| Quạt | L298, MOTOR-DC, CAP-ELEC 470 µF, CAP 100 nF, 1N4007 ×4 | Quạt hút 12V |
| **Van gas (mở rộng)** | RELAY (5V), INDUCTOR hoặc LAMP 12V, 1N4007, NPN + RES 1 kΩ | Relay qua transistor nếu không dùng module relay |
| **Giám sát nguồn (mở rộng)** | BATTERY 12V, SW-SPST, RES 47 kΩ ×2, RES 10 kΩ ×2, 1N4007 ×2 | Cầu chia vào GPIO35 / GPIO39; 2 diode chọn nguồn adapter hoặc pin |
| **Nút RESET (mở rộng)** | BUTTON, RES 10 kΩ | GPIO32 xuống GND, 10 kΩ kéo lên 3,3V |
| Nguồn | DC voltage source 5V và 12V, GROUND | |

## Sơ đồ mạch mô phỏng hoàn chỉnh

![Sơ đồ mạch mô phỏng Proteus](hinh/so-do-mach-proteus.png)

Sơ đồ chia 8 khối, nối với ESP32 bằng nhãn cùng tên. Trong Proteus chọn **Terminals Mode → DEFAULT**, đặt terminal cạnh chân ESP32 và cạnh linh kiện rồi đặt cùng tên (ví dụ `GPIO34`), Proteus tự hiểu là một dây. `+5V`, `+3.3V` dùng terminal **POWER**, đất dùng **GROUND**. File gốc để vẽ lại hình: `nguon-hinh/so_do_proteus.py`.

> **Lưu ý relay:** trong Proteus relay được kéo bằng transistor Q2, GPIO16 mức CAO thì relay hút. Khi nạp code để mô phỏng, sửa `RELAY_KICH_MUC_THAP = false` trong `CauHinh.h`. Mạch thật dùng module relay kích mức thấp thì để `true`.

## Bảng nối dây (vẽ theo đúng bảng này)

| Chân ESP32 | Nối tới |
|---|---|
| GPIO34 | Nút giữa R1 (10 kΩ) / R2 (20 kΩ) / C 100 nF |
| GPIO35 | Cầu chia 47 kΩ / 10 kΩ từ nguồn 12V adapter (phía trước công tắc giả lập mất điện) |
| GPIO39 (VN) | Cầu chia 47 kΩ / 10 kΩ từ cực (+) pin 12V |
| GPIO18 / 21 | LED xanh / đỏ qua 220 Ω |
| GPIO23 | 1 kΩ đến cực B của transistor còi |
| GPIO13 | Chân tín hiệu servo |
| GPIO14 | ENA của L298 |
| GPIO27 / GPIO26 | IN1 / IN2 của L298 |
| GPIO16 | IN relay (hoặc qua 1 kΩ đến B của transistor kéo relay) |
| GPIO32 | Nút RESET, đầu còn lại xuống GND; thêm 10 kΩ từ GPIO32 lên 3,3V |
| VIN, GND | 5V và GND chung |

Xem hình `hinh/so-do-noi-day.png` và các hình `hinh/nguyen-ly-*.png` để vẽ đúng từng khối.

## Vẽ nút RESET trên Proteus

![Mạch nút RESET](hinh/nguyen-ly-nut-nhan.png)

1. Pick Devices, gõ `BUTTON`, đặt 1 nút nhấn. Gõ `RES`, đặt 1 điện trở, đặt giá trị 10k.
2. Nối một chân nút vào GPIO32 của ESP32, chân còn lại nối GROUND.
3. Nối điện trở 10 kΩ từ GPIO32 lên nguồn 3,3V (POWER, đặt nhãn `+3.3V` hoặc dùng chân 3V3 của ESP32).
4. Đặt nhãn `RESET` cạnh nút cho dễ nhìn khi chụp màn hình báo cáo.

Trên mạch thật không cần điện trở 10 kΩ vì code đã bật điện trở kéo lên bên trong (`INPUT_PULLUP`). Trên Proteus nên vẽ thêm, vì nhiều thư viện ESP32 cho Proteus không mô phỏng điện trở kéo lên bên trong; thiếu điện trở này thì chân GPIO32 bị thả nổi và hệ thống có thể tự reset lung tung.

Khi chạy mô phỏng, bấm chuột vào nút BUTTON để nhấn. Nếu muốn giữ nút lâu, dùng `BUTTON` có chốt (latched) hoặc thay bằng `SW-SPST`.

## Nạp chương trình (nếu thư viện ESP32 hỗ trợ)

1. Build firmware bằng PlatformIO, xem [README](../README.md).
2. Lấy file `firmware/.pio/build/esp32dev/firmware.bin`. Nếu thư viện cần file gộp, dùng `firmware.factory.bin`.
3. Trong Proteus: nhấp đúp vào ESP32, mục *Program File*, chọn file `.bin`.
4. Để mô phỏng nhanh, có thể giảm `THOI_GIAN_LAM_NONG_MS` trong `CauHinh.h` xuống `3000`.

## Kịch bản demo trên Proteus

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Chạy mô phỏng | LED xanh nhấp nháy trong lúc làm nóng; van (đèn 12V) tắt |
| 2 | Hết thời gian làm nóng, nồng độ trên MQ-2 ở mức thấp | **Bình thường**: LED xanh sáng đứng; van mở (đèn sáng); quạt tắt; servo 0° |
| 3 | Kéo nồng độ trên MQ-2 lên để ADC > 2000 | **Rò gas**: LED đỏ, còi hú, servo quay 90°, quạt chạy 100%, **van đóng** |
| 4 | Kéo nồng độ về mức thấp (ADC < 1880) | Vẫn giữ **rò gas**: LED đỏ, còi, quạt, cửa và van không đổi |
| 5 | Bấm nút RESET | **Bình thường**: LED xanh, còi tắt, quạt tắt, servo về 0°, van mở lại, bíp ngắn 0,3 s |
| 6 | Kéo nồng độ để ADC > 2000, giữ nguyên rồi bấm RESET | Không reset; còi bíp dài 1 s, vẫn LED đỏ |
| 7 | Rút dây vào GPIO34 (ADC ≈ 0) | Sau 3 s: chuyển sang **rò gas** (LED đỏ, van đóng) vì không đo được nồng độ. Bấm RESET bị từ chối cho đến khi nối dây lại |
| 8 | Ngắt công tắc nguồn 12V adapter | Serial Monitor: `dien_luoi = 0` |
