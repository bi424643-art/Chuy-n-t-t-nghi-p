"""Bieu do phan tich cho bao cao / slide (du lieu MO PHONG MINH HOA hoac TINH TOAN LY THUYET).
Chay: python3 bieu_do.py  -> ../hinh/bieu-do-*.png
Khi co so lieu do thuc te (log CSV tu Serial), thay du lieu mo phong bang du lieu that.
"""
import os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "hinh")
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 12, "axes.spines.top": False,
                     "axes.spines.right": False, "axes.edgecolor": "#52606D", "axes.labelcolor": "#1F2A37",
                     "xtick.color": "#52606D", "ytick.color": "#52606D"})
TOI, XAM, CAM, DO, VANG, XANH = "#1F2A37", "#9AA5B1", "#E8590C", "#C92A2A", "#E8A400", "#2F9E44"
rng = np.random.default_rng(7)


def luu(fig, ten):
    fig.savefig(os.path.join(RA, f"bieu-do-{ten}.png"), dpi=200, bbox_inches="tight", facecolor="white")
    plt.close(fig)


def trung_binh_truot(x, n=10):
    y = np.empty_like(x)
    for i in range(len(x)):
        y[i] = x[max(0, i - n + 1): i + 1].mean()
    return y


# 1) Hieu qua loc trung binh truot (N = 10, chu ky 100 ms)
t = np.arange(0, 60, 0.1)
nen = 450 + 1700 / (1 + np.exp(-(t - 25) / 3.0))           # gas ro ri tu giay 20
nhieu = rng.normal(0, 55, t.size)
gai = np.zeros_like(t); gai[rng.choice(t.size, 12, replace=False)] = rng.choice([-1, 1], 12) * rng.uniform(250, 450, 12)
tho = np.clip(nen + nhieu + gai, 0, 4095)
loc = trung_binh_truot(tho, 10)
fig, ax = plt.subplots(figsize=(10, 4.6))
ax.plot(t, tho, color=XAM, lw=1, label="ADC thô (nhiễu + xung gai)")
ax.plot(t, loc, color=CAM, lw=2.4, label="Sau lọc trung bình trượt N = 10")
ax.axhline(1500, color=VANG, ls="--", lw=1.5); ax.text(0.5, 1530, "Ngưỡng cảnh báo 1500", color=VANG)
ax.set_xlabel("Thời gian (s)"); ax.set_ylabel("Giá trị ADC (0–4095)")
ax.set_title("Hiệu quả bộ lọc trung bình trượt", loc="left", fontweight="bold", color=TOI)
ax.legend(frameon=False, loc="upper left")
ax.text(59.5, 80, "Dữ liệu mô phỏng minh họa", ha="right", color=XAM, fontsize=10, style="italic")
luu(fig, "loc-trung-binh")

# 2) Hysteresis chong nhay trang thai quanh nguong
t = np.arange(0, 40, 0.1)
x = 1500 + 70 * np.sin(2 * np.pi * t / 6) + rng.normal(0, 25, t.size)
x = trung_binh_truot(x, 10)


def trang_thai(x, tre):
    s, out = 0, []
    for v in x:
        if s == 0 and v > 1500: s = 1
        elif s == 1 and v < 1500 - tre: s = 0
        out.append(s)
    return np.array(out)


khong = trang_thai(x, 0); co = trang_thai(x, 120)
fig, (a1, a2) = plt.subplots(2, 1, figsize=(10, 5.4), sharex=True, gridspec_kw={"height_ratios": [2, 1.3]})
a1.plot(t, x, color=TOI, lw=1.8)
a1.axhline(1500, color=VANG, ls="--"); a1.axhline(1380, color=XANH, ls=":")
a1.fill_between(t, 1380, 1500, color=VANG, alpha=0.12)
a1.text(40.3, 1500, "Vào CẢNH BÁO\n> 1500", color="#9C6F00", va="center", fontsize=11)
a1.text(40.3, 1380, "Về AN TOÀN\n< 1380", color=XANH, va="center", fontsize=11)
a1.set_ylim(1340, 1610)
a1.set_ylabel("ADC đã lọc")
a1.set_title("Vùng trễ (hysteresis) chống chuyển trạng thái liên tục", loc="left", fontweight="bold", color=TOI)
a2.step(t, khong * 0.5 + 1.85, where="post", color=DO, lw=1.8)
a2.step(t, co * 0.5 + 0.75, where="post", color=XANH, lw=2.2)
a2.set_yticks([1.0, 2.1]); a2.set_yticklabels([f"Có vùng trễ\n({np.count_nonzero(np.diff(co))} lần đổi)", f"Không vùng trễ\n({np.count_nonzero(np.diff(khong))} lần đổi)"], fontsize=10)
a2.set_ylim(-0.3, 2.9); a2.set_xlabel("Thời gian (s)")
a2.text(39.8, -0.25, "Dữ liệu mô phỏng minh họa", ha="right", color=XAM, fontsize=10, style="italic")
luu(fig, "hysteresis")

# 3) Quy doi nguong qua cau chia ap 10k/20k
vao = np.linspace(0, 5, 200)
v34 = vao * 2 / 3
fig, ax = plt.subplots(figsize=(7.5, 4.6))
ax.plot(vao, v34, color=TOI, lw=2)
ax.axhline(3.3, color=XAM, ls=":"); ax.text(0.1, 3.35, "Giới hạn chân ESP32: 3,3 V", color="#52606D", fontsize=11)
for adc, mau, ten in ((1500, VANG, "Cảnh báo"), (2500, DO, "Nguy hiểm")):
    vg = adc / 4095 * 3.3; va = vg * 1.5
    ax.plot([va, va], [0, vg], color=mau, ls="--"); ax.plot([0, va], [vg, vg], color=mau, ls="--")
    ax.scatter([va], [vg], color=mau, zorder=3)
    ax.annotate(f"{ten}: ADC {adc}\nV34 = {vg:.2f} V ; V_AO = {va:.2f} V", (va, vg), xytext=(va + 0.25, vg - 0.55) if adc == 2500 else (0.15, vg + 0.3),
                color=mau, fontsize=11)
ax.set_xlabel("Điện áp ra cảm biến V_AO (V)"); ax.set_ylabel("Điện áp vào GPIO34 (V)")
ax.set_xlim(0, 5); ax.set_ylim(0, 3.6)
ax.set_title("Quy đổi ngưỡng qua cầu chia áp 10 kΩ / 20 kΩ", loc="left", fontweight="bold", color=TOI)
luu(fig, "chia-ap")

# 4) Uoc tinh thoi gian duy tri bang pin du phong
dung_luong_wh = 3 * 3.6 * 2.6 * 0.85          # 3 cell 2600 mAh, dung duoc ~85%
tai = {"ESP32 + Wi-Fi": 0.65, "Sợi đốt MQ-2": 0.75, "Relay + LED + còi chờ": 0.45, "Van điện từ (đang mở)": 6.0}
hieu_suat_buck = 0.85
p5 = (tai["ESP32 + Wi-Fi"] + tai["Sợi đốt MQ-2"] + tai["Relay + LED + còi chờ"]) / hieu_suat_buck
kich_ban = {"Van đang MỞ\n(giữ gas cho bếp)": p5 + tai["Van điện từ (đang mở)"], "Van ĐÓNG\n(chỉ giám sát)": p5}
fig, ax = plt.subplots(figsize=(7.5, 4.2))
ten = list(kich_ban); gio = [dung_luong_wh / kich_ban[k] for k in ten]
bars = ax.barh(ten, gio, color=[CAM, TOI], height=0.5)
for b, g, k in zip(bars, gio, ten):
    ax.text(b.get_width() + 0.2, b.get_y() + b.get_height() / 2, f"≈ {g:.1f} giờ  ({kich_ban[k]:.1f} W)", va="center", fontsize=12)
ax.set_xlim(0, max(gio) * 1.45)
ax.set_title("Ước tính thời gian chạy bằng pin 3 × 18650 (2600 mAh)", loc="left", fontweight="bold", color=TOI)
ax.set_xlabel(f"Thời gian duy trì (giờ)  —  tính toán lý thuyết, dung lượng dùng được ≈ {dung_luong_wh:.0f} Wh")
luu(fig, "thoi-gian-pin")
print("Da ve:", sorted(f for f in os.listdir(RA) if f.startswith("bieu-do")))
