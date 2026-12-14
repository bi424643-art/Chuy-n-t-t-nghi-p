/*
 * ChapHanh.h - Dieu khien LED, coi, servo cua so, quat hut (L298N) va van dien tu gas
 */
#pragma once
#include <Arduino.h>
#include "CauHinh.h"

class ChapHanh {
public:
  void batDau();

  void datLed(bool xanh, bool vang, bool doDo);
  void datCoi(bool bat);
  void datGocCua(uint8_t goc);            // 0..180 do
  void datQuat(uint8_t doRong);           // 0..255
  void datVanGas(bool moVan);             // true = cap dien cho van -> gas chay

  uint8_t gocCua() const { return _goc; }
  uint8_t tocDoQuat() const { return _quat; }
  bool    vanDangMo() const { return _vanMo; }

private:
  uint8_t _goc = 255;   // 255 = chua dat, de lan dau luon ghi ra
  uint8_t _quat = 255;
  bool    _vanMo = false;
};
