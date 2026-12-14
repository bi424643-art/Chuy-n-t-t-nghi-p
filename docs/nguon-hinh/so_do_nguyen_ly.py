"""Ve so do nguyen ly tung khoi mach bang schemdraw.
Chay: python3 so_do_nguyen_ly.py  (can: pip install schemdraw matplotlib)
Anh xuat ra ../hinh/nguyen-ly-*.png
"""
import os
import matplotlib
matplotlib.use("Agg")
import schemdraw
import schemdraw.elements as elm

RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "hinh")
schemdraw.config(font="DejaVu Sans", fontsize=12, lw=1.6)
CAM = "#E8590C"
XAM = "#52606D"


def luu(d, ten):
    d.save(os.path.join(RA, f"nguyen-ly-{ten}.png"), dpi=200, transparent=False)


def hop(chan, nhan, rong=4.0, cao=3.0, mau="black"):
    """Khoi chu nhat (module) voi chan dat theo canh; nhan nam tren dinh khoi."""
    ic = elm.Ic(pins=[elm.IcPin(name=n, side=s, slot=sl) for n, s, sl in chan],
                size=(rong, cao), pinspacing=0.9).color(mau)
    ic.label(nhan, loc="top", fontsize=13, color=mau)
    return ic


# 1) Khoi cam bien MQ-2 + cau chia ap + loc RC
with schemdraw.Drawing(show=False) as d:
    d.config(unit=2.5)
    mq = hop([("VCC", "right", "3/3"), ("AO", "right", "2/3"), ("GND", "right", "1/3")], "MODULE MQ-2", 3.2, 2.6)
    elm.Line().right(1.0).at(mq.VCC)
    elm.Vdd().label("+5V")
    elm.Line().right(1.0).at(mq.GND)
    elm.Ground()
    elm.Line().right(0.8).at(mq.AO)
    elm.Resistor().right().label("R1  10 kΩ")
    nut = elm.Dot()
    elm.Line().right(1.6)
    nut2 = elm.Dot()
    elm.Line().right(1.4).color(CAM)
    elm.Dot(open=True).label("GPIO34", loc="right", color=CAM)
    elm.Resistor().down().at(nut.end).label("R2\n20 kΩ", loc="bottom")
    elm.Ground()
    elm.Capacitor().down().at(nut2.end).label("C1\n100 nF", loc="bottom")
    elm.Ground()
    elm.Label().at((nut.end[0] + 0.8, nut.end[1] - 3.7)).label("V(GPIO34) = ⅔ · V(AO) ≤ 3,3 V", fontsize=11, color=XAM)
    luu(d, "cam-bien")

# 2) Khoi LED trang thai + coi bao
with schemdraw.Drawing(show=False) as d:
    d.config(unit=2.2)
    for i, (gpio, mau, ten) in enumerate([("GPIO18", "green", "XANH"), ("GPIO21", "red", "ĐỎ")]):
        elm.Dot(open=True).at((0, -i * 1.7)).label(gpio, loc="left")
        elm.Resistor().right().label("220 Ω")
        elm.LED().right().fill(mau).label(ten, loc="bottom")
        elm.Line().right(0.4)
        elm.Ground()
    x0 = 9.5
    elm.Dot(open=True).at((x0, -2.6)).label("GPIO23", loc="left")
    elm.Resistor().right().label("1 kΩ")
    q = elm.BjtNpn(circle=True).anchor("base").label("S8050", loc="right")
    elm.Ground().at(q.emitter)
    elm.Line().up(0.6).at(q.collector)
    duoi = elm.Dot()
    elm.RBox().up().label("CÒI 5V", loc="top")
    tren = elm.Dot()
    elm.Vdd().label("+5V")
    elm.Line().right(1.6).at(duoi.end)
    elm.Diode().up().reverse().label("1N4148", loc="bottom")
    elm.Line().left(1.6).to(tren.end)
    luu(d, "led-coi")

# 3) Khoi relay + van dien tu gas (phan mo rong)
with schemdraw.Drawing(show=False) as d:
    d.config(unit=2.4)
    rl = hop([("IN", "left", "3/3"), ("VCC", "left", "2/3"), ("GND", "left", "1/3"),
              ("COM", "right", "3/3"), ("NO", "right", "2/3"), ("NC", "right", "1/3")],
             "MODULE RELAY 5V", 3.4, 2.6, CAM)
    elm.Line().left(2.2).at(rl.IN)
    elm.Dot(open=True).label("GPIO16", loc="left", color=CAM)
    elm.Line().left(1.0).at(rl.VCC)
    elm.Dot(open=True).label("+5V", loc="left")
    elm.Line().left(1.0).at(rl.GND)
    elm.Ground()
    elm.Line().right(1.4).at(rl.COM)
    elm.Vdd().label("+12V (UPS)")
    elm.Line().right(1.4).at(rl.NO)
    a = elm.Dot()
    elm.Line().right(2.6)
    b = elm.Dot()
    elm.Inductor2().down().at(a.end).color(CAM)
    g = elm.Dot()
    elm.Ground()
    elm.Label().at((a.end[0] + 1.3, g.end[1] - 1.1)).label("Cuộn van điện từ gas 12V (thường đóng)", color=CAM, fontsize=12)
    elm.Diode().down().at(b.end).reverse().label("1N4007", loc="bottom")
    elm.Line().left(2.6).to(g.end)
    luu(d, "van-gas")

# 4) Khoi nguon du phong + mach do dien luoi (phan mo rong)
with schemdraw.Drawing(show=False) as d:
    d.config(unit=2.2)
    ad = hop([("+", "right", "2/2"), ("–", "right", "1/2")], "ADAPTER 12V-2A", 2.8, 2.0, CAM)
    elm.Line().right(0.5).at(ad["–"])
    elm.Ground()
    elm.Line().right(1.6).at(ad["+"])
    dmain = elm.Dot()
    elm.Line().right(1.4)
    up = hop([("IN", "left", "2/2"), ("BAT+", "bottom", "1/1"), ("OUT", "right", "2/2")], "MẠCH UPS 12V", 3.0, 2.0, CAM).anchor("IN")
    elm.Battery().down().at(up["BAT+"]).label("3 × 18650\n(3S, 12,6 V)", loc="bottom").color(CAM)
    elm.Ground()
    elm.Line().right(1.6).at(up.OUT)
    d12 = elm.Dot()
    elm.Line().right(1.6)
    bk = hop([("IN", "left", "1/1"), ("OUT", "right", "1/1")], "LM2596 (hạ áp)", 2.6, 1.6).anchor("IN")
    elm.Line().right(1.2).at(bk.OUT)
    elm.Dot(open=True).label("+5V → ESP32,\nservo, còi, relay", loc="right")
    elm.Line().down(2.4).at(d12.end)
    elm.Dot(open=True).label("+12V → L298N, van gas", loc="right")
    # Cau chia do dien luoi
    elm.Line().down(1.2).at(dmain.end)
    elm.Resistor().down().label("47 kΩ", loc="bottom")
    m1 = elm.Dot()
    elm.Line().left(1.0).color(CAM)
    elm.Dot(open=True).label("GPIO35", loc="left", color=CAM)
    elm.Resistor().down().at(m1.end).label("10 kΩ", loc="bottom")
    elm.Ground()
    elm.Label().at((up.OUT[0] + 4.5, up.OUT[1] - 5.6)).label(
        "Đo pin: (+) pin → 47 kΩ → GPIO39, 10 kΩ xuống GND (mạch tương tự)", fontsize=11, color=XAM)
    luu(d, "nguon-ups")

# 5) Khoi L298N + quat hut
with schemdraw.Drawing(show=False) as d:
    d.config(unit=2.3)
    l = hop([("ENA", "left", "3/3"), ("IN1", "left", "2/3"), ("IN2", "left", "1/3"),
             ("+12V", "right", "4/4"), ("OUT1", "right", "3/4"), ("OUT2", "right", "2/4"), ("GND", "right", "1/4")],
            "MODULE L298N", 3.4, 3.4)
    for p, g in (("ENA", "GPIO14 (PWM)"), ("IN1", "GPIO27"), ("IN2", "GPIO26")):
        elm.Line().left(1.2).at(l[p])
        elm.Dot(open=True).label(g, loc="left")
    elm.Line().right(6.0).at(l["+12V"])
    v = elm.Dot()
    elm.Vdd().label("+12V (UPS)")
    elm.Capacitor(polar=True).down().at(v.end).label("470 µF", loc="bottom")
    elm.Ground()
    x = l.OUT1[0] + 1.6
    elm.Line().at(l.OUT1).to((x, l.OUT1[1]))
    elm.Line().at(l.OUT2).to((x, l.OUT2[1]))
    elm.Motor().endpoints((x, l.OUT1[1]), (x, l.OUT2[1])).label("QUẠT 12V", loc="bottom", ofst=0.5)
    elm.Line().right(0.8).at(l.GND)
    elm.Ground()
    luu(d, "quat-l298n")

# 6) Nut RESET (GPIO32)
with schemdraw.Drawing(show=False) as d:
    d.config(unit=2.2)
    elm.Dot(open=True).at((0, 0)).label("GPIO32", loc="left", color=CAM)
    elm.Line().right(2.0).color(CAM)
    n = elm.Dot()
    elm.Resistor().up().at(n.end).label("10 kΩ", loc="bottom")
    elm.Vdd().label("+3,3V")
    elm.Line().right(1.6).at(n.end)
    elm.Button().down().label("NÚT RESET", loc="bottom", ofst=0.3, color=CAM)
    elm.Ground()
    elm.Label().at((1.8, -4.6)).label(
        "10 kΩ kéo lên: vẽ trên Proteus.\nMạch thật dùng INPUT_PULLUP bên trong ESP32, không cần.",
        fontsize=10.5, color=XAM)
    luu(d, "nut-nhan")

print("Da ve xong:", sorted(f for f in os.listdir(RA) if f.startswith("nguyen-ly")))
