# Hiệu chuẩn ngưỡng và kiểm thử trên mô hình thật

Ngưỡng mặc định `1500 / 2500` chỉ là điểm xuất phát. Mỗi cảm biến MQ-2 có độ nhạy khác nhau, nên **phải đo lại trên mô hình của bạn** rồi sửa `NGUONG_CANH_BAO` và `NGUONG_NGUY_HIEM` trong `firmware/BaoGasESP32/CauHinh.h`.

## 1. Lấy số liệu

Firmware in ra Serial (115200 baud) một dòng CSV mỗi giây:

```
ms,adc_tho,adc_loc,trang_thai,van_mo,quat,goc_cua,dien_luoi,ap_pin,wifi
```

`trang_thai`: 0 = khởi động, 1 = an toàn, 2 = cảnh báo, 3 = nguy hiểm, 4 = lỗi cảm biến.

- **Arduino IDE:** mở *Serial Plotter* để xem đồ thị trực tiếp, hoặc copy dữ liệu từ *Serial Monitor* sang Excel.
- **PlatformIO:** chạy `pio device monitor > log.csv` để lưu ra file.

## 2. Quy trình hiệu chuẩn

1. **Burn-in:** MQ-2 mới nên được cấp nguồn liên tục 24–48 giờ trước lần đo đầu tiên.
2. **Mức nền:** để hệ thống trong không khí sạch 10 phút, ghi lại `adc_loc` trung bình (thường khoảng 300–600).
3. **Mức cảnh báo:** đưa bật lửa gas (không bật lửa, chỉ nhả gas) cách cảm biến khoảng 30 cm trong 2 giây, ghi lại giá trị đỉnh.
4. **Mức nguy hiểm:** làm tương tự ở khoảng cách 5–10 cm.
5. Đặt ngưỡng:
   - Ngưỡng cảnh báo khoảng giữa mức nền và mức đo ở 30 cm.
   - Ngưỡng nguy hiểm thấp hơn một chút so với mức đo ở 5–10 cm.
   - `VUNG_TRE` khoảng 2–3 lần biên độ dao động của `adc_loc` khi để yên.

> ⚠️ **An toàn khi thử bằng gas thật (bật lửa hoặc bình gas mini):**
> - Làm ở nơi thoáng, không có lửa trần. Không xịt trong hộp kín.
> - Bình gas mini luôn **đứng thẳng**, nhấn béc ngắn 0,5–1 giây, giữ cách cảm biến 15–20 cm và xịt lướt qua. Mỗi lần thử tối đa 1–2 hơi, hơi sau cách hơi trước vài giây.
> - **Không xịt vào quạt, relay, L298N** (động cơ chổi than và tiếp điểm relay có tia lửa nhỏ). Đặt MQ-2 cách cụm này ít nhất 15–20 cm.
> - Nếu cho gas từ bình mini đi qua van điện từ: lắp **núm chỉnh lưu lượng (đầu khò/đầu chuyển có van kim) trước van** và vặn gần đóng, vì van mở toàn phần ở áp 2–4 bar sẽ xả rất mạnh. Kiểm tra rò các mối nối bằng nước xà phòng. Xong buổi thử thì vặn đóng núm và tháo bình ra.
> - Nếu `adc_tho` chạm ≥ 4090 quá 3 giây, hệ thống sẽ vào trạng thái LỖI CẢM BIẾN thay vì NGUY HIỂM: khi đó xịt ít hơn hoặc đứng xa hơn.
> - Chờ hệ thống về AN TOÀN rồi mới thử lần tiếp theo. Hỏi trước giảng viên xem phòng bảo vệ có cho phép xả gas không; nên quay sẵn video demo dự phòng.

## 3. Bảng kiểm thử (điền số liệu đo thật vào báo cáo)

### 3.1 Độ chính xác ngưỡng

Công thức sai số tương đối: ε = |X_đo − X_chuẩn| / X_chuẩn × 100%

| Lần | Trạng thái kiểm thử | X_chuẩn (ADC) | X_đo khi chuyển trạng thái | ε (%) | Đạt? |
|---|---|---|---|---|---|
| 1 | Không khí sạch (mức nền) | | | | |
| 2 | Vượt ngưỡng cảnh báo | 1500 | | | |
| 3 | Vượt ngưỡng nguy hiểm | 2500 | | | |

### 3.2 Thời gian đáp ứng

| Hạng mục | Cách đo | Kết quả |
|---|---|---|
| Từ lúc nhả gas đến lúc còi kêu | Bấm đồng hồ | ... s |
| Từ lúc vượt 2500 đến lúc van đóng | Cột `ms` trong log | ... ms |
| Từ lúc đổi trạng thái đến lúc nhận tin Telegram | Đồng hồ điện thoại | ... s |
| Phát hiện lỗi khi rút dây AO | Theo thiết kế: 3 s | ... s |

### 3.3 Chức năng mở rộng

| Kịch bản | Kết quả mong đợi | Đạt? |
|---|---|---|
| Rút adapter khi đang chạy | Không khởi động lại; nhận tin "Mất điện lưới" | |
| Cắm lại adapter | Nhận tin "Đã có điện lưới trở lại" | |
| Ngắt Wi-Fi rồi tạo cảnh báo | Còi, quạt, van vẫn hoạt động; có mạng lại thì nhận đủ tin | |
| Gửi /molai khi còn gas | Bot trả lời "Chưa thể mở van" | |
| Gửi /molai khi đã an toàn | Van mở; nhận tin xác nhận | |
| Bấm nút RESET khi đã an toàn (quạt đang chạy thêm, van đang khóa) | Quạt tắt, cửa đóng, van mở; nhận tin "Đã RESET" | |
| Bấm nút RESET hoặc gửi /reset khi còn gas | Còi bíp dài 1 s, không reset; bot báo "Chưa thể reset" | |
| Người lạ nhắn bot | Bot từ chối | |
| Rút toàn bộ nguồn | Van tự đóng (van thường đóng) | |
