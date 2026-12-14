# Hệ thống giám sát rò rỉ khí gas nhà bếp: cảnh báo từ xa, tự khóa van và nguồn dự phòng (ESP32)

Đề tài kế thừa mô hình *cảnh báo rò rỉ gas và thông gió tự động*: ESP32, MQ-2, ngưỡng ADC, LED và còi, servo mở cửa, quạt hút qua L298N. Trên nền đó, đề tài mở rộng thêm ba chức năng:

| Mở rộng | Giải quyết vấn đề |
|---|---|
| 📱 **Cảnh báo từ xa qua Telegram Bot** | Vắng nhà vẫn biết bếp đang rò gas; tắt còi và reset hệ thống từ xa |
| 🔒 **Van điện từ khóa gas (thường đóng)** | Cắt tận gốc nguồn gas khi rò gas, khi cảm biến hỏng hoặc khi mất điện hoàn toàn |
| 🔋 **Nguồn dự phòng UPS 3 × 18650** | Hệ thống vẫn chạy khi mất điện lưới; báo mất điện và pin yếu; pin cạn thì van thường đóng tự đóng |

Hệ thống chỉ có 2 trạng thái (xanh: bình thường, đỏ: rò gas) với 1 ngưỡng, và 1 nút RESET để đưa hệ thống về bình thường sau sự cố. Phần mềm còn có: vùng trễ (hysteresis) cho điều kiện RESET; tự phát hiện lỗi cảm biến; tách Wi-Fi/Telegram sang lõi 0 của ESP32 để mất mạng không ảnh hưởng xử lý tại chỗ.

## Cấu trúc thư mục

```
firmware/                     Code ESP32 (PlatformIO + Arduino IDE)
  platformio.ini
  BaoGasESP32/
    BaoGasESP32.ino           Chương trình chính + máy trạng thái
    CauHinh.h                 Chân kết nối, ngưỡng, thời gian (chỉnh tại đây)
    CamBienGas.*              Đọc MQ-2, lọc trung bình trượt, phát hiện lỗi
    ChapHanh.*                LED, còi, servo, quạt L298N, van gas
    NguonDuPhong.*            Giám sát điện lưới và pin
    CanhBaoTuXa.*             Wi-Fi + Telegram Bot (tác vụ FreeRTOS, lõi 0)
    ChiaSe.h                  Kiểu dữ liệu dùng chung giữa 2 lõi
    BiMat_mau.h               Mẫu thông tin Wi-Fi / token (copy thành BiMat.h)
docs/
  hinh/                       Sơ đồ khối, nối dây, nguyên lý, lưu đồ, biểu đồ (PNG)
  nguon-hinh/                 File nguồn để vẽ lại các hình
  huong-dan-proteus.md
  huong-dan-hieu-chuan-va-kiem-thu.md
  danh-sach-linh-kien.md
slide/                        Slide thuyết trình (.pptx) + script tạo slide
```

## Nạp code

### Cách 1: VS Code + PlatformIO (khuyên dùng)
1. Cài extension **PlatformIO IDE** trong VS Code, rồi mở thư mục `firmware/`.
2. Copy `BaoGasESP32/BiMat_mau.h` thành `BaoGasESP32/BiMat.h` và điền Wi-Fi, token bot, chat id.
3. Bấm **Build** (✓), sau đó **Upload** (→). Thư viện sẽ được tải tự động.

### Cách 2: Arduino IDE
1. Cài board **esp32 by Espressif** (phiên bản 3.x trở lên) trong Boards Manager.
2. Cài 2 thư viện trong Library Manager: **UniversalTelegramBot** (Brian Lough) và **ArduinoJson** bản **6.x**.
3. Mở `firmware/BaoGasESP32/BaoGasESP32.ino`, tạo `BiMat.h` như trên, chọn board *ESP32 Dev Module* rồi Upload.

## Tạo Telegram Bot

1. Mở Telegram, chat với **@BotFather**, gõ `/newbot`, đặt tên, rồi copy **token**.
2. Chat với **@userinfobot** để lấy **chat id** của bạn.
3. Điền 2 giá trị này vào `BiMat.h`. Sau khi nạp code, nhắn `/start` cho bot của bạn.

| Lệnh | Tác dụng |
|---|---|
| `/trangthai` | Xem ADC, mức an toàn, van, quạt, cửa, nguồn và pin |
| `/tatcoi` | Tắt còi khi đang báo rò gas (đèn đỏ, quạt, van giữ nguyên đến khi RESET) |
| `/reset` | Giống nút RESET: về bình thường, tắt quạt, đóng cửa, mở van (chỉ khi gas đã xuống dưới ngưỡng) |
| `/trogiup` | Danh sách lệnh |

Bot chỉ nhận lệnh từ đúng chat id đã cấu hình.

## Hoạt động

| Trạng thái | Điều kiện | LED | Còi | Cửa | Quạt | Van gas |
|---|---|---|---|---|---|---|
| Khởi động | 30 s đầu (làm nóng MQ-2) | Xanh nhấp nháy | – | Đóng | Tắt | **Đóng** |
| Bình thường | ADC ≤ 2000 | **Xanh** | – | Đóng | Tắt | Mở |
| Rò gas | ADC > 2000, hoặc cảm biến lỗi (ADC < 50 hay > 4090 liên tục 3 s) | **Đỏ** | Hú liên tục | 90° | 100% | **Đóng** |

Khi đã vào **rò gas**, hệ thống giữ nguyên trạng thái này kể cả khi gas đã tan, để người dùng biết vừa có sự cố và kiểm tra bếp. Khi nồng độ xuống dưới ngưỡng, Telegram nhắn "hãy bấm RESET".

**Nút RESET (GPIO32):** bấm một lần để về **bình thường**: LED xanh, còi tắt, quạt tắt, servo gập cửa về 0°, van gas mở lại, gửi tin "Đã RESET" qua Telegram. Nút chỉ có tác dụng khi ADC < 1880 (ngưỡng trừ vùng trễ 120) và cảm biến không lỗi. Nếu còn gas, hệ thống từ chối (còi bíp dài 1 s, Telegram báo lý do), vì lúc đó quạt và cửa sổ đang thoát khí, mở van là nguy hiểm.

Xem thêm sơ đồ trạng thái tại `docs/hinh/so-do-trang-thai.png` và lưu đồ tại `docs/hinh/luu-do-tong-quat.png`.

## Vẽ lại hình

```bash
pip install schemdraw matplotlib
python3 docs/nguon-hinh/so_do_nguyen_ly.py   # sơ đồ nguyên lý
python3 docs/nguon-hinh/bieu_do.py           # biểu đồ
```

Lưu đồ dùng cú pháp Mermaid (`*.mmd`): dán vào https://mermaid.live để sửa và xuất ảnh. Sơ đồ khối và sơ đồ nối dây là file `*.html`: mở bằng trình duyệt rồi chụp lại.
