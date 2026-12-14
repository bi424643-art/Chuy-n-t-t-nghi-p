/*
 * ChiaSe.h - Kieu du lieu dung chung giua vong lap dieu khien (loi 1)
 *            va tac vu canh bao tu xa Telegram (loi 0)
 */
#pragma once
#include <Arduino.h>

enum class TrangThai : uint8_t {
  KHOI_DONG,     // Dang lam nong cam bien
  AN_TOAN,
  CANH_BAO,
  NGUY_HIEM,
  LOI_CAM_BIEN
};

inline const char* tenTrangThai(TrangThai t) {
  switch (t) {
    case TrangThai::KHOI_DONG:    return "KHOI DONG";
    case TrangThai::AN_TOAN:      return "AN TOAN";
    case TrangThai::CANH_BAO:     return "CANH BAO";
    case TrangThai::NGUY_HIEM:    return "NGUY HIEM";
    case TrangThai::LOI_CAM_BIEN: return "LOI CAM BIEN";
  }
  return "?";
}

// Muc nghiem trong de biet trang thai moi "tang" hay "giam"
inline uint8_t mucNghiemTrong(TrangThai t) {
  switch (t) {
    case TrangThai::CANH_BAO:     return 1;
    case TrangThai::LOI_CAM_BIEN: return 2;
    case TrangThai::NGUY_HIEM:    return 3;
    default:                      return 0;
  }
}

// Anh chup trang thai he thong, tac vu Telegram doc de tra loi lenh /trangthai
struct AnhChupHeThong {
  TrangThai trangThai = TrangThai::KHOI_DONG;
  uint16_t  adc = 0;
  bool      vanMo = false;
  bool      vanBiKhoa = false;   // Da chot khoa, can xac nhan thu cong moi mo lai
  bool      coiDangTat = false;
  uint8_t   tocDoQuat = 0;       // 0..255
  uint8_t   gocCua = 0;
  bool      coUps = false;
  bool      coDienLuoi = true;
  float     apPin = 0;
  uint8_t   phanTramPin = 0;
  uint32_t  thoiGianChayGiay = 0;
};

enum class LoaiSuKien : uint8_t {
  SAN_SANG,             // Lam nong xong, bat dau giam sat
  DOI_TRANG_THAI,
  NHAC_LAI_NGUY_HIEM,
  DA_TAT_COI,
  VAN_DA_MO_LAI,
  TU_CHOI_MO_VAN,       // Yeu cau mo van khi chua an toan
  MAT_DIEN_LUOI,
  CO_DIEN_LAI,
  PIN_YEU,
  DA_RESET,             // Nguoi dung reset: tat quat, dong cua, mo lai van
  TU_CHOI_RESET         // Reset khi nong do gas chua ve muc an toan
};

struct SuKien {
  LoaiSuKien loai;
  TrangThai  trangThai;
  TrangThai  trangThaiCu;
  uint16_t   adc;
  uint8_t    phanTramPin;
};

enum class LenhTuXa : uint8_t {
  TAT_COI,
  MO_LAI_VAN,
  RESET
};
