#include "NguonDuPhong.h"

void NguonDuPhong::batDau() {
  analogSetPinAttenuation(PIN_DO_DIEN_LUOI, ADC_11db);
  analogSetPinAttenuation(PIN_DO_AP_PIN, ADC_11db);
  capNhat(CHU_KY_DO_NGUON_MS);  // Do ngay 1 lan de co gia tri ban dau
}

float NguonDuPhong::_docDienAp(uint8_t pin) {
  // analogReadMilliVolts dung bang hieu chuan eFuse cua tung chip -> chinh xac hon analogRead
  uint32_t tong = 0;
  for (uint8_t i = 0; i < 8; i++) tong += analogReadMilliVolts(pin);
  return (tong / 8.0f) / 1000.0f * HE_SO_CHIA_AP_NGUON;
}

bool NguonDuPhong::capNhat(uint32_t bayGio) {
  if (bayGio - _lanDoCuoi < CHU_KY_DO_NGUON_MS) return false;
  _lanDoCuoi = bayGio;

  _coDienLuoi = _docDienAp(PIN_DO_DIEN_LUOI) > NGUONG_CO_DIEN_LUOI_V;

  _apPin = _docDienAp(PIN_DO_AP_PIN);
  float tiLe = (_apPin - AP_PIN_CAN_V) / (AP_PIN_DAY_V - AP_PIN_CAN_V);
  _phanTram = (uint8_t)(constrain(tiLe, 0.0f, 1.0f) * 100.0f + 0.5f);
  return true;
}
