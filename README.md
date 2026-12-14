# Hệ thống giám sát rò rỉ khí gas nhà bếp: cảnh báo từ xa, tự khóa van và nguồn dự phòng (ESP32)

Đề tài kế thừa mô hình *cảnh báo rò rỉ gas và thông gió tự động*: ESP32, MQ-2, 3 mức ngưỡng ADC, LED và còi, servo mở cửa, quạt hút qua L298N. Trên nền đó, đề tài mở rộng thêm ba chức năng:

| Mở rộng | Giải quyết vấn đề |
|---|---|
| 📱 **Cảnh báo từ xa qua Telegram Bot** | Vắng nhà vẫn biết bếp đang rò gas; điều khiển tắt còi và mở lại van từ xa |
| 🔒 **Van điện từ khóa gas (thường đóng)** | Cắt tận gốc nguồn gas khi nguy hiểm, khi cảm biến hỏng hoặc khi mất điện hoàn toàn |
| 🔋 **Nguồn dự phòng UPS 3 × 18650** | Hệ thống vẫn chạy khi mất điện lưới; báo mất điện và pin yếu, tự khóa van trước khi pin cạn |

Ngoài ra còn cải tiến phần mềm: vùng trễ (hysteresis) chống nhảy trạng thái; tự nâng lên NGUY HIỂM khi cảnh báo kéo dài 45 s; quạt PWM 2 mức tốc độ; thông gió bổ sung 60 s; tách Wi-Fi/Telegram sang lõi 0 của ESP32 để mất mạng không ảnh hưởng xử lý tại chỗ.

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
| `/tatcoi` | Tạm tắt còi 2 phút (đèn và quạt vẫn chạy) |
| `/molai` | Mở lại van gas: chỉ được phép khi hệ thống đã **AN TOÀN** |
| `/reset` | Giống nút RESET: tắt quạt, đóng cửa, mở van, chạy lại bình thường (chỉ khi đã **AN TOÀN**) |
| `/trogiup` | Danh sách lệnh |

Bot chỉ nhận lệnh từ đúng chat id đã cấu hình.

## Hoạt động

| Trạng thái | Điều kiện | LED | Còi | Cửa | Quạt | Van gas |
|---|---|---|---|---|---|---|
| Khởi động | 30 s đầu | Vàng nháy | – | Đóng | Tắt | **Đóng** |
| An toàn | ADC ≤ 1500 | Xanh | – | Đóng* | Tắt* | Mở (nếu chưa bị khóa) |
| Cảnh báo | 1500 < ADC ≤ 2500 | Vàng | Bíp 1 lần/giây | 90° | 67% | Mở |
| Nguy hiểm | ADC > 2500, hoặc cảnh báo kéo dài > 45 s | Đỏ | Hú liên tục | 90° | 100% | **Khóa** |
| Lỗi cảm biến | ADC < 50 hoặc > 4090 liên tục 3 s | Vàng/đỏ luân phiên | 3 tiếng bíp mỗi 5 s | 90° | 60% | **Khóa** |

\* Vừa thoát sự cố thì cửa còn mở và quạt chạy thêm 60 s.

Van đã khóa sẽ **chỉ mở lại khi đã an toàn VÀ người dùng xác nhận**: giữ nút 3 s, gửi `/molai`, hoặc bấm nút RESET / gửi `/reset`. Nhấn nút ngắn = tạm tắt còi.

**Nút RESET (GPIO32):** bấm một lần để đưa hệ thống về hoạt động bình thường ngay: quạt tắt (bỏ 60 s thông gió bổ sung), servo gập cửa về 0°, van gas mở lại, còi bật lại, gửi tin "Đã RESET" qua Telegram. Nút chỉ có tác dụng khi nồng độ gas đã về mức **AN TOÀN**. Nếu đang CẢNH BÁO, NGUY HIỂM hoặc LỖI CẢM BIẾN, hệ thống từ chối (còi bíp dài 1 s, Telegram báo lý do), vì lúc đó quạt và cửa sổ đang cần để thoát khí, mở van là nguy hiểm.

Xem thêm sơ đồ trạng thái tại `docs/hinh/so-do-trang-thai.png` và lưu đồ tại `docs/hinh/luu-do-tong-quat.png`.

## Vẽ lại hình

```bash
pip install schemdraw matplotlib
python3 docs/nguon-hinh/so_do_nguyen_ly.py   # sơ đồ nguyên lý
python3 docs/nguon-hinh/bieu_do.py           # biểu đồ
```

Lưu đồ dùng cú pháp Mermaid (`*.mmd`): dán vào https://mermaid.live để sửa và xuất ảnh. Sơ đồ khối và sơ đồ nối dây là file `*.html`: mở bằng trình duyệt rồi chụp lại.
