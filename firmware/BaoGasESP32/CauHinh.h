/*
 * CauHinh.h - Toan bo thong so cau hinh cua he thong
 * ------------------------------------------------------------
 * Chinh sua tai day khi doi chan ket noi, doi nguong canh bao
 * hoac hieu chuan lai tren mo hinh thuc te.
 */
#pragma once
#include <Arduino.h>

// ======================= CHAN KET NOI (ESP32 DevKit V1) =======================
// Chi dung chan ADC1 (GPIO32..39) cho tin hieu analog vi ADC2 KHONG dung duoc khi bat Wi-Fi.
constexpr uint8_t PIN_MQ2          = 34;  // AO MQ-2 -> cau chia ap 10k/20k -> GPIO34
constexpr uint8_t PIN_DO_DIEN_LUOI = 35;  // 12V adapter -> cau chia 47k/10k -> GPIO35
constexpr uint8_t PIN_DO_AP_PIN    = 39;  // Dien ap khoi pin 3S -> cau chia 47k/10k -> GPIO39 (VN)

constexpr uint8_t PIN_LED_XANH = 18;
constexpr uint8_t PIN_LED_VANG = 19;
constexpr uint8_t PIN_LED_DO   = 21;
constexpr uint8_t PIN_COI      = 23;      // Coi chu dong 5V qua transistor NPN S8050

constexpr uint8_t PIN_SERVO    = 13;      // Servo MG90S mo cua so thoat khi

constexpr uint8_t PIN_L298_ENA = 14;      // PWM toc do quat
constexpr uint8_t PIN_L298_IN1 = 27;
constexpr uint8_t PIN_L298_IN2 = 26;

constexpr uint8_t PIN_RELAY_VAN = 16;     // Relay cap dien cho van dien tu gas 12V (thuong dong - NC)
constexpr bool    RELAY_KICH_MUC_THAP = true; // Module relay opto pho bien: IN = LOW thi relay hut

constexpr uint8_t PIN_NUT_NHAN = 4;       // Nut nhan xuong GND (dung dien tro keo len noi)
constexpr uint8_t PIN_NUT_RESET = 32;     // Nut RESET he thong xuong GND: tat quat, dong cua, mo lai van

// ======================= DOC CAM BIEN & LOC NHIEU =======================
constexpr uint32_t CHU_KY_DOC_MS  = 100;  // Lay mau MQ-2 moi 100 ms
constexpr uint8_t  SO_MAU_TRUNG_BINH = 10; // Trung binh truot 10 mau (~1 s)

// ======================= NGUONG CANH BAO (ADC 12-bit: 0..4095) =======================
// Gia tri mac dinh; HAY HIEU CHUAN LAI tren mo hinh cua ban (xem docs/huong-dan-hieu-chuan.md)
constexpr uint16_t NGUONG_CANH_BAO  = 1500; // Vuot nguong nay -> CANH BAO
constexpr uint16_t NGUONG_NGUY_HIEM = 2500; // Vuot nguong nay -> NGUY HIEM (khoa van gas)
constexpr uint16_t VUNG_TRE         = 120;  // Hysteresis: phai giam duoi (nguong - VUNG_TRE) moi ha muc

// Canh bao keo dai qua lau ma thong gio khong ha duoc nong do -> nang len NGUY HIEM
constexpr uint32_t CANH_BAO_TOI_DA_MS = 45000;

// ======================= LOI CAM BIEN =======================
constexpr uint16_t ADC_LOI_THAP = 50;     // < 50: dut day AO / mat nguon 5V cam bien
constexpr uint16_t ADC_LOI_CAO  = 4090;   // > 4090: chap len nguon / ho dien tro chia ap xuong GND
constexpr uint32_t XAC_NHAN_LOI_MS = 3000; // Bat thuong lien tuc 3 s moi ket luan loi
constexpr uint32_t PHUC_HOI_LOI_MS = 5000; // Hop le lien tuc 5 s thi tu phuc hoi

// ======================= THOI GIAN =======================
constexpr uint32_t THOI_GIAN_LAM_NONG_MS = 30000;  // Cho MQ-2 on dinh sau khi cap nguon
constexpr uint32_t THONG_GIO_BO_SUNG_MS  = 60000;  // Quat chay them sau khi ve AN TOAN
constexpr uint32_t TAT_COI_TAM_THOI_MS   = 120000; // Nhan nut ngan: tat coi 2 phut
constexpr uint32_t NHAN_GIU_MO_VAN_MS    = 3000;   // Giu nut 3 s: mo lai van (chi khi AN TOAN)
constexpr uint32_t CHONG_DOI_NUT_MS      = 40;

// ======================= CO CAU CHAP HANH =======================
constexpr uint8_t GOC_CUA_DONG = 0;
constexpr uint8_t GOC_CUA_MO   = 90;
constexpr uint16_t SERVO_XUNG_MIN_US = 500;   // MG90S: 0 do
constexpr uint16_t SERVO_XUNG_MAX_US = 2400;  // MG90S: 180 do

constexpr uint8_t QUAT_TAT        = 0;
constexpr uint8_t QUAT_BO_SUNG    = 110; // Duty 8-bit (0..255)
constexpr uint8_t QUAT_LOI        = 150;
constexpr uint8_t QUAT_CANH_BAO   = 170;
constexpr uint8_t QUAT_NGUY_HIEM  = 255;
constexpr uint32_t TAN_SO_PWM_QUAT = 1000; // L298N dong cat cham -> dung 1 kHz

// ======================= NGUON DU PHONG (UPS) =======================
// Dat false neu chua lap khoi UPS: tranh doc chan ADC bo trong (tha noi) gay bao "mat dien" gia
constexpr bool  CO_MODULE_UPS = true;
constexpr float HE_SO_CHIA_AP_NGUON = (47.0f + 10.0f) / 10.0f; // cau chia 47k/10k
constexpr float NGUONG_CO_DIEN_LUOI_V = 9.0f;  // Adapter 12V con > 9V -> co dien luoi
constexpr float AP_PIN_DAY_V  = 12.6f;         // 3 cell Li-ion 18650 noi tiep
constexpr float AP_PIN_CAN_V  = 9.6f;
constexpr uint8_t PIN_YEU_PHAN_TRAM = 20;
constexpr uint32_t CHU_KY_DO_NGUON_MS = 1000;

// ======================= CANH BAO TU XA (TELEGRAM) =======================
constexpr uint32_t CHU_KY_HOI_TELEGRAM_MS = 2000;   // Hoi tin nhan moi moi 2 s
constexpr uint32_t THU_LAI_WIFI_MS        = 15000;
constexpr uint32_t NHAC_LAI_NGUY_HIEM_MS  = 60000;  // Dang NGUY HIEM: nhac lai moi 60 s

// ======================= GHI LOG =======================
constexpr uint32_t CHU_KY_GHI_LOG_MS = 1000; // In CSV ra Serial de ve do thi / lam bao cao
