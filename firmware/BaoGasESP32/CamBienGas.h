/*
 * CamBienGas.h - Doc cam bien MQ-2, loc trung binh truot va phat hien loi
 */
#pragma once
#include <Arduino.h>
#include "CauHinh.h"

class CamBienGas {
public:
  void batDau();

  // Goi lien tuc trong loop(); tu lay mau theo CHU_KY_DOC_MS (khong chan).
  // Tra ve true khi vua co mau moi.
  bool capNhat(uint32_t bayGio);

  uint16_t adcTho() const { return _adcTho; }          // Mau moi nhat (chua loc)
  uint16_t adcLoc() const { return _adcLoc; }          // Sau trung binh truot
  float    dienApAO() const;                           // Dien ap quy doi ve chan AO (V)

  bool dangLoi() const { return _loi; }                // Loi da duoc xac nhan (> 3 s)

private:
  uint16_t _boDem[SO_MAU_TRUNG_BINH] = {0};
  uint8_t  _viTri = 0;
  uint8_t  _soMauDaCo = 0;
  uint32_t _tong = 0;

  uint16_t _adcTho = 0;
  uint16_t _adcLoc = 0;
  uint32_t _lanDocCuoi = 0;

  bool     _loi = false;
  uint32_t _batDauBatThuong = 0; // thoi diem bat dau thay gia tri bat thuong
  uint32_t _batDauHopLe = 0;     // thoi diem bat dau thay gia tri hop le tro lai

  void _kiemTraLoi(uint16_t adc, uint32_t bayGio);
};
