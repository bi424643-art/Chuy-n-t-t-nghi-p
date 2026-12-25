"""Gop code firmware thanh 1 file sketch.ino de dan vao Wokwi (wokwi.com).
Chay: python3 wokwi/tao_sketch.py   -> tao wokwi/sketch.ino

Khac biet so voi mach that (chi trong ban Wokwi):
  - Wi-Fi dung mang ao "Wokwi-GUEST" cua Wokwi.
  - Coi piezo cua Wokwi can xung moi keu -> datCoi() phat tone 2 kHz.
  - Relay giu kieu kich muc thap (mach that de jumper H, kich muc cao).
  - Thoi gian lam nong MQ-2 rut con 10 s cho do phai cho.
"""
import os
import re

GOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "firmware", "BaoGasESP32")
RA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sketch.ino")
THU_TU = ["CauHinh.h", "ChiaSe.h", "CamBienGas.h", "ChapHanh.h", "CanhBaoTuXa.h",
          "CamBienGas.cpp", "ChapHanh.cpp", "CanhBaoTuXa.cpp", "BaoGasESP32.ino"]

BI_MAT_WOKWI = '''// ---- Thong tin Wi-Fi / Telegram cho ban mo phong Wokwi ----
// Wokwi co san mang ao "Wokwi-GUEST" (khong mat khau) ra duoc Internet.
// Muon nhan tin that: thay token va chat id cua ban vao 2 dong duoi (KHONG chia se cong khai).
#define WIFI_SSID          "Wokwi-GUEST"
#define WIFI_MAT_KHAU      ""
#define TELEGRAM_BOT_TOKEN "123456789:ABCdefGhIJKlmNoPQRstuVWxyZ"
#define TELEGRAM_CHAT_ID   "123456789"'''


def doc(ten):
    with open(os.path.join(GOC, ten), encoding="utf-8") as f:
        return f.read()


def main():
    phan = []
    for ten in THU_TU:
        s = doc(ten)
        s = re.sub(r'^\s*#pragma once\s*\n', '', s, flags=re.M)
        # Khoi doc BiMat.h -> thay bang thong tin Wokwi
        s = re.sub(r'#if __has_include\("BiMat\.h"\).*?#endif', BI_MAT_WOKWI, s, flags=re.S)
        # Bo #include file noi bo vi da gop chung
        s = re.sub(r'^\s*#include\s+"[^"]+"\s*\n', '', s, flags=re.M)
        phan.append(f"// ======================================================================\n"
                     f"// {ten}\n"
                     f"// ======================================================================\n{s.strip()}\n")
    s = "\n".join(phan)

    def thay(cu, moi):
        nonlocal s
        assert s.count(cu) == 1, cu
        dau_dong = s.index(cu)
        cuoi_dong = s.index("\n", dau_dong)
        s = s[:dau_dong] + moi + s[cuoi_dong:]

    # Coi piezo cua Wokwi khong keu voi muc DC -> phat tone 2 kHz (mach that: coi chu dong)
    thay("void ChapHanh::datCoi(bool bat) {",
         "void ChapHanh::datCoi(bool bat) {  // Wokwi: phat tone de nghe duoc\n"
         "  static int8_t truoc = -1;\n"
         "  if (truoc == (int8_t)bat) return;\n"
         "  truoc = bat;\n"
         "  if (bat) tone(PIN_COI, 2000); else noTone(PIN_COI);\n"
         "}")
    thay("constexpr bool    RELAY_KICH_MUC_THAP = false;",
         "constexpr bool    RELAY_KICH_MUC_THAP = true; // Mo hinh relay Wokwi (mach that: jumper H, kich muc cao)")
    thay("constexpr uint32_t THOI_GIAN_LAM_NONG_MS = 30000;",
         "constexpr uint32_t THOI_GIAN_LAM_NONG_MS = 10000;  // Wokwi: rut con 10 s (mach that 30 s)")

    dau = ("/*\n * BAN MO PHONG WOKWI - tao tu dong bang wokwi/tao_sketch.py, KHONG sua tay.\n"
           " * Ma nguon goc: firmware/BaoGasESP32/. Xem wokwi/HUONG-DAN.md.\n */\n")
    with open(RA, "w", encoding="utf-8") as f:
        f.write(dau + s)
    print("Da tao:", os.path.normpath(RA))


if __name__ == "__main__":
    main()
