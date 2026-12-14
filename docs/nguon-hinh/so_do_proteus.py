"""Ve so do mach mo phong hoan chinh theo phong cach trang ve Proteus ISIS
(nen giay mau kem co luoi cham, day mau xanh la, linh kien vien do sam,
than IC mau vang nhat, nhan noi day dang co). Ten linh kien dung theo thu vien Proteus.
Cac khoi noi voi ESP32 bang nhan cung ten (Terminal DEFAULT) nhu khi ve tren Proteus.
Chay: python3 so_do_proteus.py  -> ../hinh/so-do-mach-proteus.png
"""
import os
import matplotlib
matplotlib.use("Agg")
from matplotlib.patches import Rectangle
import schemdraw
import schemdraw.elements as elm

RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "hinh")

LK = "#8B1C1C"      # vien linh kien (do sam)
DAY = "#1E6B1E"     # day noi (xanh la dam)
THAN = "#FFFFC4"    # than IC
CHU = "#101010"
GIAY = "#FFFFF2"    # nen trang ve
LUOI = "#C9C9B4"
NGOAI = "#B9C3CF"   # vung lam viec ngoai trang ve
KHUNG = "#24407A"

schemdraw.config(font="DejaVu Sans", fontsize=10.5, lw=1.3, color=LK)
than_ic = []  # (x, y, w, h) -> to nen vang sau


def W(e):
    """Day noi: mau xanh la."""
    return e.color(DAY)


def cham():
    return elm.Dot(radius=0.11).color(DAY)


def ghi(e, ten, gt=None, loc="top", **kw):
    """Ten linh kien + gia tri, chu den nhu Proteus."""
    txt = ten if gt is None else f"{ten}\n{gt}"
    return e.label(txt, loc=loc, color=CHU, fontsize=10, **kw)


def nhan(diem, ten, huong="right", dai=0.6):
    W(elm.Line().at(diem)).__getattribute__(huong)(dai)
    t = elm.Tag(width=1.9, height=0.55).label(ten, fontsize=9.5, color=CHU).color(LK)
    getattr(t, huong)()
    return t


def vdd(ten):
    return elm.Vdd().label(ten, fontsize=10, color=CHU)


def khoi(x, y, w, h, ten, chan, dai=0.8):
    """Ve than IC/khoi (goc tren trai x,y). chan: [(ten, canh, vi_tri)]; tra ve dict diem dau chan."""
    than_ic.append((x, y - h, w, h))
    for a, b in (((x, y), (x + w, y)), ((x + w, y), (x + w, y - h)), ((x + w, y - h), (x, y - h)), ((x, y - h), (x, y))):
        elm.Line().at(a).to(b).color(LK).linewidth(1.6)
    elm.Label().at((x + w / 2, y + 0.35)).label(ten, fontsize=11, color=CHU)
    diem = {}
    for ten_chan, canh, vt in chan:
        if canh == "trai":
            p0 = (x, y - vt); p1 = (x - dai, y - vt); lc = (x + 0.15, y - vt); ha = "left"
        elif canh == "phai":
            p0 = (x + w, y - vt); p1 = (x + w + dai, y - vt); lc = (x + w - 0.15, y - vt); ha = "right"
        elif canh == "tren":
            p0 = (x + vt, y); p1 = (x + vt, y + dai); lc = (x + vt, y - 0.3); ha = "center"
        else:
            p0 = (x + vt, y - h); p1 = (x + vt, y - h - dai); lc = (x + vt, y - h + 0.3); ha = "center"
        elm.Line().at(p0).to(p1).color(LK)
        elm.Label().at(lc).label(ten_chan, fontsize=9.5, color=CHU, halign=ha)
        diem[ten_chan] = p1
    return diem


def tieu_de(x, y, chu):
    elm.Label().at((x, y)).label(chu, fontsize=12, color=KHUNG, halign="left")


d = schemdraw.Drawing(show=False)
with d:
    d.config(unit=2.0)

    # ================= U1: ESP32 =================
    trai = ["3V3", "VIN", "GND", "GPIO34", "GPIO35", "GPIO39", "GPIO32"]
    phai = ["GPIO18", "GPIO21", "GPIO23", "GPIO13", "GPIO14", "GPIO27", "GPIO26", "GPIO16"]
    ch = [(n, "trai", 1.0 + i * 1.1) for i, n in enumerate(trai)] + [(n, "phai", 1.0 + i * 1.1) for i, n in enumerate(phai)]
    u1 = khoi(27, -4, 5.6, 9.8, "U1  ESP32 DEVKIT V1", ch)
    for n in trai:
        if n == "GND":
            W(elm.Line().at(u1[n]).left(0.6)); elm.Ground()
        elif n == "3V3":
            W(elm.Line().at(u1[n]).left(0.6)); vdd("+3.3V")
        elif n == "VIN":
            W(elm.Line().at(u1[n]).left(0.6)); vdd("+5V")
        else:
            nhan(u1[n], n, "left")
    for n in phai:
        nhan(u1[n], n, "right")

    # ================= 1. CAM BIEN =================
    tieu_de(1, -1.2, "1. CẢM BIẾN GAS (biến trở giả lập ngõ AO của MQ-2)")
    vdd("+5V").at((3, -3.2))
    pot = ghi(elm.Potentiometer().down().at((3, -3.2)), "RV1", "POT-HG 10k", loc="top")
    elm.Ground()
    W(elm.Line().at(pot.tap).right(0.8))
    ghi(elm.Resistor().right(), "R1", "10k")
    n1 = cham()
    W(elm.Line().right(2.2))
    n2 = cham()
    nhan(n2.center, "GPIO34", "right", 1.2)
    ghi(elm.Resistor().down().at(n1.center), "R2", "20k", loc="bottom")
    elm.Ground()
    ghi(elm.Capacitor().down().at(n2.center), "C1", "100nF", loc="bottom")
    elm.Ground()

    # ================= 2. NGUON + GIAM SAT =================
    tieu_de(1, -10.2, "2. NGUỒN 12V, GIÁM SÁT ĐIỆN LƯỚI VÀ PIN")
    v1 = ghi(elm.SourceV().up().at((3, -15.2)), "V1", "12V (adapter)", loc="top")
    W(elm.Line().up(1.0))
    W(elm.Line().right(1.0))
    ghi(elm.Switch().right(), "SW1", "SW-SPST", loc="top")
    a = cham()
    W(elm.Line().right(1.2))
    ghi(elm.Diode().right(), "D5", "1N4007", loc="top")
    k = cham()
    nhan(k.center, "+12V", "right", 1.0)
    elm.Ground().at(v1.start)
    ghi(elm.Resistor().down().at(a.center), "R3", "47k", loc="bottom")
    m = cham()
    ghi(elm.Resistor().down(), "R4", "10k", loc="bottom")
    elm.Ground()
    nhan(m.center, "GPIO35", "right", 1.0)

    b1 = ghi(elm.Battery().up().at((3, -22.4)).reverse(), "BAT1", "12V (3 cell)", loc="top")
    W(elm.Line().up(1.0))
    W(elm.Line().right(3.2))
    p = cham()
    W(elm.Line().right(1.2))
    ghi(elm.Diode().right(), "D6", "1N4007", loc="top")
    k2 = cham()
    nhan(k2.center, "+12V", "right", 1.0)
    elm.Ground().at(b1.start)
    ghi(elm.Resistor().down().at(p.center), "R5", "47k", loc="bottom")
    q = cham()
    ghi(elm.Resistor().down(), "R6", "10k", loc="bottom")
    elm.Ground()
    nhan(q.center, "GPIO39", "right", 1.0)

    # ================= 3. NUT RESET =================
    tieu_de(1, -28.6, "3. NÚT RESET")
    W(elm.Line().at((4.6, -32.5)).right(2.0))
    r = cham()
    nhan((4.6, -32.5), "GPIO32", "left", 0.01)
    ghi(elm.Resistor().up().at(r.center), "R7", "10k", loc="bottom")
    vdd("+3.3V")
    W(elm.Line().at(r.center).right(2.0))
    ghi(elm.Button().down(), "RESET", "BUTTON", loc="bottom", ofst=0.3)
    elm.Ground()

    # ================= 4. LED =================
    X = 43
    tieu_de(X, -1.2, "4. ĐÈN BÁO")
    for i, (g, ten, loai, mau) in enumerate([("GPIO18", "D1", "LED-GREEN", "#2DBE2D"), ("GPIO21", "D2", "LED-RED", "#E02020")]):
        y = -3.4 - i * 2.4
        nhan((X + 2.6, y), g, "left", 0.01)
        W(elm.Line().at((X + 2.6, y)).right(0.4))
        ghi(elm.Resistor().right(), f"R{8 + i}", "220R")
        ghi(elm.LED().right().fill(mau), ten, loai, loc="bottom")
        W(elm.Line().right(0.6))
        elm.Ground()

    # ================= 5. COI =================
    tieu_de(X, -9.4, "5. CÒI BÁO")
    nhan((X + 2.6, -14.8), "GPIO23", "left", 0.01)
    W(elm.Line().at((X + 2.6, -14.8)).right(0.4))
    ghi(elm.Resistor().right(), "R10", "1k")
    q1 = ghi(elm.BjtNpn(circle=True).anchor("base"), "Q1", "2N2222", loc="right")
    elm.Ground().at(q1.emitter)
    W(elm.Line().at(q1.collector).up(0.5))
    c = cham()
    ghi(elm.RBox(w=0.9, h=0.4).up(), "BZ1", "BUZZER", loc="bottom", ofst=0.2)
    t = cham()
    vdd("+5V")
    W(elm.Line().at(t.center).right(2.2))
    ghi(elm.Diode().down().reverse().toy(c.center), "D3", "1N4148", loc="bottom")
    W(elm.Line().left(2.2).to(c.center))

    # ================= 6. SERVO =================
    tieu_de(X, -18.2, "6. SERVO CỬA SỔ")
    sv = khoi(X + 4.2, -20.2, 3.0, 2.2, "", [("CTRL", "trai", 1.1), ("+", "tren", 1.5), ("−", "duoi", 1.5)])
    elm.Label().at((X + 9.0, -21.3)).label("M1\nMOTOR-PWMSERVO", fontsize=10, color=CHU, halign="left")
    nhan(sv["CTRL"], "GPIO13", "left", 0.4)
    W(elm.Line().at(sv["+"]).up(0.2)); vdd("+5V")
    W(elm.Line().at(sv["−"]).down(0.2)); elm.Ground()

    # ================= 7. L298 + QUAT =================
    tieu_de(X, -25.2, "7. QUẠT HÚT 12V QUA L298")
    l = khoi(X + 4.2, -28.0, 3.4, 3.6, "",
             [("ENA", "trai", 0.8), ("IN1", "trai", 1.8), ("IN2", "trai", 2.8), ("VS", "tren", 0.9), ("VSS", "tren", 2.5),
              ("GND", "duoi", 1.7), ("OUT1", "phai", 1.1), ("OUT2", "phai", 2.5)])
    for pin, g in (("ENA", "GPIO14"), ("IN1", "GPIO27"), ("IN2", "GPIO26")):
        nhan(l[pin], g, "left", 0.4)
    W(elm.Line().at(l["VS"]).up(0.3)); nhan(d.here, "+12V", "left", 0.4)
    elm.Label().at((X + 9.0, -28.0)).label("U2\nL298", fontsize=10, color=CHU, halign="left")
    W(elm.Line().at(l["VSS"]).up(0.3)); vdd("+5V")
    W(elm.Line().at(l["GND"]).down(0.2)); elm.Ground()
    xm = l["OUT1"][0] + 1.8
    W(elm.Line().at(l["OUT1"]).to((xm, l["OUT1"][1])))
    W(elm.Line().at(l["OUT2"]).to((xm, l["OUT2"][1])))
    ghi(elm.Motor().endpoints((xm, l["OUT1"][1]), (xm, l["OUT2"][1])), "M2", "MOTOR-DC 12V", loc="bottom", ofst=0.5)

    # ================= 8. RELAY + VAN =================
    tieu_de(X, -35.0, "8. VAN GAS: RELAY + ĐÈN 12V THAY VAN ĐIỆN TỪ")
    nhan((X + 2.6, -41.4), "GPIO16", "left", 0.01)
    W(elm.Line().at((X + 2.6, -41.4)).right(0.4))
    ghi(elm.Resistor().right(), "R11", "1k")
    q2 = ghi(elm.BjtNpn(circle=True).anchor("base"), "Q2", "2N2222", loc="right")
    elm.Ground().at(q2.emitter)
    W(elm.Line().at(q2.collector).up(0.5))
    c2 = cham()
    ghi(elm.Inductor2(loops=3).up(), "RL1", "RELAY 5V (cuộn)", loc="bottom", ofst=0.2)
    t2 = cham()
    vdd("+5V")
    W(elm.Line().at(t2.center).left(1.8))
    ghi(elm.Diode().down().reverse().toy(c2.center), "D4", "1N4007", loc="top")
    W(elm.Line().right(1.8).to(c2.center))
    xr = q2.collector[0] + 4.0
    nhan((xr, -36.6), "+12V", "right", 0.01)
    W(elm.Line().at((xr, -36.6)).down(0.4))
    ghi(elm.Switch().down(), "RL1", "COM → NO", loc="bottom", ofst=0.3)
    W(elm.Line().down(0.4))
    ghi(elm.Lamp().down(), "L1", "LAMP 12V (= van)", loc="bottom", ofst=0.3)
    elm.Ground()

    # Ghi chu
    elm.Label().at((1, -46.0)).label(
        "Ghi chú: nhãn cùng tên (GPIO34, +12V, ...) là cùng một dây: trong Proteus chọn Terminals Mode → DEFAULT rồi đặt tên giống nhau. +5V, +3.3V dùng terminal POWER, đất dùng GROUND.\n"
        "Relay kéo bằng Q2 nên GPIO16 mức CAO thì relay hút: khi mô phỏng sửa RELAY_KICH_MUC_THAP = false trong CauHinh.h (mạch thật dùng module relay kích mức thấp thì giữ true).\n"
        "Mở SW1 để giả lập mất điện lưới: D5, D6 tự chuyển nguồn +12V sang pin BAT1. Vặn RV1 để thay đổi nồng độ gas (ADC > 2000 là rò gas).",
        fontsize=10.5, color=CHU, halign="left")

# ===== Nen trang ve kieu Proteus =====
hinh = d.draw(show=False)
fig, ax = hinh.fig, hinh.ax
x0, x1 = ax.get_xlim(); y0, y1 = ax.get_ylim()
le = 1.2
X0, X1, Y0, Y1 = x0 - le, x1 + le, y0 - le - 1.2, y1 + le
ax.set_xlim(X0 - 1.5, X1 + 1.5); ax.set_ylim(Y0 - 1.5, Y1 + 1.5)
fig.set_facecolor(NGOAI)
ax.set_facecolor(NGOAI)
ax.add_patch(Rectangle((X0, Y0), X1 - X0, Y1 - Y0, facecolor=GIAY, edgecolor=KHUNG, linewidth=2.2, zorder=0))
import numpy as np
gx, gy = np.meshgrid(np.arange(np.ceil(X0), X1, 1.0), np.arange(np.ceil(Y0), Y1, 1.0))
ax.scatter(gx.ravel(), gy.ravel(), s=0.6, color=LUOI, zorder=0.5, linewidths=0)
for (x, y, w, h) in than_ic:
    ax.add_patch(Rectangle((x, y), w, h, facecolor=THAN, edgecolor="none", zorder=0.8))
W_IN = (X1 - X0 + 3) * 0.42
fig.set_size_inches(W_IN, W_IN * (Y1 - Y0 + 3) / (X1 - X0 + 3))
fig.savefig(os.path.join(RA, "so-do-mach-proteus.png"), dpi=150, facecolor=NGOAI)
print("Da ve: so-do-mach-proteus.png")
