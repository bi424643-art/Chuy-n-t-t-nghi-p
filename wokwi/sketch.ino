/*
 * BAN MO PHONG WOKWI - tao tu dong bang wokwi/tao_sketch.py, KHONG sua tay.
 * Ma nguon goc: firmware/BaoGasESP32/. Xem wokwi/HUONG-DAN.md.
 */
// ======================================================================
// CauHinh.h
// ======================================================================
/*
 * CauHinh.h - Toan bo thong so cau hinh cua he thong
 * ------------------------------------------------------------
 * Chinh sua tai day khi doi chan ket noi, doi nguong canh bao
 * hoac hieu chuan lai tren mo hinh thuc te.
 */
#include <Arduino.h>

// ======================= CHAN KET NOI (ESP32 DevKit V1) =======================
// Chi dung chan ADC1 (GPIO32..39) cho tin hieu analog vi ADC2 KHONG dung duoc khi bat Wi-Fi.
constexpr uint8_t PIN_MQ2          = 34;  // AO MQ-2 -> cau chia ap 10k/20k -> GPIO34

constexpr uint8_t PIN_LED_XANH = 18;     // Sang: binh thuong
constexpr uint8_t PIN_LED_DO   = 21;     // Sang: phat hien ro gas
constexpr uint8_t PIN_COI      = 23;      // Coi chu dong 5V qua transistor NPN S8050

constexpr uint8_t PIN_SERVO    = 13;      // Servo MG90S mo cua so thoat khi

constexpr uint8_t PIN_L298_ENA = 14;      // PWM toc do quat
constexpr uint8_t PIN_L298_IN1 = 27;
constexpr uint8_t PIN_L298_IN2 = 26;

constexpr uint8_t PIN_RELAY_VAN = 16;     // Relay cap dien cho van dien tu gas 12V (thuong dong - NC)
constexpr bool    RELAY_KICH_MUC_THAP = true; // Mo hinh relay Wokwi (mach that: jumper H, kich muc cao)

constexpr uint8_t PIN_NUT_RESET = 32;     // Nut RESET xuong GND (dung dien tro keo len noi): tat quat, dong cua, mo lai van

// ======================= DOC CAM BIEN & LOC NHIEU =======================
constexpr uint32_t CHU_KY_DOC_MS  = 100;  // Lay mau MQ-2 moi 100 ms
constexpr uint8_t  SO_MAU_TRUNG_BINH = 10; // Trung binh truot 10 mau (~1 s)

// ======================= NGUONG CANH BAO (ADC 12-bit: 0..4095) =======================
// Gia tri mac dinh; HAY HIEU CHUAN LAI tren mo hinh cua ban (xem docs/huong-dan-hieu-chuan.md)
// Chi 1 nguong: ADC vuot NGUONG_RO_GAS -> trang thai RO GAS (den do).
constexpr uint16_t NGUONG_RO_GAS = 2000;
// Hysteresis: nut RESET chi co tac dung khi ADC < (NGUONG_RO_GAS - VUNG_TRE),
// tranh reset xong lai bao dong ngay vi nong do dao dong sat nguong.
constexpr uint16_t VUNG_TRE      = 120;

// Da bam RESET tat coi ma ADC tang them chung nay (so voi muc thap nhat tu luc tat) -> coi keu lai
constexpr uint16_t TANG_THEM_KEU_LAI = 300;

// ======================= LOI CAM BIEN =======================
constexpr uint16_t ADC_LOI_THAP = 50;     // < 50: dut day AO / mat nguon 5V cam bien
constexpr uint16_t ADC_LOI_CAO  = 4090;   // > 4090: chap len nguon / ho dien tro chia ap xuong GND
constexpr uint32_t XAC_NHAN_LOI_MS = 3000; // Bat thuong lien tuc 3 s moi ket luan loi
constexpr uint32_t PHUC_HOI_LOI_MS = 5000; // Hop le lien tuc 5 s thi tu phuc hoi

// ======================= THOI GIAN =======================
constexpr uint32_t THOI_GIAN_LAM_NONG_MS = 10000;  // Wokwi: rut con 10 s (mach that 30 s)
constexpr uint32_t CHONG_DOI_NUT_MS      = 40;
constexpr uint32_t CHO_HET_GAS_MS        = 10000;  // Nong do an toan lien tuc 10 s -> tu tat coi, quat, dong cua (van van dong)

// ======================= CO CAU CHAP HANH =======================
constexpr uint8_t GOC_CUA_DONG = 0;   // Khoi dong, binh thuong: cua dong
constexpr uint8_t GOC_CUA_MO   = 90;  // Su co: servo xoay 90 do -> mo cua
constexpr uint16_t SERVO_XUNG_MIN_US = 500;   // MG90S: 0 do
constexpr uint16_t SERVO_XUNG_MAX_US = 2400;  // MG90S: 180 do

constexpr uint8_t QUAT_TAT   = 0;
constexpr uint8_t QUAT_HUT   = 255;   // Duty 8-bit (0..255): ro gas -> hut toi da
constexpr uint32_t TAN_SO_PWM_QUAT = 1000; // L298N dong cat cham -> dung 1 kHz

// ======================= CANH BAO TU XA (TELEGRAM) =======================
constexpr uint32_t THU_LAI_WIFI_MS        = 15000;
constexpr uint32_t NHAC_LAI_RO_GAS_MS     = 60000;  // Dang RO GAS: nhac lai moi 60 s

// ======================= GHI LOG =======================
constexpr uint32_t CHU_KY_GHI_LOG_MS = 1000; // In CSV ra Serial de ve do thi / lam bao cao

// ======================================================================
// ChiaSe.h
// ======================================================================
/*
 * ChiaSe.h - Kieu du lieu dung chung giua vong lap dieu khien (loi 1)
 *            va tac vu gui canh bao Telegram (loi 0)
 */
#include <Arduino.h>

// He thong chi co 2 trang thai hoat dong: BINH THUONG (den xanh) va RO GAS (den do).
// KHOI_DONG chi la giai doan cho cam bien lam nong sau khi cap nguon.
enum class TrangThai : uint8_t {
  KHOI_DONG,     // Dang lam nong cam bien (den xanh nhay)
  BINH_THUONG,   // Den xanh
  RO_GAS         // Den do, van dong cho den khi bam RESET
};

inline const char* tenTrangThai(TrangThai t) {
  switch (t) {
    case TrangThai::KHOI_DONG:   return "KHOI DONG";
    case TrangThai::BINH_THUONG: return "BINH THUONG";
    case TrangThai::RO_GAS:      return "RO GAS";
  }
  return "?";
}

// Ly do vao trang thai RO GAS
enum class LyDoBaoDong : uint8_t {
  KHONG,
  NONG_DO_GAS,   // ADC vuot nguong
  LOI_CAM_BIEN   // Mat tin hieu / chap mach MQ-2: khong biet nong do -> xu ly nhu ro gas
};

enum class LoaiSuKien : uint8_t {
  SAN_SANG,             // Lam nong xong, bat dau giam sat
  PHAT_HIEN_RO_GAS,     // Vao trang thai RO GAS (do nong do hoac loi cam bien)
  NHAC_LAI_RO_GAS,
  HET_GAS_CHO_RESET,    // Gas da tan 10 s: tu tat coi, quat, dong cua; van dong cho RESET
  DA_RESET,             // Reset thanh cong: ve BINH THUONG
  TAT_COI_CON_GAS       // Bam RESET luc con gas / cam bien loi: chi tat coi, giu nguyen RO GAS
};

struct SuKien {
  LoaiSuKien  loai;
  TrangThai   trangThai;
  LyDoBaoDong lyDo;
  uint16_t    adc;
  bool        loiCamBien;
};

// ======================================================================
// CamBienGas.h
// ======================================================================
/*
 * CamBienGas.h - Doc cam bien MQ-2, loc trung binh truot va phat hien loi
 */
#include <Arduino.h>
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

// ======================================================================
// ChapHanh.h
// ======================================================================
/*
 * ChapHanh.h - Dieu khien LED, coi, servo cua so, quat hut (L298N) va van dien tu gas
 */
#include <Arduino.h>
class ChapHanh {
public:
  void batDau();

  void datLed(bool xanh, bool doDo);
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

// ======================================================================
// CanhBaoTuXa.h
// ======================================================================
/*
 * CanhBaoTuXa.h - Ket noi Wi-Fi va gui canh bao qua Telegram Bot
 * ------------------------------------------------------------
 * Chay trong 1 tac vu FreeRTOS rieng tren loi 0 cua ESP32.
 * Chi GUI tin nhan canh bao, khong nhan lenh. Moi lan gui HTTPS mat 1-3 s; neu chay trong loop() se lam tre
 * viec doc cam bien. Tach ra loi rieng giup vong dieu khien (loi 1)
 * van chay deu 100 ms/lan ke ca khi mat mang.
 */
namespace CanhBaoTuXa {
  void batDau();                                  // Tao tac vu, tra ve ngay
  void guiSuKien(const SuKien& s);                // Dua vao hang doi, khong chan
  bool daKetNoiWifi();
}

// ======================================================================
// CamBienGas.cpp
// ======================================================================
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

// ======================================================================
// ChapHanh.cpp
// ======================================================================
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
  pinMode(PIN_LED_DO, OUTPUT);
  pinMode(PIN_COI, OUTPUT);
  datLed(false, false);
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

void ChapHanh::datLed(bool xanh, bool doDo) {
  digitalWrite(PIN_LED_XANH, xanh);
  digitalWrite(PIN_LED_DO, doDo);
}

void ChapHanh::datCoi(bool bat) {  // Wokwi: phat tone de nghe duoc
  static int8_t truoc = -1;
  if (truoc == (int8_t)bat) return;
  truoc = bat;
  if (bat) tone(PIN_COI, 2000); else noTone(PIN_COI);
}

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

// ======================================================================
// CanhBaoTuXa.cpp
// ======================================================================
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h>
#include <esp_task_wdt.h>

// Thong tin bi mat (Wi-Fi, token bot) nam trong BiMat.h - KHONG dua len Git.
// ---- Thong tin Wi-Fi / Telegram cho ban mo phong Wokwi ----
// Wokwi co san mang ao "Wokwi-GUEST" (khong mat khau) ra duoc Internet.
// Muon nhan tin that: thay token va chat id cua ban vao 2 dong duoi (KHONG chia se cong khai).
#define WIFI_SSID          "Wokwi-GUEST"
#define WIFI_MAT_KHAU      ""
#define TELEGRAM_BOT_TOKEN "123456789:ABCdefGhIJKlmNoPQRstuVWxyZ"
#define TELEGRAM_CHAT_ID   "123456789"

namespace {
  WiFiClientSecure     ketNoiTls;
  UniversalTelegramBot bot(TELEGRAM_BOT_TOKEN, ketNoiTls);

  QueueHandle_t  hangSuKien = nullptr;
  volatile bool  wifiOk = false;

  constexpr uint8_t  SO_SU_KIEN_TOI_DA = 12;
  constexpr uint32_t THU_LAI_GUI_MS = 5000;   // Gui loi thi nghi 5 s roi moi thu lai

  // Token hoac chat id con de trong / con la gia tri mau -> khong gui Telegram
  bool daCauHinhTelegram() {
    String token = TELEGRAM_BOT_TOKEN, chat = TELEGRAM_CHAT_ID;
    return token.length() >= 30 && !token.startsWith("123456789:") && chat.length() > 0 && chat != "123456789";
  }

  String noiDungSuKien(const SuKien& k) {
    String adc = " (ADC = " + String(k.adc) + ")";
    switch (k.loai) {
      case LoaiSuKien::SAN_SANG:
        return "🟢 Hệ thống báo gas đã khởi động xong, bắt đầu giám sát.";
      case LoaiSuKien::PHAT_HIEN_RO_GAS:
        if (k.lyDo == LyDoBaoDong::LOI_CAM_BIEN)
          return "🛠🔴 LỖI CẢM BIẾN MQ-2 (mất tín hiệu / chập mạch)" + adc + ".\n"
                 "Không đo được nồng độ nên hệ thống xử lý như rò gas: đã ĐÓNG VAN GAS, mở cửa sổ, bật quạt hút.\n"
                 "Kiểm tra dây AO, VCC, GND của cảm biến rồi bấm RESET.";
        return "🚨🔴 PHÁT HIỆN RÒ RỈ GAS" + adc + "\nĐã ĐÓNG VAN GAS, mở cửa sổ, quạt hút 100%.\n"
               "➡️ Không bật/tắt công tắc điện, không đánh lửa. Mở cửa ra vào nếu có người ở nhà.";
      case LoaiSuKien::NHAC_LAI_RO_GAS:
        return "🚨 Nhắc lại: bếp VẪN CÒN GAS" + adc + ". Van gas vẫn đóng, quạt vẫn hút.";
      case LoaiSuKien::HET_GAS_CHO_RESET:
        return "✅ Nồng độ gas đã xuống dưới ngưỡng" + adc + ".\n"
               "Đã tự tắt còi, tắt quạt và đóng cửa sổ. VAN GAS VẪN KHÓA: kiểm tra bếp rồi bấm nút RESET để mở lại.";
      case LoaiSuKien::DA_RESET:
        return "🔄 Đã RESET: đèn xanh, quạt tắt, cửa sổ đóng, van gas mở lại. Hệ thống hoạt động bình thường.";
      case LoaiSuKien::TAT_COI_CON_GAS:
        if (k.loiCamBien)
          return "🔕 Đã tắt còi. Cảm biến MQ-2 vẫn đang lỗi" + adc +
                 " nên van vẫn đóng, quạt và cửa sổ vẫn hoạt động. Kiểm tra dây cảm biến rồi bấm RESET lại.";
        return "🔕 Đã tắt còi. Nồng độ gas chưa xuống dưới ngưỡng" + adc +
               " nên van vẫn đóng, quạt và cửa sổ vẫn hoạt động. Khi gas tan, bấm RESET lại để hoạt động bình thường.";
    }
    return "";
  }

  // Khi gui loi, thu vien Telegram lap lien tuc toi 8 s khong nhuong CPU, lam watchdog cua
  // loi 0 (mac dinh 5 s) khoi dong lai ESP32. Noi len 30 s, van giu watchdog phong khi treo that.
  void noiThoiGianWatchdog() {
#if ESP_ARDUINO_VERSION_MAJOR >= 3
    esp_task_wdt_config_t cauHinh = {};
    cauHinh.timeout_ms = 30000;
    cauHinh.idle_core_mask = 1 << 0;   // Chi canh loi 0, giong mac dinh cua Arduino
    cauHinh.trigger_panic = true;
    esp_task_wdt_reconfigure(&cauHinh);
#else
    esp_task_wdt_init(30, true);
#endif
  }

  void tacVuTelegram(void*) {
    noiThoiGianWatchdog();
    const bool coTelegram = daCauHinhTelegram();
    if (!coTelegram) Serial.println("# Chua dien token/chat id Telegram trong BiMat.h -> khong gui tin");

    WiFi.mode(WIFI_STA);
    WiFi.setAutoReconnect(true);
    WiFi.begin(WIFI_SSID, WIFI_MAT_KHAU);
    ketNoiTls.setCACert(TELEGRAM_CERTIFICATE_ROOT);  // Chung chi goc cua api.telegram.org (co san trong thu vien)

    uint32_t lanThuWifi = millis();
    uint32_t lanGuiLoi = 0;
    bool     guiLoi = false;

    for (;;) {
      if (WiFi.status() != WL_CONNECTED) {
        wifiOk = false;
        if (millis() - lanThuWifi >= THU_LAI_WIFI_MS) {
          lanThuWifi = millis();
          WiFi.disconnect();
          WiFi.begin(WIFI_SSID, WIFI_MAT_KHAU);
        }
        vTaskDelay(pdMS_TO_TICKS(500));
        continue;  // Su kien van nam trong hang doi, se gui khi co mang lai
      }
      wifiOk = true;

      // Gui cac su kien dang cho. Chi xoa khoi hang doi khi gui thanh cong.
      SuKien k;
      while (coTelegram && !(guiLoi && millis() - lanGuiLoi < THU_LAI_GUI_MS) &&
             xQueuePeek(hangSuKien, &k, 0) == pdTRUE) {
        guiLoi = !bot.sendMessage(TELEGRAM_CHAT_ID, noiDungSuKien(k), "");
        if (guiLoi) {
          lanGuiLoi = millis();
          Serial.println("# Gui Telegram that bai (kiem tra token, chat id, mang)");
          break;
        }
        xQueueReceive(hangSuKien, &k, 0);
      }

      vTaskDelay(pdMS_TO_TICKS(100));
    }
  }
}  // namespace

namespace CanhBaoTuXa {

void batDau() {
  hangSuKien = xQueueCreate(SO_SU_KIEN_TOI_DA, sizeof(SuKien));
  // Ngan xep 16 KB: TLS (mbedTLS) can nhieu bo nho. Chay o loi 0, tach khoi loop() o loi 1.
  xTaskCreatePinnedToCore(tacVuTelegram, "Telegram", 16384, nullptr, 1, nullptr, 0);
}

void guiSuKien(const SuKien& s) {
  if (!hangSuKien) return;
  if (xQueueSend(hangSuKien, &s, 0) != pdTRUE) {
    // Hang doi day (mat mang lau): bo su kien cu nhat, giu su kien moi nhat
    SuKien boDi;
    xQueueReceive(hangSuKien, &boDi, 0);
    xQueueSend(hangSuKien, &s, 0);
  }
}

bool daKetNoiWifi() { return wifiOk; }

}  // namespace CanhBaoTuXa

// ======================================================================
// BaoGasESP32.ino
// ======================================================================
/*
 * ===========================================================================
 *  HE THONG GIAM SAT RO RI KHI GAS NHA BEP
 *  Canh bao tai cho + thong gio tu dong + khoa van gas + gui canh bao qua
 *  Telegram - Vi dieu khien ESP32
 * ===========================================================================
 *  Kien truc phan mem:
 *   - Loi 1 (loop): doc MQ-2 moi 100 ms, loc trung binh truot, xet nguong,
 *     dieu khien LED/coi/servo/quat/van. Hoan toan KHONG dung delay() -> dinh
 *     thoi bang millis(), khong bao gio bi chan.
 *   - Loi 0 (tac vu FreeRTOS): Wi-Fi + gui tin Telegram. Mat mang khong anh huong
 *     viec bao dong va xu ly tai cho.
 *
 *  Chi 2 trang thai, 1 nguong:
 *   KHOI_DONG --(lam nong 30 s)--> BINH_THUONG --(ADC > NGUONG_RO_GAS
 *                                                 hoac loi cam bien)--> RO_GAS
 *   RO_GAS --(bam nut RESET, ADC < NGUONG - VUNG_TRE)--> BINH_THUONG
 *
 *   BINH_THUONG: den xanh, van gas mo, quat tat, cua so dong, coi tat.
 *   RO_GAS:      den do, coi hu, van gas DONG, servo mo cua 90 do, quat 100 %.
 *                Gas da tan (ADC < 1880 lien tuc 10 s): TU TAT coi, quat, dong
 *                cua; den do va van DONG van giu cho den khi bam RESET.
 *                Gas tang lai qua nguong hoac loi cam bien: bao dong lai tu dau.
 *                Bam RESET luc nong do chua xuong duoi nguong: chi TAT COI.
 *                Da tat coi ma gas tang them: coi KEU LAI.
 * ===========================================================================
 */
CamBienGas   camBien;
ChapHanh     chapHanh;

TrangThai   trangThai = TrangThai::KHOI_DONG;
LyDoBaoDong lyDo = LyDoBaoDong::KHONG;
uint32_t    thoiDiemKhoiDong = 0;

bool     dangTatCoi = false;         // Da bam RESET luc con gas: tat coi cho den khi gas tang them
uint16_t adcThapNhat = 0;            // ADC thap nhat tu luc tat coi, de biet gas co tang lai khong
bool     daHetGas = false;           // Gas da tan: coi, quat tat, cua dong; van va den do cho RESET
bool     dangDemAnToan = false;      // Dang dem thoi gian nong do an toan lien tuc
uint32_t batDauAnToan = 0;
uint32_t bipXacNhanDen = 0;          // Tieng bip phan hoi khi bam nut
uint32_t lanNhacLaiCuoi = 0;

// ---------------------------------------------------------------------------
void phatSuKien(LoaiSuKien loai) {
  SuKien k{loai, trangThai, lyDo, camBien.adcLoc(), camBien.dangLoi()};
  CanhBaoTuXa::guiSuKien(k);
}

// Nong do da xuong du thap de cho phep RESET chua (co vung tre)
bool nongDoDaAnToan() {
  return !camBien.dangLoi() && camBien.adcLoc() < NGUONG_RO_GAS - VUNG_TRE;
}

void baoDong(LyDoBaoDong ld, uint32_t bayGio) {
  trangThai = TrangThai::RO_GAS;
  lyDo = ld;
  dangTatCoi = false;
  daHetGas = false;
  dangDemAnToan = false;
  lanNhacLaiCuoi = bayGio;
  phatSuKien(LoaiSuKien::PHAT_HIEN_RO_GAS);
  Serial.printf("# RO GAS (%s), ADC=%u\n", ld == LyDoBaoDong::LOI_CAM_BIEN ? "loi cam bien" : "vuot nguong",
                camBien.adcLoc());
}

void capNhatTrangThai(uint32_t bayGio) {
  if (trangThai == TrangThai::KHOI_DONG) {
    if (bayGio - thoiDiemKhoiDong < THOI_GIAN_LAM_NONG_MS) return;  // MQ-2 chua on dinh
    trangThai = TrangThai::BINH_THUONG;
    phatSuKien(LoaiSuKien::SAN_SANG);
    Serial.println("# Lam nong xong -> BINH THUONG");
  }

  if (trangThai == TrangThai::BINH_THUONG) {
    if (camBien.dangLoi())                     baoDong(LyDoBaoDong::LOI_CAM_BIEN, bayGio);
    else if (camBien.adcLoc() > NGUONG_RO_GAS) baoDong(LyDoBaoDong::NONG_DO_GAS, bayGio);
    return;
  }

  // Dang RO GAS. Da tu tat coi/quat/cua ma gas tang lai hoac cam bien loi -> bao dong lai.
  if (daHetGas) {
    if (camBien.dangLoi())                     baoDong(LyDoBaoDong::LOI_CAM_BIEN, bayGio);
    else if (camBien.adcLoc() > NGUONG_RO_GAS) baoDong(LyDoBaoDong::NONG_DO_GAS, bayGio);
    return;
  }

  // Da tat coi nhung gas tang lai: vuot nguong lan nua, hoac tang them ro ret -> coi keu lai
  if (dangTatCoi) {
    uint16_t adc = camBien.adcLoc();
    if (adc < adcThapNhat) adcThapNhat = adc;
    bool vuotLai = adcThapNhat < NGUONG_RO_GAS - VUNG_TRE;
    if (adc > NGUONG_RO_GAS && (vuotLai || adc >= adcThapNhat + TANG_THEM_KEU_LAI)) {
      dangTatCoi = false;
      lanNhacLaiCuoi = bayGio;
      phatSuKien(LoaiSuKien::NHAC_LAI_RO_GAS);
      Serial.printf("# Gas tang lai -> coi keu lai (ADC=%u)\n", adc);
    }
  }

  // Nong do an toan lien tuc du lau -> tat coi, quat, dong cua. Van va den do cho RESET.
  if (!nongDoDaAnToan()) {
    dangDemAnToan = false;
  } else if (!dangDemAnToan) {
    dangDemAnToan = true;
    batDauAnToan = bayGio;
  } else if (bayGio - batDauAnToan >= CHO_HET_GAS_MS) {
    daHetGas = true;
    phatSuKien(LoaiSuKien::HET_GAS_CHO_RESET);
    Serial.println("# Het gas: tat coi, quat, dong cua. Van VAN DONG, cho bam RESET");
  }
}

// ---------------------------------------------------------------------------
// RESET (nut GPIO32): dua he thong ve BINH THUONG.
// Chi ve BINH THUONG khi nong do da xuong duoi nguong: luc con gas, quat va cua so
// dang thoat khi, mo van gas ra luc nay la nguy hiem -> chi tat coi.
void resetHeThong(uint32_t bayGio) {
  if (trangThai == TrangThai::KHOI_DONG) return;   // Dang lam nong: bo qua
  if (!nongDoDaAnToan()) {
    if (trangThai == TrangThai::RO_GAS && !dangTatCoi && !daHetGas) {
      adcThapNhat = camBien.adcLoc();
      dangTatCoi = true;               // Con gas: chi tat coi, den do/quat/cua/van giu nguyen
      phatSuKien(LoaiSuKien::TAT_COI_CON_GAS);
      Serial.printf("# RESET luc con gas -> tat coi (ADC=%u, loi=%d)\n", camBien.adcLoc(), camBien.dangLoi());
    }
    return;
  }
  trangThai = TrangThai::BINH_THUONG;
  lyDo = LyDoBaoDong::KHONG;
  dangTatCoi = false;
  daHetGas = false;
  bipXacNhanDen = bayGio + 300;
  phatSuKien(LoaiSuKien::DA_RESET);
  Serial.println("# RESET: den xanh, quat tat, cua dong, van mo");
}

// Nut RESET (GPIO32): bam la reset, co chong doi phim
void xuLyNutReset(uint32_t bayGio) {
  static bool     docTruoc = HIGH, onDinh = HIGH;
  static uint32_t tDoi = 0;

  bool doc = digitalRead(PIN_NUT_RESET);
  if (doc != docTruoc) { docTruoc = doc; tDoi = bayGio; }
  if (bayGio - tDoi >= CHONG_DOI_NUT_MS && doc != onDinh) {
    onDinh = doc;
    if (onDinh == LOW) resetHeThong(bayGio);   // Vua bam xuong
  }
}

// ---------------------------------------------------------------------------
// Xuat tin hieu ra co cau chap hanh theo trang thai hien tai.
void dieuKhienDauRa(uint32_t bayGio) {
  bool coi = false;

  switch (trangThai) {
    case TrangThai::KHOI_DONG:          // Den xanh nhay, van dong cho cam bien on dinh
      chapHanh.datLed((bayGio / 500) % 2, false);
      chapHanh.datGocCua(GOC_CUA_DONG);
      chapHanh.datQuat(QUAT_TAT);
      chapHanh.datVanGas(false);
      break;

    case TrangThai::BINH_THUONG:
      chapHanh.datLed(true, false);
      chapHanh.datGocCua(GOC_CUA_DONG);
      chapHanh.datQuat(QUAT_TAT);
      chapHanh.datVanGas(true);
      break;

    case TrangThai::RO_GAS:
      chapHanh.datLed(false, true);
      coi = !daHetGas && !dangTatCoi && (bayGio % 500) < 400;   // Hu gan nhu lien tuc, bam RESET thi tat
      chapHanh.datGocCua(daHetGas ? GOC_CUA_DONG : GOC_CUA_MO);
      chapHanh.datQuat(daHetGas ? QUAT_TAT : QUAT_HUT);
      chapHanh.datVanGas(false);         // Luon dong cho den khi RESET
      break;
  }

  if ((int32_t)(bayGio - bipXacNhanDen) < 0) coi = true;
  chapHanh.datCoi(coi);
}

void nhacLaiKhiRoGas(uint32_t bayGio) {
  if (trangThai == TrangThai::RO_GAS && !daHetGas && !nongDoDaAnToan() &&
      bayGio - lanNhacLaiCuoi >= NHAC_LAI_RO_GAS_MS) {
    lanNhacLaiCuoi = bayGio;
    phatSuKien(LoaiSuKien::NHAC_LAI_RO_GAS);
  }
}

void ghiLog(uint32_t bayGio) {
  static uint32_t lanLogCuoi = 0;

  // Dong CSV de ve do thi bang Serial Plotter / Excel khi lam bao cao
  if (bayGio - lanLogCuoi >= CHU_KY_GHI_LOG_MS) {
    lanLogCuoi = bayGio;
    Serial.printf("%lu,%u,%u,%u,%d,%u,%u,%d\n",
                  (unsigned long)bayGio, camBien.adcTho(), camBien.adcLoc(),
                  (unsigned)trangThai, chapHanh.vanDangMo(), chapHanh.tocDoQuat(),
                  chapHanh.gocCua(),
                  CanhBaoTuXa::daKetNoiWifi());
  }
}

// ---------------------------------------------------------------------------
void setup() {
  chapHanh.batDau();           // Dau tien: dong van, tat quat, dong cua
  Serial.begin(115200);
  pinMode(PIN_NUT_RESET, INPUT_PULLUP);

  camBien.batDau();
  CanhBaoTuXa::batDau();

  thoiDiemKhoiDong = millis();
  Serial.println("# He thong bao gas ESP32 - dang lam nong cam bien MQ-2...");
  Serial.println("ms,adc_tho,adc_loc,trang_thai,van_mo,quat,goc_cua,wifi");
}

void loop() {
  uint32_t bayGio = millis();

  if (camBien.capNhat(bayGio)) capNhatTrangThai(bayGio);
  xuLyNutReset(bayGio);
  nhacLaiKhiRoGas(bayGio);
  dieuKhienDauRa(bayGio);
  ghiLog(bayGio);
}
