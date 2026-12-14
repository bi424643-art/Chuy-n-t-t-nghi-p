"""Ve so do mach mo phong theo phong cach Proteus 8 (Schematic Capture):
nen kem luoi o, day noi xanh la, chan va vien linh kien do sam, than linh kien mau kaki,
terminal tam giac, ky hieu nguon mui ten xanh, LED hinh tron to mau.
Toa do pixel tren khung 2000 x 1300, truc y huong xuong.
Chay: python3 so_do_proteus.py  -> ../hinh/so-do-mach-proteus.png
"""
import math
import os
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle, Polygon, Wedge

RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "hinh")
plt.rcParams["font.family"] = "Liberation Sans"

NEN = "#E9E7DA"
LUOI_NHO = "#DAD7C8"
LUOI_LON = "#CBC8B6"
DAY = "#23692A"      # day noi, terminal, nguon, dat
DO = "#9B2226"       # chan + vien linh kien
THAN = "#D8D2B0"     # than linh kien
CHU = "#151515"
CHU_DO = "#9B2226"

fig = plt.figure(figsize=(20, 13), dpi=100)
ax = fig.add_axes([0, 0, 1, 1])
ax.set_xlim(0, 2000); ax.set_ylim(1300, 0); ax.axis("off")
fig.patch.set_facecolor(NEN)
ax.add_patch(Rectangle((0, 0), 2000, 1300, facecolor=NEN, edgecolor="none", zorder=0))
for g in range(0, 2001, 10):
    ax.plot([g, g], [0, 1300], color=LUOI_LON if g % 100 == 0 else LUOI_NHO, lw=0.7 if g % 100 == 0 else 0.4, zorder=0.5)
for g in range(0, 1301, 10):
    ax.plot([0, 2000], [g, g], color=LUOI_LON if g % 100 == 0 else LUOI_NHO, lw=0.7 if g % 100 == 0 else 0.4, zorder=0.5)


# ---------------- ham ve co ban ----------------
def L(*pts, c=DAY, lw=1.6, z=2, **kw):
    ax.plot([p[0] for p in pts], [p[1] for p in pts], color=c, lw=lw, zorder=z, solid_capstyle="butt", **kw)


def CH(*pts):
    """Chan linh kien (mau do)."""
    L(*pts, c=DO, lw=1.6, z=3)


def T(x, y, s, size=10, ha="left", va="center", c=CHU, **kw):
    ax.text(x, y, s, fontsize=size, ha=ha, va=va, color=c, zorder=7, **kw)


def ten_gt(x, y, ten, gt, ha="left"):
    """Ten linh kien chu lon, gia tri chu nho ben duoi (nhu Proteus)."""
    T(x, y - 9, ten, size=12.5, ha=ha)
    if gt:
        T(x, y + 10, gt, size=9, ha=ha)


def dot(x, y):
    ax.add_patch(Circle((x, y), 4.5, color=DAY, zorder=6))


def gnd(x, y, dai=18):
    L((x, y), (x, y + dai))
    L((x - 15, y + dai), (x + 15, y + dai)); L((x - 9, y + dai + 6), (x + 9, y + dai + 6)); L((x - 4, y + dai + 12), (x + 4, y + dai + 12))


def pwr(x, y, ten, dai=30):
    L((x, y), (x, y - dai))
    ax.add_patch(Polygon([(x - 8, y - dai), (x + 8, y - dai), (x, y - dai - 15)], closed=True,
                         facecolor="none", edgecolor=DAY, lw=1.6, zorder=4))
    T(x, y - dai - 26, ten, size=9.5, ha="center")


def term(x, y, ten, huong="phai", dai=0):
    """Terminal Proteus: tam giac ▷ tai (x,y). huong='phai': mui chi sang phai, chu ben trai."""
    s = 1 if huong == "phai" else -1
    ax.add_patch(Polygon([(x - s * 14, y - 7), (x - s * 14, y + 7), (x, y)], closed=True,
                         facecolor="none", edgecolor=DAY, lw=1.5, zorder=4))
    T(x - s * 20, y, ten, size=10, ha="right" if s == 1 else "left")


def nhan_mang(xp, y, xt, ten):
    """Day tu diem chan xp toi terminal dat tai xt."""
    L((xp, y), (xt, y))
    term(xt, y, ten, "phai" if xt < xp else "trai")


def xoay(pts, goc, x0, y0):
    a = math.radians(goc); ca, sa = math.cos(a), math.sin(a)
    return [(x0 + px * ca - py * sa, y0 + px * sa + py * ca) for px, py in pts]


def dien_tro_ngang(x, y, ten, gt, dai=80):
    xc = x + dai / 2
    CH((x, y), (xc - 22, y)); CH((xc + 22, y), (x + dai, y))
    ax.add_patch(Rectangle((xc - 22, y - 8), 44, 16, facecolor=THAN, edgecolor=DO, lw=1.4, zorder=4))
    T(xc, y - 26, ten, size=12.5, ha="center"); T(xc, y + 22, gt, size=9, ha="center")


def dien_tro_doc(x, y, ten, gt, dai=80, ben="phai"):
    yc = y + dai / 2
    CH((x, y), (x, yc - 22)); CH((x, yc + 22), (x, y + dai))
    ax.add_patch(Rectangle((x - 8, yc - 22), 16, 44, facecolor=THAN, edgecolor=DO, lw=1.4, zorder=4))
    if ben == "phai":
        ten_gt(x + 16, yc, ten, gt)
    else:
        ten_gt(x - 16, yc, ten, gt, ha="right")


def tu_doc(x, y, ten, gt, dai=70, phan_cuc=False, ben="phai"):
    yc = y + dai / 2
    CH((x, y), (x, yc - 5)); CH((x, yc + 5), (x, y + dai))
    if phan_cuc:
        ax.add_patch(Rectangle((x - 17, yc - 10), 34, 6, facecolor=THAN, edgecolor=DO, lw=1.3, zorder=4))
        ax.add_patch(Rectangle((x - 17, yc + 4), 34, 6, facecolor=DO, edgecolor=DO, lw=1.3, zorder=4, hatch="////"))
        T(x - 24, yc - 16, "+", size=11, c=DO, ha="center")
    else:
        L((x - 17, yc - 5), (x + 17, yc - 5), c=DO, lw=2, z=4); L((x - 17, yc + 5), (x + 17, yc + 5), c=DO, lw=2, z=4)
    if ben == "phai":
        ten_gt(x + 24, yc, ten, gt)
    else:
        ten_gt(x - 30, yc, ten, gt, ha="right")


def diode(x, y, goc, dai=70):
    """Diode, anode tai (x,y), cathode theo huong goc."""
    g = (dai - 24) / 2
    CH(*xoay([(0, 0), (g, 0)], goc, x, y)); CH(*xoay([(g + 24, 0), (dai, 0)], goc, x, y))
    ax.add_patch(Polygon(xoay([(g, -11), (g, 11), (g + 22, 0)], goc, x, y), closed=True,
                         facecolor=THAN, edgecolor=DO, lw=1.4, zorder=4))
    L(*xoay([(g + 22, -11), (g + 22, 11)], goc, x, y), c=DO, lw=1.8, z=4)


def led(x, y, ten, loai, mau):
    """LED nam ngang dai 80, anode tai (x,y)."""
    xc = x + 40
    CH((x, y), (xc - 18, y)); CH((xc + 18, y), (x + 80, y))
    ax.add_patch(Circle((xc, y), 18, facecolor=mau, edgecolor=DO, lw=1.6, zorder=4))
    ax.add_patch(Polygon([(xc - 8, y - 9), (xc - 8, y + 9), (xc + 7, y)], closed=True, facecolor="none", edgecolor=DO, lw=1.4, zorder=5))
    L((xc + 7, y - 9), (xc + 7, y + 9), c=DO, lw=1.6, z=5)
    T(xc, y - 32, ten, size=12.5, ha="center"); T(xc, y + 30, loai, size=9, ha="center")


def cong_tac(x, y, ten, gt):
    CH((x, y), (x + 22, y)); CH((x + 58, y), (x + 80, y))
    for cx in (x + 25, x + 55):
        ax.add_patch(Circle((cx, y), 3.5, facecolor=NEN, edgecolor=DO, lw=1.3, zorder=5))
    L((x + 27, y - 2), (x + 54, y - 18), c=DO, lw=1.6, z=4)
    T(x + 40, y - 46, ten, size=12.5, ha="center"); T(x + 40, y - 30, gt, size=9, ha="center")


def nut_nhan_doc(x, y, ten, gt):
    CH((x, y), (x, y + 22)); CH((x, y + 58), (x, y + 80))
    for cy in (y + 25, y + 55):
        ax.add_patch(Circle((x, cy), 3.5, facecolor=NEN, edgecolor=DO, lw=1.3, zorder=5))
    L((x + 12, y + 16), (x + 12, y + 64), c=DO, lw=1.8, z=4)
    L((x + 12, y + 40), (x + 26, y + 40), c=DO, lw=1.6, z=4)
    L((x + 26, y + 32), (x + 26, y + 48), c=DO, lw=1.8, z=4)
    ten_gt(x + 36, y + 40, ten, gt)


def pin_acquy(x, y, ten, gt):
    CH((x, y), (x, y + 26)); CH((x, y + 54), (x, y + 80))
    for yy, w in ((26, 18), (33, 10), (47, 18), (54, 10)):
        L((x - w, y + yy), (x + w, y + yy), c=DO, lw=2, z=4)
    T(x + 22, y + 18, "+", size=11, c=DO)
    ten_gt(x - 26, y + 40, ten, gt, ha="right")


def bien_tro(x, y, ten, gt):
    dien_tro_doc(x, y, ten, gt, ben="trai")
    yc = y + 40
    CH((x + 40, yc), (x + 22, yc))
    ax.add_patch(Polygon([(x + 22, yc - 6), (x + 22, yc + 6), (x + 9, yc)], closed=True, facecolor=DO, edgecolor=DO, zorder=5))
    return (x + 40, yc)


def npn(bx, by, ten, gt):
    CH((bx, by), (bx + 26, by))
    ax.add_patch(Rectangle((bx + 26, by - 20), 7, 40, facecolor=THAN, edgecolor=DO, lw=1.3, zorder=4))
    CH((bx + 33, by - 8), (bx + 50, by - 24)); CH((bx + 50, by - 24), (bx + 50, by - 42))
    CH((bx + 33, by + 8), (bx + 50, by + 24)); CH((bx + 50, by + 24), (bx + 50, by + 42))
    ax.add_patch(Polygon([(bx + 50, by + 24), (bx + 38, by + 22), (bx + 46, by + 13)], closed=True, facecolor=THAN, edgecolor=DO, lw=1.2, zorder=5))
    ten_gt(bx + 60, by, ten, gt)
    return (bx + 50, by - 42), (bx + 50, by + 42)


def coi(x, y_tren, y_duoi, ten):
    """Coi BUZZER kieu Proteus (vom ban nguyet) noi giua 2 nut doc tai x."""
    ym = (y_tren + y_duoi) / 2
    L((x, y_tren), (x, ym - 18)); L((x, y_duoi), (x, ym + 18))
    CH((x, ym - 18), (x - 34, ym - 18)); CH((x, ym + 18), (x - 34, ym + 18))
    ax.add_patch(Rectangle((x - 44, ym - 30), 10, 60, facecolor=THAN, edgecolor=DO, lw=1.3, zorder=4))
    ax.add_patch(Wedge((x - 44, ym), 30, 90, 270, facecolor=THAN, edgecolor=DO, lw=1.3, zorder=4))
    T(x - 48, ym - 46, ten, size=12.5, ha="center")


def quat(x, y, ten):
    ax.add_patch(Circle((x, y), 42, facecolor="#E2DDDA", edgecolor=DO, lw=1.8, zorder=4))
    ax.add_patch(Circle((x, y), 12, facecolor="none", edgecolor=DO, lw=1.6, zorder=5))
    ax.add_patch(Circle((x, y), 5, facecolor="none", edgecolor=DO, lw=1.3, zorder=5))
    for a in (30, 210):
        ax.add_patch(Wedge((x, y), 28, a, a + 60, width=1.5, color=DO, zorder=5))
        ax.add_patch(Wedge((x, y), 20, a + 5, a + 55, width=1.2, color=DO, zorder=5))
    CH((x, y - 42), (x, y - 60)); CH((x, y + 42), (x, y + 60))
    T(x + 54, y, ten, size=13)


def den(x, y, ten, gt):
    ax.add_patch(Circle((x, y), 20, facecolor=THAN, edgecolor=DO, lw=1.6, zorder=4))
    k = 13
    L((x - k, y - k), (x + k, y + k), c=DO, z=5); L((x - k, y + k), (x + k, y - k), c=DO, z=5)
    ten_gt(x + 30, y, ten, gt)


def khoi(x, y, w, h, ten, loai, chan, giua=None, dai=36, ten_o_duoi=False, ten_phai=False):
    """Chip/module: than kaki vien do, chan do co so chan. chan: (canh, vi_tri, ten_chan, so)."""
    ax.add_patch(Rectangle((x, y), w, h, facecolor=THAN, edgecolor=DO, lw=1.8, zorder=4))
    if ten_phai:
        T(x + w + 14, y + 12, ten, size=13); T(x + w + 14, y + 34, loai, size=9.5)
    elif ten_o_duoi:
        T(x + w + 6, y - 16, ten, size=13); T(x + w - 40, y + h + 34, loai, size=9.5)
    else:
        T(x, y - 34, ten, size=13, va="bottom"); T(x, y - 12, loai, size=9.5, va="bottom")
    if giua:
        T(x + w / 2, y + h / 2, giua, size=9.5, ha="center")
    out = {}
    for canh, vt, tc, so in chan:
        if canh == "trai":
            p0, p1 = (x, y + vt), (x - dai, y + vt); T(x + 8, y + vt, tc, size=10)
            if so: T(x - 10, y + vt - 9, str(so), size=8.5, ha="right")
        elif canh == "phai":
            p0, p1 = (x + w, y + vt), (x + w + dai, y + vt); T(x + w - 8, y + vt, tc, size=10, ha="right")
            if so: T(x + w + 10, y + vt - 9, str(so), size=8.5)
        elif canh == "tren":
            p0, p1 = (x + vt, y), (x + vt, y - dai); T(x + vt, y + 14, tc, size=10, ha="center")
            if so: T(x + vt + 6, y - 14, str(so), size=8.5)
        else:
            p0, p1 = (x + vt, y + h), (x + vt, y + h + dai); T(x + vt, y + h - 14, tc, size=10, ha="center")
            if so: T(x + vt + 6, y + h + 14, str(so), size=8.5)
        CH(p0, p1)
        out[(canh, tc)] = p1
    return out


# =============================== U1 ESP32 ===============================
trai = ["EN", "VP", "VN", "D34", "D35", "D32", "D33", "D25", "D26", "D27", "D14", "D12", "D13", "GND", "VIN"]
phai = ["D23", "D22", "TX0", "RX0", "D21", "D19", "D18", "D5", "TX2", "RX2", "D4", "D2", "D15", "GND", "3V3"]
ch = [("trai", 30 + 30 * i, n, i + 1) for i, n in enumerate(trai)] + [("phai", 30 + 30 * i, n, 30 - i) for i, n in enumerate(phai)]
u1 = khoi(900, 330, 230, 480, "U1", "ESP32 DEVKIT V1", ch, giua="ESP32-WROOM-32")
P = lambda canh, n: u1[(canh, n)]
for n, nm in (("VN", "AP_PIN"), ("D34", "GAS_AO"), ("D35", "DIEN_LUOI"), ("D32", "NUT_RESET"),
              ("D26", "IN2"), ("D27", "IN1"), ("D14", "ENA"), ("D13", "SERVO")):
    nhan_mang(P("trai", n)[0], P("trai", n)[1], 800, nm)
for n, nm in (("GND", "GND"), ("VIN", "+5V")):
    nhan_mang(P("trai", n)[0], P("trai", n)[1], 800, nm)
for n, nm in (("D23", "COI"), ("D21", "LED_DO"), ("D18", "LED_XANH"), ("RX2", "RELAY")):
    nhan_mang(P("phai", n)[0], P("phai", n)[1], 1230, nm)
nhan_mang(P("phai", "GND")[0], P("phai", "GND")[1], 1200, "GND")
x, y = P("phai", "3V3"); L((x, y), (1300, y)); pwr(1300, y, "+3V3", dai=22)

# =============================== CAM BIEN MQ-2 ===============================
def module_mq2(x, y, w=110, h=150):
    """Module MQ-2 ve theo hinh mo phong trong thu vien Proteus: bo mach xanh, dau do luoi, 4 chan duoi."""
    ax.add_patch(Rectangle((x, y), w, h, facecolor="#1F4E9E", edgecolor="#13306A", lw=2, zorder=4))
    for cx in (x + 9, x + w - 9):
        ax.add_patch(Circle((cx, y + 9), 4.5, facecolor="#C9A227", edgecolor="#2A2A2A", lw=1, zorder=5))
    xc, yc = x + w / 2, y + 45
    ax.add_patch(Circle((xc, yc), 31, facecolor="#7A4A22", edgecolor="#3A2210", lw=1.5, zorder=5))
    ax.add_patch(Circle((xc, yc), 24, facecolor="#9C9C9C", edgecolor="#555555", lw=1, zorder=6))
    for i in range(-20, 21, 5):
        for j in range(-20, 21, 5):
            if i * i + j * j < 22 * 22:
                ax.add_patch(Circle((xc + i, yc + j), 1.1, color="#6A6A6A", zorder=7))
    T(xc, y + 90, "MQ-2", size=10, ha="center", c="white", fontweight="bold")
    ax.add_patch(Rectangle((xc - 16, y + 100), 32, 14, facecolor="#1A1A1A", edgecolor="#000", zorder=5))
    T(xc, y + 107, "LM393", size=4.5, ha="center", c="#DDDDDD")
    ax.add_patch(Circle((x + 16, y + 107), 8, facecolor="#E8E8E8", edgecolor="#2A2A2A", zorder=5))
    chan = {}
    for k, nm in enumerate(("VCC", "GND", "D0", "A0")):
        px = x + 17 + k * (w - 34) / 3
        T(px, y + h - 22, nm, size=5.5, ha="center", c="white")
        ax.add_patch(Circle((px, y + h - 7), 4.5, facecolor="#D4AF37", edgecolor="#6A5210", lw=1, zorder=6))
        CH((px, y + h), (px, y + h + 30))
        chan[nm] = (px, y + h + 30)
    T(x - 12, y + 10, "U4", size=13, ha="right"); T(x - 12, y + 30, "MQ-2", size=9.5, ha="right")
    return chan


mq = module_mq2(200, 20)
y = mq["VCC"][1] + 25
L(mq["VCC"], (mq["VCC"][0], y), (130, y));
pwr(130, y, "+5V")
gnd(mq["GND"][0], mq["GND"][1], dai=12)
CH(mq["D0"], (mq["D0"][0], mq["D0"][1] + 8))
T(mq["D0"][0] + 4, mq["D0"][1] + 18, "NC", size=8, c=CHU_DO)
xa = mq["A0"][0]
L(mq["A0"], (xa, y), (360, y)); dien_tro_ngang(360, y, "R_DIV1", "10k")
n1 = (480, y); L((440, y), n1); dot(*n1)
dien_tro_doc(480, y, "R_DIV2", "20k", dai=70); gnd(480, y + 70, dai=10)
n2 = (600, y); L(n1, n2); dot(*n2)
tu_doc(600, y, "C_FILT", "100nF", dai=60); gnd(600, y + 60, dai=10)
L(n2, (740, y)); term(740, y, "GAS_AO", "trai")

# =============================== NGUON 12V + GIAM SAT ===============================
j1 = khoi(70, 380, 110, 90, "J1", "DC 12V", [("phai", 25, "+", 1), ("phai", 65, "−", 2)])
x, y = j1[("phai", "−")]; L((x, y), (230, y)); gnd(230, y)
x, y = j1[("phai", "+")]
L((x, y), (240, y)); cong_tac(240, y, "SW1", "SW-SPST")
a = (370, y); L((320, y), a); dot(*a)
L(a, (400, y)); diode(400, y, 0); T(435, y - 30, "D5", size=12.5, ha="center"); T(435, y + 24, "1N4007", size=9, ha="center")
k = (530, y); L((470, y), k); dot(*k); pwr(530, y, "+12V")
dien_tro_doc(370, y, "R3", "47k")
m = (370, y + 100); L((370, y + 80), m); dot(*m)
dien_tro_doc(370, m[1], "R4", "10k"); gnd(370, m[1] + 80)
L(m, (530, m[1])); term(530, m[1], "DIEN_LUOI", "trai")

pin_acquy(130, 700, "BAT1", "12V")
gnd(130, 780)
L((130, 700), (130, 670), (370, 670))
p = (370, 670); dot(*p)
L(p, (400, 670)); diode(400, 670, 0); T(435, 640, "D6", size=12.5, ha="center"); T(435, 694, "1N4007", size=9, ha="center")
k2 = (530, 670); L((470, 670), k2); dot(*k2); pwr(530, 670, "+12V")
dien_tro_doc(370, 670, "R5", "47k")
q = (370, 770); L((370, 750), q); dot(*q)
dien_tro_doc(370, q[1], "R6", "10k"); gnd(370, q[1] + 80)
L(q, (530, q[1])); term(530, q[1], "AP_PIN", "trai")

# =============================== NUT RESET ===============================
pwr(330, 1010, "+3V3")
dien_tro_doc(330, 1010, "R7", "10k", ben="trai")
r = (330, 1110); L((330, 1090), r); dot(*r)
L(r, (200, r[1])); term(200, r[1], "NUT_RESET", "phai")
L(r, (450, r[1]))
nut_nhan_doc(450, r[1], "RESET", "BUTTON"); gnd(450, r[1] + 80)

# =============================== LM2596 (12V -> 5V) ===============================
u2 = khoi(760, 1080, 160, 120, "U2", "LM2596", [("trai", 30, "IN+", 1), ("trai", 90, "IN−", 2),
                                                 ("phai", 30, "OUT+", 3), ("phai", 90, "OUT−", 4)], giua="DC-DC")
x, y = u2[("trai", "IN+")]; L((x, y), (630, y)); dot(680, y); pwr(680, y, "+12V")
tu_doc(630, y, "C1", "470uF", dai=70, phan_cuc=True, ben="trai"); gnd(630, y + 70)
x, y = u2[("trai", "IN−")]; L((x, y), (700, y)); gnd(700, y, dai=12)
x, y = u2[("phai", "OUT+")]; L((x, y), (1060, y)); pwr(1060, y, "+5V")
dot(1010, y); tu_doc(1010, y, "C2", "100uF", dai=70, phan_cuc=True); gnd(1010, y + 70)
x, y = u2[("phai", "OUT−")]; L((x, y), (962, y)); gnd(962, y)

# =============================== LED ===============================
for i, (nm, ten, loai, mau) in enumerate([("LED_XANH", "D1", "LED-GREEN", "#1F5E1F"), ("LED_DO", "D2", "LED-RED", "#6E1414")]):
    y = 120 + i * 120
    term(1360, y, nm, "phai"); L((1360, y), (1380, y))
    dien_tro_ngang(1380, y, f"R{8 + i}", "220")
    L((1460, y), (1490, y)); led(1490, y, ten, loai, mau)
    L((1570, y), (1620, y), (1620, y + 30)); gnd(1620, y + 30)

# =============================== COI ===============================
yb = 390
term(1680, yb, "COI", "phai"); L((1680, yb), (1700, yb))
dien_tro_ngang(1700, yb, "R10", "1k")
c, e = npn(1780, yb, "Q1", "2N2222")
gnd(e[0], e[1])
cn = (c[0], c[1] - 20); L(c, cn); dot(*cn)
tn = (c[0], cn[1] - 140); dot(*tn); pwr(tn[0], tn[1], "+5V")
coi(c[0], tn[1], cn[1], "BZ1")
L(tn, (c[0] + 80, tn[1]), (c[0] + 80, tn[1] + 35)); L(cn, (c[0] + 80, cn[1]), (c[0] + 80, cn[1] - 35))
diode(c[0] + 80, cn[1] - 35, -90, dai=70)
T(c[0] + 96, (cn[1] + tn[1]) / 2 - 10, "D3", size=12.5); T(c[0] + 96, (cn[1] + tn[1]) / 2 + 10, "1N4148", size=9)

# =============================== SERVO ===============================
sv = khoi(1440, 520, 140, 100, "M1", "MOTOR-PWMSERVO", [("trai", 50, "CTRL", 2), ("tren", 70, "+", 1), ("duoi", 70, "−", 3)], ten_phai=True)
x, y = sv[("trai", "CTRL")]; L((x, y), (1370, y)); term(1370, y, "SERVO", "phai")
x, y = sv[("tren", "+")]; pwr(x, y, "+5V", dai=10)
x, y = sv[("duoi", "−")]; gnd(x, y, dai=8)

# =============================== L298 + QUAT ===============================
l298 = khoi(1440, 800, 200, 200, "U3", "L298",
            [("trai", 40, "ENA", 6), ("trai", 80, "IN1", 5), ("trai", 120, "IN2", 7),
             ("tren", 50, "VS", 4), ("tren", 150, "VCC", 9), ("duoi", 100, "GND", 8),
             ("phai", 60, "OUT1", 2), ("phai", 140, "OUT2", 3)], dai=36)
for pn, nm in (("ENA", "ENA"), ("IN1", "IN1"), ("IN2", "IN2")):
    x, y = l298[("trai", pn)]; L((x, y), (1370, y)); term(1370, y, nm, "phai")
x, y = l298[("tren", "VS")]; pwr(x, y, "+12V", dai=12)
x, y = l298[("tren", "VCC")]; pwr(x, y, "+5V", dai=12)
x, y = l298[("duoi", "GND")]; gnd(x, y, dai=10)
fx, fy = 1790, 900
L(l298[("phai", "OUT1")], (fx - 40, l298[("phai", "OUT1")][1]), (fx - 40, fy - 80), (fx, fy - 80), (fx, fy - 60))
L(l298[("phai", "OUT2")], (fx - 40, l298[("phai", "OUT2")][1]), (fx - 40, fy + 80), (fx, fy + 80), (fx, fy + 60))
quat(fx, fy, "FAN-DC")

# =============================== RELAY + VAN ===============================
yr = 1230
term(1090, yr, "RELAY", "phai"); L((1090, yr), (1110, yr))
dien_tro_ngang(1110, yr, "R11", "1k")
c2, e2 = npn(1190, yr, "Q2", "2N2222")
gnd(e2[0], e2[1], dai=10)
cn2 = (c2[0], c2[1] - 15); L(c2, cn2); dot(*cn2)
# cuon relay
cx = c2[0]
CH(cn2, (cx, cn2[1] - 20))
ax.add_patch(Rectangle((cx - 12, cn2[1] - 70), 24, 50, facecolor=THAN, edgecolor=DO, lw=1.4, zorder=4))
L((cx - 12, cn2[1] - 20), (cx + 12, cn2[1] - 70), c=DO, lw=1.2, z=5)
tn2 = (cx, cn2[1] - 90); CH((cx, cn2[1] - 70), tn2); dot(*tn2); pwr(cx, tn2[1], "+5V", dai=20)
L(tn2, (cx - 70, tn2[1]), (cx - 70, tn2[1] + 10)); L(cn2, (cx - 70, cn2[1]), (cx - 70, cn2[1] - 10))
diode(cx - 70, cn2[1] - 10, -90, dai=70)
T(cx - 84, (cn2[1] + tn2[1]) / 2 - 10, "D4", size=12.5, ha="right"); T(cx - 84, (cn2[1] + tn2[1]) / 2 + 10, "1N4007", size=9, ha="right")
# tiep diem
xs = cx + 120; y0 = tn2[1] - 10
pwr(xs, y0, "+12V", dai=12)
CH((xs, y0), (xs, y0 + 20))
ax.add_patch(Circle((xs, y0 + 23), 3.5, facecolor=NEN, edgecolor=DO, lw=1.3, zorder=5))
ax.add_patch(Circle((xs, y0 + 60), 3.5, facecolor=NEN, edgecolor=DO, lw=1.3, zorder=5))
L((xs - 2, y0 + 26), (xs + 16, y0 + 56), c=DO, lw=1.6, z=4)
L((cx + 12, cn2[1] - 45), (xs + 8, cn2[1] - 45), c=DO, lw=1, z=4, ls=(0, (5, 4)))
T(cx + 20, tn2[1] - 50, "RL1", size=12.5); T(cx + 20, tn2[1] - 32, "RELAY 5V", size=9)
CH((xs, y0 + 63), (xs, y0 + 80)); L((xs, y0 + 80), (xs, y0 + 92))
den(xs, y0 + 112, "L1", "LAMP 12V")
L((xs, y0 + 132), (xs, y0 + 150)); gnd(xs, y0 + 150, dai=10)

fig.savefig(os.path.join(RA, "so-do-mach-proteus.png"), dpi=150, facecolor=NEN)
print("Da ve: so-do-mach-proteus.png")
