"""Tao wokwi/diagram.json (so do mach cho Wokwi).
Chay: python3 wokwi/tao_diagram.py

Vi tri linh kien va duong day ghi bang toa do tuyet doi cho de chinh,
roi doi sang lenh "h.."/"v.." ma Wokwi dung de ve day.
"""
import json
import os

RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "diagram.json")

# Toa do chan cua tung loai linh kien (lay tu @wokwi/elements)
CHAN = {
    "wokwi-esp32-devkit-v1": {
        "VIN": (5, 158.5), "GND.2": (5, 149), "D13": (5, 139.5), "D14": (5, 120), "D32": (5, 72.2),
        "D34": (5, 53.1), "3V3": (101.3, 158.5), "GND.1": (101.3, 149), "RX2": (101.3, 110.8),
        "D18": (101.3, 81.7), "D21": (101.3, 62.9), "D23": (101.3, 24),
    },
    "wokwi-gas-sensor": {"AOUT": (137, 16.5), "DOUT": (137, 26.4), "GND": (137, 36.5), "VCC": (137, 46.2)},
    "wokwi-pushbutton": {"1.l": (0, 13), "2.l": (0, 32), "1.r": (67, 13), "2.r": (67, 32)},
    "wokwi-led": {"A": (25, 42), "C": (15, 42)},
    "wokwi-led-flip": {"A": (15, 42), "C": (25, 42)},
    "wokwi-resistor": {"1": (0, 5.65), "2": (58.8, 5.65)},
    "wokwi-buzzer": {"1": (27, 84), "2": (37, 84)},
    "wokwi-servo": {"GND": (0, 50), "V+": (0, 59.5), "PWM": (0, 69)},
    "wokwi-relay-module": {"VCC": (0, 15), "GND": (0, 29), "IN": (0, 43), "NC": (102, 15), "COM": (102, 33), "NO": (102, 51)},
}

PARTS = [
    # id, loai, left, top, thuoc tinh
    ("esp", "wokwi-esp32-devkit-v1", 0, 0, {}),
    ("gas", "wokwi-gas-sensor", -420, 36.6, {"ppm": "400"}),
    ("btnReset", "wokwi-pushbutton", -230, 59.2, {"color": "blue"}),
    ("ledQuat", "wokwi-led", -100, 78, {"color": "blue"}),
    ("r3", "wokwi-resistor", -65, 114.35, {"value": "220"}),
    ("servo", "wokwi-servo", 150, 240, {}),
    ("coi", "wokwi-buzzer", 300, -150, {"volume": "0.3"}),
    ("ledDo", "wokwi-led", 150, -32, {"color": "red", "flip": "1"}),
    ("r2", "wokwi-resistor", 185, 4.35, {"value": "220"}),
    ("ledXanh", "wokwi-led", 230, 28, {"color": "green", "flip": "1"}),
    ("r1", "wokwi-resistor", 265, 64.35, {"value": "220"}),
    ("relay", "wokwi-relay-module", 200, 143.5, {}),
    ("r4", "wokwi-resistor", 330, 188.85, {"value": "220"}),
    ("ledVan", "wokwi-led", 395, 152.5, {"color": "yellow", "flip": "1"}),
]

RAY = 460      # duong GND ben phai
DAY_GND = 225  # duong GND chay ngang phia duoi relay

# (chan dau, chan cuoi, mau, cac diem gay o giua)
DAY = [
    # --- Cam bien MQ-2 ---
    ("gas:AOUT", "esp:D34", "orange", []),
    ("gas:GND", "esp:GND.2", "black", [(-268, 73.1), (-268, 200), (-30, 200), (-30, 149)]),
    ("gas:VCC", "esp:VIN", "red", [(-276, 82.8), (-276, 210), (-20, 210), (-20, 158.5)]),
    # --- Nut RESET ---
    ("btnReset:1.r", "esp:D32", "cyan", []),
    ("btnReset:2.l", "esp:GND.2", "black", [(-268, 91.2), (-268, 200), (-30, 200), (-30, 149)]),
    # --- Quat (LED xanh duong thay quat, PWM tren GPIO14) ---
    ("esp:D14", "r3:2", "blue", []),
    ("r3:1", "ledQuat:A", "blue", []),
    ("ledQuat:C", "esp:GND.2", "black", [(-85, 200), (-30, 200), (-30, 149)]),
    # --- Servo cua so ---
    ("esp:D13", "servo:PWM", "orange", [(-40, 139.5), (-40, 309)]),
    ("servo:V+", "esp:VIN", "red", [(-20, 299.5), (-20, 158.5)]),
    ("servo:GND", "esp:GND.1", "black", [(120, 290), (120, 149)]),
    # --- Coi ---
    ("esp:D23", "coi:2", "purple", [(115, 24), (115, -50), (337, -50)]),
    ("coi:1", "esp:GND.1", "black", [(327, -58), (290, -58), (290, -165), (RAY, -165), (RAY, DAY_GND), (120, DAY_GND), (120, 149)]),
    # --- LED do / LED xanh ---
    ("esp:D21", "ledDo:A", "red", [(165, 62.9)]),
    ("ledDo:C", "r2:1", "black", []),
    ("r2:2", "esp:GND.1", "black", [(RAY, 10), (RAY, DAY_GND), (120, DAY_GND), (120, 149)]),
    ("esp:D18", "ledXanh:A", "green", [(245, 81.7)]),
    ("ledXanh:C", "r1:1", "black", []),
    ("r1:2", "esp:GND.1", "black", [(RAY, 70), (RAY, DAY_GND), (120, DAY_GND), (120, 149)]),
    # --- Relay + LED vang thay van gas ---
    ("esp:RX2", "relay:IN", "gold", [(180, 110.8), (180, 186.5)]),
    ("esp:3V3", "relay:VCC", "red", []),
    ("relay:GND", "esp:GND.1", "black", [(120, 172.5), (120, 149)]),
    ("relay:COM", "relay:VCC", "red", [(315, 176.5), (315, 133), (190, 133), (190, 158.5)]),
    ("relay:NO", "r4:1", "gold", []),
    ("r4:2", "ledVan:A", "gold", []),
    ("ledVan:C", "esp:GND.1", "black", [(420, DAY_GND), (120, DAY_GND), (120, 149)]),
]


def vi_tri(ten):
    pid, chan = ten.split(":", 1)
    p = next(x for x in PARTS if x[0] == pid)
    loai = p[1] + ("-flip" if p[4].get("flip") else "")
    dx, dy = CHAN[loai][chan]
    return (round(p[2] + dx, 2), round(p[3] + dy, 2))


def lenh(diem):
    """Doi day diem tuyet doi -> lenh h/v cua Wokwi."""
    ra = []
    for (x0, y0), (x1, y1) in zip(diem, diem[1:]):
        if abs(x1 - x0) > 0.01 and abs(y1 - y0) > 0.01:
            raise ValueError(f"Doan xien: {(x0, y0)} -> {(x1, y1)}")
        if abs(x1 - x0) > 0.01:
            ra.append(f"h{round(x1 - x0, 2):g}")
        elif abs(y1 - y0) > 0.01:
            ra.append(f"v{round(y1 - y0, 2):g}")
    return ra


def main():
    parts = []
    for pid, loai, left, top, attrs in PARTS:
        parts.append({"type": loai, "id": pid, "top": top, "left": left, "attrs": attrs})
    conns = [["esp:TX0", "$serialMonitor:RX", "", []], ["esp:RX0", "$serialMonitor:TX", "", []]]
    for a, b, mau, giua in DAY:
        A, B = vi_tri(a), vi_tri(b)
        diem = [A, *giua]
        # Doan cuoi phai thang hang voi chan dich
        cuoi = diem[-1]
        if abs(cuoi[0] - B[0]) > 0.01 and abs(cuoi[1] - B[1]) > 0.01:
            raise ValueError(f"{a} -> {b}: doan cuoi bi xien {cuoi} -> {B}")
        l = lenh(diem)
        conns.append([a, b, mau, l])
    so_do = {"version": 1, "author": "Nhom 27", "editor": "wokwi", "parts": parts,
             "connections": conns, "dependencies": {}}
    with open(RA, "w", encoding="utf-8") as f:
        json.dump(so_do, f, indent=2, ensure_ascii=False)
    print("Da tao", RA)


if __name__ == "__main__":
    main()
