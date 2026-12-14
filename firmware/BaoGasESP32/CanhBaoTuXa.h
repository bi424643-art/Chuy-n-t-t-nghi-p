/*
 * CanhBaoTuXa.h - Ket noi Wi-Fi va Telegram Bot
 * ------------------------------------------------------------
 * Chay trong 1 tac vu FreeRTOS rieng tren loi 0 cua ESP32.
 * Cac lenh HTTPS toi Telegram mat 1-3 s; neu chay trong loop() se lam tre
 * viec doc cam bien. Tach ra loi rieng giup vong dieu khien (loi 1)
 * van chay deu 100 ms/lan ke ca khi mat mang.
 */
#pragma once
#include "ChiaSe.h"

namespace CanhBaoTuXa {
  void batDau();                                  // Tao tac vu, tra ve ngay
  void capNhatAnhChup(const AnhChupHeThong& a);   // Goi tu loop()
  void guiSuKien(const SuKien& s);                // Dua vao hang doi, khong chan
  bool layLenh(LenhTuXa& lenh);                   // Lay lenh nguoi dung gui ve (neu co)
  bool daKetNoiWifi();
}
