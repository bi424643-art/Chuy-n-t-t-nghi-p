#include "CanhBaoTuXa.h"
#include "CauHinh.h"

#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <UniversalTelegramBot.h>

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
  QueueHandle_t  hangLenh   = nullptr;
  portMUX_TYPE   khoaAnhChup = portMUX_INITIALIZER_UNLOCKED;
  AnhChupHeThong anhChup;
  volatile bool  wifiOk = false;

  constexpr uint8_t SO_SU_KIEN_TOI_DA = 12;

  AnhChupHeThong docAnhChup() {
    portENTER_CRITICAL(&khoaAnhChup);
    AnhChupHeThong a = anhChup;
    portEXIT_CRITICAL(&khoaAnhChup);
    return a;
  }

  String dinhDangTrangThai(TrangThai t) {
    switch (t) {
      case TrangThai::KHOI_DONG:    return "⏳ ĐANG KHỞI ĐỘNG";
      case TrangThai::AN_TOAN:      return "✅ AN TOÀN";
      case TrangThai::CANH_BAO:     return "⚠️ CẢNH BÁO";
      case TrangThai::NGUY_HIEM:    return "🔥 NGUY HIỂM";
      case TrangThai::LOI_CAM_BIEN: return "🛠 LỖI CẢM BIẾN";
    }
    return "?";
  }

  String noiDungTrangThai() {
    AnhChupHeThong a = docAnhChup();
    String s = "📊 TRẠNG THÁI BẾP\n";
    s += "• Mức: " + dinhDangTrangThai(a.trangThai) + "\n";
    s += "• ADC MQ-2: " + String(a.adc) + " (cảnh báo > " + String(NGUONG_CANH_BAO) +
         ", nguy hiểm > " + String(NGUONG_NGUY_HIEM) + ")\n";
    s += "• Van gas: " + String(a.vanMo ? "MỞ" : "ĐÓNG");
    if (a.vanBiKhoa) s += " (đã khóa an toàn, gửi /molai khi đã kiểm tra)";
    s += "\n• Quạt hút: " + String(a.tocDoQuat * 100 / 255) + "%";
    s += "\n• Cửa sổ: " + String(a.gocCua) + "°";
    s += "\n• Còi: " + String(a.coiDangTat ? "đang tạm tắt" : "bình thường");
    if (a.coUps) {
      s += "\n• Nguồn: " + String(a.coDienLuoi ? "điện lưới" : "PIN DỰ PHÒNG") +
           " | Pin " + String(a.apPin, 1) + "V (" + String(a.phanTramPin) + "%)";
    }
    s += "\n• Thời gian chạy: " + String(a.thoiGianChayGiay / 60) + " phút";
    return s;
  }

  String noiDungSuKien(const SuKien& k) {
    switch (k.loai) {
      case LoaiSuKien::SAN_SANG:
        return "🟢 Hệ thống báo gas đã khởi động xong, bắt đầu giám sát.\nGõ /trogiup để xem lệnh.";
      case LoaiSuKien::DOI_TRANG_THAI: {
        String s;
        if (k.trangThai == TrangThai::NGUY_HIEM)
          s = "🚨🚨 NGUY HIỂM: NỒNG ĐỘ GAS CAO 🚨🚨\nĐã KHÓA VAN GAS, mở cửa sổ, quạt hút 100%.\n"
              "➡️ Tuyệt đối không bật/tắt công tắc điện, không đánh lửa. Mở cửa ra vào nếu có người ở nhà.";
        else if (k.trangThai == TrangThai::CANH_BAO)
          s = "⚠️ CẢNH BÁO: phát hiện khí gas rò rỉ.\nĐã mở cửa sổ và bật quạt hút.";
        else if (k.trangThai == TrangThai::LOI_CAM_BIEN)
          s = "🛠 LỖI CẢM BIẾN MQ-2 (mất tín hiệu / chập mạch).\nĐã khóa van gas để an toàn. Kiểm tra dây AO, VCC, GND.";
        else if (k.trangThai == TrangThai::AN_TOAN)
          s = "✅ Nồng độ gas đã trở về mức an toàn. Quạt chạy thêm 1 phút để thông gió.";
        s += "\n(" + String(tenTrangThai(k.trangThaiCu)) + " → " + String(tenTrangThai(k.trangThai)) +
             ", ADC = " + String(k.adc) + ")";
        return s;
      }
      case LoaiSuKien::NHAC_LAI_NGUY_HIEM:
        return "🚨 Nhắc lại: bếp VẪN ĐANG NGUY HIỂM, ADC = " + String(k.adc) + ". Van gas vẫn khóa.";
      case LoaiSuKien::DA_TAT_COI:
        return "🔕 Đã tạm tắt còi " + String(TAT_COI_TAM_THOI_MS / 60000) + " phút (đèn và quạt vẫn hoạt động).";
      case LoaiSuKien::VAN_DA_MO_LAI:
        return "🔓 Đã MỞ LẠI van gas theo yêu cầu. Hệ thống tiếp tục giám sát.";
      case LoaiSuKien::TU_CHOI_MO_VAN:
        return "⛔ Chưa thể mở van: hệ thống chưa ở trạng thái AN TOÀN (" +
               String(tenTrangThai(k.trangThai)) + ", ADC = " + String(k.adc) + ").";
      case LoaiSuKien::MAT_DIEN_LUOI:
        return "🔌 Mất điện lưới! Hệ thống đang chạy bằng pin dự phòng (" + String(k.phanTramPin) + "%).";
      case LoaiSuKien::CO_DIEN_LAI:
        return "🔌 Đã có điện lưới trở lại. Pin đang được sạc.";
      case LoaiSuKien::PIN_YEU:
        return "🪫 Pin dự phòng yếu (" + String(k.phanTramPin) + "%). Đã KHÓA VAN GAS để tiết kiệm pin và an toàn.\n"
               "Cảm biến vẫn giám sát. Gửi /molai khi đã có điện lại.";
      case LoaiSuKien::DA_RESET:
        return "🔄 Hệ thống đã được RESET: quạt tắt, cửa sổ đóng, van gas mở lại. Tiếp tục giám sát bình thường.";
      case LoaiSuKien::TU_CHOI_RESET:
        return "⛔ Chưa thể reset: nồng độ gas chưa về mức an toàn (" +
               String(tenTrangThai(k.trangThai)) + ", ADC = " + String(k.adc) + "). Quạt và cửa sổ vẫn hoạt động.";
    }
    return "";
  }

  void xuLyTinNhan(int soTin) {
    for (int i = 0; i < soTin; i++) {
      const telegramMessage& tin = bot.messages[i];
      if (tin.chat_id != String(TELEGRAM_CHAT_ID)) {   // Chi chu nha moi duoc dieu khien
        bot.sendMessage(tin.chat_id, "Bạn không có quyền điều khiển thiết bị này.", "");
        continue;
      }
      String lenh = tin.text;
      lenh.trim();
      int viTriA = lenh.indexOf('@');                  // "/trangthai@TenBot" trong nhom
      if (viTriA > 0) lenh = lenh.substring(0, viTriA);

      if (lenh == "/trangthai") {
        bot.sendMessage(tin.chat_id, noiDungTrangThai(), "");
      } else if (lenh == "/tatcoi") {
        LenhTuXa l = LenhTuXa::TAT_COI;
        xQueueSend(hangLenh, &l, 0);
      } else if (lenh == "/molai") {
        LenhTuXa l = LenhTuXa::MO_LAI_VAN;
        xQueueSend(hangLenh, &l, 0);
      } else if (lenh == "/reset") {
        LenhTuXa l = LenhTuXa::RESET;
        xQueueSend(hangLenh, &l, 0);
      } else {  // /start, /trogiup, hoac lenh la
        bot.sendMessage(tin.chat_id,
          "🤖 Bot giám sát gas nhà bếp\n"
          "/trangthai – xem nồng độ gas, van, quạt, nguồn\n"
          "/tatcoi – tạm tắt còi 2 phút\n"
          "/molai – mở lại van gas (chỉ khi đã an toàn)\n"
          "/reset – tắt quạt, đóng cửa, mở van, chạy lại bình thường (chỉ khi đã an toàn)\n"
          "/trogiup – danh sách lệnh", "");
      }
    }
  }

  void tacVuTelegram(void*) {
    WiFi.mode(WIFI_STA);
    WiFi.setAutoReconnect(true);
    WiFi.begin(WIFI_SSID, WIFI_MAT_KHAU);
    ketNoiTls.setCACert(TELEGRAM_CERTIFICATE_ROOT);  // Chung chi goc cua api.telegram.org (co san trong thu vien)

    uint32_t lanThuWifi = millis();
    uint32_t lanHoiCuoi = 0;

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

      // 1) Gui cac su kien dang cho. Chi xoa khoi hang doi khi gui thanh cong.
      SuKien k;
      while (xQueuePeek(hangSuKien, &k, 0) == pdTRUE) {
        if (!bot.sendMessage(TELEGRAM_CHAT_ID, noiDungSuKien(k), "")) break;
        xQueueReceive(hangSuKien, &k, 0);
      }

      // 2) Nhan lenh tu nguoi dung
      if (millis() - lanHoiCuoi >= CHU_KY_HOI_TELEGRAM_MS) {
        lanHoiCuoi = millis();
        int soTin = bot.getUpdates(bot.last_message_received + 1);
        while (soTin > 0) {
          xuLyTinNhan(soTin);
          soTin = bot.getUpdates(bot.last_message_received + 1);
        }
      }
      vTaskDelay(pdMS_TO_TICKS(100));
    }
  }
}  // namespace

namespace CanhBaoTuXa {

void batDau() {
  hangSuKien = xQueueCreate(SO_SU_KIEN_TOI_DA, sizeof(SuKien));
  hangLenh   = xQueueCreate(4, sizeof(LenhTuXa));
  // Ngan xep 10 KB: TLS (mbedTLS) can nhieu bo nho. Uu tien thap hon loop().
  xTaskCreatePinnedToCore(tacVuTelegram, "Telegram", 10240, nullptr, 1, nullptr, 0);
}

void capNhatAnhChup(const AnhChupHeThong& a) {
  portENTER_CRITICAL(&khoaAnhChup);
  anhChup = a;
  portEXIT_CRITICAL(&khoaAnhChup);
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

bool layLenh(LenhTuXa& lenh) {
  return hangLenh && xQueueReceive(hangLenh, &lenh, 0) == pdTRUE;
}

bool daKetNoiWifi() { return wifiOk; }

}  // namespace CanhBaoTuXa
