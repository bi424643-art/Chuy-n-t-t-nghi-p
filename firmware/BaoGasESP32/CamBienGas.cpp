#include "CamBienGas.h"

void CamBienGas::batDau() {
  analogReadResolution(12);                     // 0..4095
  analogSetPinAttenuation(PIN_MQ2, ADC_11db);   // Dai do ~0..3.1 V
  pinMode(PIN_MQ2, INPUT);
}

bool CamBienGas::capNhat(uint32_t bayGio) {
  if (bayGio - _lanDocCuoi < CHU_KY_DOC_MS) return false;  // Dinh thoi khong chan
  _lanDocCuoi = bayGio;

  _adcTho = analogRead(PIN_MQ2);

  // Trung binh truot: tru mau cu nhat, cong mau moi -> O(1) moi lan cap nhat
  _tong -= _boDem[_viTri];
  _boDem[_viTri] = _adcTho;
  _tong += _adcTho;
  _viTri = (_viTri + 1) % SO_MAU_TRUNG_BINH;
  if (_soMauDaCo < SO_MAU_TRUNG_BINH) _soMauDaCo++;
  _adcLoc = _tong / _soMauDaCo;

  // Kiem tra loi tren gia tri THO: dut day/chap mach la hien tuong tuc thoi,
  // khong nen de bo loc lam cham viec phat hien.
  _kiemTraLoi(_adcTho, bayGio);
  return true;
}

void CamBienGas::_kiemTraLoi(uint16_t adc, uint32_t bayGio) {
  bool batThuong = (adc < ADC_LOI_THAP) || (adc > ADC_LOI_CAO);

  if (batThuong) {
    _batDauHopLe = 0;
    if (_batDauBatThuong == 0) _batDauBatThuong = bayGio;
    if (!_loi && bayGio - _batDauBatThuong >= XAC_NHAN_LOI_MS) _loi = true;
  } else {
    _batDauBatThuong = 0;
    if (_loi) {
      if (_batDauHopLe == 0) _batDauHopLe = bayGio;
      if (bayGio - _batDauHopLe >= PHUC_HOI_LOI_MS) {  // Tu phuc hoi
        _loi = false;
        _batDauHopLe = 0;
      }
    }
  }
}

float CamBienGas::dienApAO() const {
  // V_GPIO = ADC/4095*3.3 ; cau chia 10k/20k => V_AO = V_GPIO * 3/2
  return (_adcLoc / 4095.0f) * 3.3f * 1.5f;
}
