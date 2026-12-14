/*
 * CanhBaoTuXa.h - Ket noi Wi-Fi va gui canh bao qua Telegram Bot
 * ------------------------------------------------------------
 * Chay trong 1 tac vu FreeRTOS rieng tren loi 0 cua ESP32.
 * Chi GUI tin nhan canh bao, khong nhan lenh. Moi lan gui HTTPS mat 1-3 s; neu chay trong loop() se lam tre
 * viec doc cam bien. Tach ra loi rieng giup vong dieu khien (loi 1)
 * van chay deu 100 ms/lan ke ca khi mat mang.
 */
#pragma once
#include "ChiaSe.h"

namespace CanhBaoTuXa {
  void batDau();                                  // Tao tac vu, tra ve ngay
  void guiSuKien(const SuKien& s);                // Dua vao hang doi, khong chan
  bool daKetNoiWifi();
}
