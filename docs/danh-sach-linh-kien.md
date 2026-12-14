# Danh sách linh kiện (BOM)

Giá là **ước tính tham khảo** theo mặt bằng các shop linh kiện điện tử ở Việt Nam, chưa khảo sát lại ở thời điểm làm đề tài. Hãy cập nhật theo hóa đơn thật trước khi đưa vào báo cáo.

## Phần kế thừa (đã có từ mô hình cơ bản)

| # | Linh kiện | SL | Giá ước tính (VNĐ) |
|---|---|---|---|
| 1 | ESP32 DevKit V1 (30 chân) | 1 | 100.000 – 130.000 |
| 2 | Module cảm biến khí gas MQ-2 | 1 | 25.000 – 35.000 |
| 3 | Servo MG90S | 1 | 40.000 – 55.000 |
| 4 | Module L298N | 1 | 35.000 – 50.000 |
| 5 | Quạt DC 12V 8 cm | 1 | 25.000 – 40.000 |
| 6 | Còi chủ động 5V, transistor S8050, diode 1N4148 | 1 bộ | 5.000 – 10.000 |
| 7 | LED 5 mm xanh/vàng/đỏ, điện trở các loại, tụ 100 nF / 470 µF | 1 bộ | 10.000 – 20.000 |
| 8 | Mạch hạ áp LM2596 | 1 | 15.000 – 25.000 |
| 9 | Board test, dây cắm, mô hình nhà bếp (mica/formex) | 1 bộ | 50.000 – 100.000 |

## Phần mở rộng của đề tài

| # | Linh kiện | SL | Giá ước tính (VNĐ) | Ghi chú |
|---|---|---|---|---|
| 10 | Van điện từ **nước** 12V DC **thường đóng (NC)**, dòng ≤ 1 A | 1 | 40.000 – 80.000 | Dùng cho mô hình (xem ghi chú bên dưới) |
| 11 | Module relay 1 kênh 5V có opto | 1 | 15.000 – 25.000 | |
| 12 | Diode 1N4007 | 2 | 1.000 | Dập xung ngược cho cuộn van |
| 13 | Mạch UPS mini 12V (dùng cho modem Wi-Fi) | 1 | 120.000 – 200.000 | Có sẵn hộp pin 3 × 18650 |
| 14 | Pin 18650 2600 mAh | 3 | 60.000 – 120.000 | Nên dùng pin có thương hiệu, cùng lô |
| 15 | Adapter 12V-2A | 1 | 40.000 – 60.000 | |
| 16 | Nút nhấn, điện trở 47 kΩ ×2, 10 kΩ ×2 | 1 bộ | 3.000 – 5.000 | |

**Tổng ước tính:** khoảng 585.000 – 960.000 VNĐ. Phần kế thừa khoảng 305.000 – 465.000 VNĐ, phần mở rộng khoảng 280.000 – 490.000 VNĐ.

> **Về van:** mô hình dùng van điện từ nước 12V thường đóng để minh họa việc đóng/ngắt (cùng nguyên lý, cùng cách nối relay, không phải sửa code). Khí gas để thử cảm biến được xịt trực tiếp vào MQ-2, **không đi qua van**. Van nước **không dùng được cho gas thật**: van loại có màng cần chênh áp tối thiểu khoảng 0,2 bar trong khi gas sau van giảm áp chỉ khoảng 0,03 bar, gioăng EPDM không chịu được LPG và van không có chứng nhận kín khí. Khi lắp vào bếp thật phải thay bằng van điện từ chuyên dụng cho gas (tác động trực tiếp, thường đóng, có chứng nhận, giá cao hơn nhiều) và do thợ gas lắp.

So sánh: bộ báo gas thông minh có ngõ ra khóa van ngoài thị trường tham khảo khoảng 1,05 – 1,6 triệu VNĐ, và **không** có thông gió chủ động.
