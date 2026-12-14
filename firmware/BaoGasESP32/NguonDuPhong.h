/*
 * NguonDuPhong.h - Giam sat dien luoi va khoi pin du phong (UPS 3S 18650)
 */
#pragma once
#include <Arduino.h>
#include "CauHinh.h"

class NguonDuPhong {
public:
  void batDau();
  bool capNhat(uint32_t bayGio);  // true khi vua do xong 1 lan

  bool    coDienLuoi() const { return _coDienLuoi; }
  float   dienApPin() const { return _apPin; }
  uint8_t phanTramPin() const { return _phanTram; }
  bool    pinYeu() const { return _phanTram <= PIN_YEU_PHAN_TRAM; }

private:
  bool     _coDienLuoi = true;
  float    _apPin = 0;
  uint8_t  _phanTram = 100;
  uint32_t _lanDoCuoi = 0;

  static float _docDienAp(uint8_t pin);
};
