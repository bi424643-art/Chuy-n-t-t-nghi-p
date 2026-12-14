#include "ChapHanh.h"

// ---- Lop tuong thich: Arduino-ESP32 core 3.x doi API LEDC so voi core 2.x ----
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  static void ganPwm(uint8_t pin, uint32_t tanSo, uint8_t doPhanGiai, uint8_t /*kenh*/) {
    ledcAttach(pin, tanSo, doPhanGiai);
  }
  static void ghiPwm(uint8_t pin, uint8_t /*kenh*/, uint32_t duty) { ledcWrite(pin, duty); }
#else
  static void ganPwm(uint8_t pin, uint32_t tanSo, uint8_t doPhanGiai, uint8_t kenh) {
    ledcSetup(kenh, tanSo, doPhanGiai);
    ledcAttachPin(pin, kenh);
  }
  static void ghiPwm(uint8_t /*pin*/, uint8_t kenh, uint32_t duty) { ledcWrite(kenh, duty); }
#endif

// Kenh LEDC (chi dung cho core 2.x). Servo va quat dung 2 timer khac nhau vi khac tan so.
constexpr uint8_t KENH_SERVO = 0;
constexpr uint8_t KENH_QUAT  = 2;
constexpr uint8_t BIT_SERVO  = 14;  // 50 Hz, 14 bit -> buoc ~1.2 us
constexpr uint8_t BIT_QUAT   = 8;

void ChapHanh::batDau() {
  // Van gas dong NGAY khi khoi dong (fail-safe) truoc khi lam bat cu viec gi khac
  pinMode(PIN_RELAY_VAN, OUTPUT);
  datVanGas(false);

  pinMode(PIN_LED_XANH, OUTPUT);
  pinMode(PIN_LED_VANG, OUTPUT);
  pinMode(PIN_LED_DO, OUTPUT);
  pinMode(PIN_COI, OUTPUT);
  datLed(false, false, false);
  datCoi(false);

  pinMode(PIN_L298_IN1, OUTPUT);
  pinMode(PIN_L298_IN2, OUTPUT);
  digitalWrite(PIN_L298_IN1, HIGH);  // Quat chi quay 1 chieu: hut khi ra ngoai
  digitalWrite(PIN_L298_IN2, LOW);
  ganPwm(PIN_L298_ENA, TAN_SO_PWM_QUAT, BIT_QUAT, KENH_QUAT);
  datQuat(QUAT_TAT);

  ganPwm(PIN_SERVO, 50, BIT_SERVO, KENH_SERVO);
  datGocCua(GOC_CUA_DONG);
}

void ChapHanh::datLed(bool xanh, bool vang, bool doDo) {
  digitalWrite(PIN_LED_XANH, xanh);
  digitalWrite(PIN_LED_VANG, vang);
  digitalWrite(PIN_LED_DO, doDo);
}

void ChapHanh::datCoi(bool bat) { digitalWrite(PIN_COI, bat ? HIGH : LOW); }

void ChapHanh::datGocCua(uint8_t goc) {
  if (goc > 180) goc = 180;
  if (goc == _goc) return;   // Khong ghi lai neu khong doi -> servo khong bi rung
  _goc = goc;
  uint32_t xungUs = map(goc, 0, 180, SERVO_XUNG_MIN_US, SERVO_XUNG_MAX_US);
  uint32_t duty = xungUs * ((1UL << BIT_SERVO) - 1) / 20000UL;  // Chu ky 20 ms
  ghiPwm(PIN_SERVO, KENH_SERVO, duty);
}

void ChapHanh::datQuat(uint8_t doRong) {
  if (doRong == _quat) return;
  _quat = doRong;
  ghiPwm(PIN_L298_ENA, KENH_QUAT, doRong);
}

void ChapHanh::datVanGas(bool moVan) {
  _vanMo = moVan;
  // Van thuong dong (NC): co dien -> mo, mat dien -> dong.
  // Relay hut = cap dien cho van.
  bool relayHut = moVan;
  bool mucChan = RELAY_KICH_MUC_THAP ? !relayHut : relayHut;
  digitalWrite(PIN_RELAY_VAN, mucChan ? HIGH : LOW);
}
