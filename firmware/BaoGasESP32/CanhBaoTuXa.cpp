#include "CanhBaoTuXa.h"
#include "CauHinh.h"

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h>
#include <esp_task_wdt.h>

// Thong tin bi mat (Wi-Fi, token bot) nam trong BiMat.h - KHONG dua len Git.
#if __has_include("BiMat.h")
  #include "BiMat.h"
#else
  #warning "Chua co BiMat.h: hay copy BiMat_mau.h thanh BiMat.h va dien thong tin cua ban"
  #include "BiMat_mau.h"
#endif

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
               "Hệ thống vẫn giữ đèn đỏ, van đóng, quạt chạy. Kiểm tra bếp rồi bấm nút RESET để hoạt động lại bình thường.";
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
