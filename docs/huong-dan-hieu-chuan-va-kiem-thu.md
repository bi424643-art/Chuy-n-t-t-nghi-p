# Hiệu chuẩn ngưỡng và kiểm thử trên mô hình thật

Hệ thống chỉ dùng một ngưỡng, mặc định `2000`. Đây chỉ là điểm xuất phát. Mỗi cảm biến MQ-2 có độ nhạy khác nhau, nên **phải đo lại trên mô hình của bạn** rồi sửa `NGUONG_RO_GAS` trong `firmware/BaoGasESP32/CauHinh.h`.

## 1. Lấy số liệu

Firmware in ra Serial (115200 baud) một dòng CSV mỗi giây:

```
ms,adc_tho,adc_loc,trang_thai,van_mo,quat,goc_cua,dien_luoi,ap_pin,wifi
```

`trang_thai`: 0 = khởi động, 1 = bình thường, 2 = rò gas.

- **Arduino IDE:** mở *Serial Plotter* để xem đồ thị trực tiếp, hoặc copy dữ liệu từ *Serial Monitor* sang Excel.
- **PlatformIO:** chạy `pio device monitor > log.csv` để lưu ra file.

## 2. Quy trình hiệu chuẩn

1. **Burn-in:** MQ-2 mới nên được cấp nguồn liên tục 24–48 giờ trước lần đo đầu tiên.
2. **Mức nền:** để hệ thống trong không khí sạch 10 phút, ghi lại `adc_loc` trung bình (thường khoảng 300–600).
3. **Mức có gas:** đưa bật lửa gas (không bật lửa, chỉ nhả gas) cách cảm biến khoảng 20–30 cm trong 2 giây, ghi lại giá trị đỉnh.
4. Đặt ngưỡng:
   - `NGUONG_RO_GAS` khoảng giữa mức nền và mức đỉnh vừa đo.
   - `VUNG_TRE` khoảng 2–3 lần biên độ dao động của `adc_loc` khi để yên. Nút RESET chỉ có tác dụng khi `adc_loc` < `NGUONG_RO_GAS − VUNG_TRE`.

> ⚠️ **An toàn khi thử bằng gas thật (bật lửa hoặc bình gas mini):**
> - Làm ở nơi thoáng, không có lửa trần. Không xịt trong hộp kín.
> - Bình gas mini luôn **đứng thẳng**, nhấn béc ngắn 0,5–1 giây, giữ cách cảm biến 15–20 cm và xịt lướt qua. Mỗi lần thử tối đa 1–2 hơi, hơi sau cách hơi trước vài giây.
> - **Không xịt vào quạt, relay, L298N** (động cơ chổi than và tiếp điểm relay có tia lửa nhỏ). Đặt MQ-2 cách cụm này ít nhất 15–20 cm.
> - Nếu cho gas từ bình mini đi qua van điện từ: lắp **núm chỉnh lưu lượng (đầu khò/đầu chuyển có van kim) trước van** và vặn gần đóng, vì van mở toàn phần ở áp 2–4 bar sẽ xả rất mạnh. Kiểm tra rò các mối nối bằng nước xà phòng. Xong buổi thử thì vặn đóng núm và tháo bình ra.
> - Nếu `adc_tho` chạm ≥ 4090 quá 3 giây, hệ thống hiểu là lỗi cảm biến (vẫn báo rò gas, nhưng tin Telegram ghi "lỗi cảm biến"): khi đó xịt ít hơn hoặc đứng xa hơn.
> - Chờ gas tan, bấm RESET cho đèn về xanh rồi mới thử lần tiếp theo. Hỏi trước giảng viên xem phòng bảo vệ có cho phép xả gas không; nên quay sẵn video demo dự phòng.

## 3. Bảng kiểm thử (điền số liệu đo thật vào báo cáo)

### 3.1 Độ chính xác ngưỡng

Công thức sai số tương đối: ε = |X_đo − X_chuẩn| / X_chuẩn × 100%

| Lần | Trạng thái kiểm thử | X_chuẩn (ADC) | X_đo khi chuyển trạng thái | ε (%) | Đạt? |
|---|---|---|---|---|---|
| 1 | Không khí sạch (mức nền) | | | | |
| 2 | Vượt ngưỡng rò gas | 2000 | | | |
| 3 | Mức cho phép RESET | 1880 | | | |

### 3.2 Thời gian đáp ứng

| Hạng mục | Cách đo | Kết quả |
|---|---|---|
| Từ lúc nhả gas đến lúc còi kêu | Bấm đồng hồ | ... s |
| Từ lúc vượt 2000 đến lúc van đóng | Cột `ms` trong log | ... ms |
| Từ lúc đổi trạng thái đến lúc nhận tin Telegram | Đồng hồ điện thoại | ... s |
| Phát hiện lỗi khi rút dây AO | Theo thiết kế: 3 s | ... s |

### 3.3 Nguồn dự phòng, khóa van và cảnh báo từ xa

| Kịch bản | Kết quả mong đợi | Đạt? |
|---|---|---|
| Rút adapter khi đang chạy | Không khởi động lại; nhận tin "Mất điện lưới" | |
| Cắm lại adapter | Nhận tin "Đã có điện lưới trở lại" | |
| Ngắt Wi-Fi rồi tạo cảnh báo | Còi, quạt, van vẫn hoạt động; có mạng lại thì nhận đủ tin | |
| Gas tan nhưng chưa bấm RESET | Vẫn LED đỏ, van đóng, quạt chạy; nhận tin "Nồng độ đã xuống dưới ngưỡng" | |
| Bấm nút RESET sau khi gas tan | LED xanh, quạt tắt, cửa đóng, van mở; nhận tin "Đã RESET" | |
| Gửi /tatcoi khi đang rò gas | Còi tắt, đèn đỏ và quạt vẫn giữ | |
| Bấm nút RESET hoặc gửi /reset khi còn gas | Còi bíp dài 1 s, không reset; bot báo "Chưa thể reset" | |
| Người lạ nhắn bot | Bot từ chối | |
| Rút toàn bộ nguồn | Van tự đóng (van thường đóng) | |
