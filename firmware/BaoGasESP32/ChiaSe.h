/*
 * ChiaSe.h - Kieu du lieu dung chung giua vong lap dieu khien (loi 1)
 *            va tac vu canh bao tu xa Telegram (loi 0)
 */
#pragma once
#include <Arduino.h>

// He thong chi co 2 trang thai hoat dong: BINH THUONG (den xanh) va RO GAS (den do).
// KHOI_DONG chi la giai doan cho cam bien lam nong sau khi cap nguon.
enum class TrangThai : uint8_t {
  KHOI_DONG,     // Dang lam nong cam bien (den xanh nhay)
  BINH_THUONG,   // Den xanh
  RO_GAS         // Den do. Giu nguyen cho den khi bam RESET.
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

// Anh chup trang thai he thong, tac vu Telegram doc de tra loi lenh /trangthai
struct AnhChupHeThong {
  TrangThai   trangThai = TrangThai::KHOI_DONG;
  LyDoBaoDong lyDo = LyDoBaoDong::KHONG;
  uint16_t    adc = 0;
  bool        loiCamBien = false;
  bool        vanMo = false;
  bool        coiDangTat = false;
  uint8_t     tocDoQuat = 0;       // 0..255
  uint8_t     gocCua = 0;
  bool        coUps = false;
  bool        coDienLuoi = true;
  float       apPin = 0;
  uint8_t     phanTramPin = 0;
  uint32_t    thoiGianChayGiay = 0;
};

enum class LoaiSuKien : uint8_t {
  SAN_SANG,             // Lam nong xong, bat dau giam sat
  PHAT_HIEN_RO_GAS,     // Vao trang thai RO GAS (do nong do hoac loi cam bien)
  NHAC_LAI_RO_GAS,
  HET_GAS_CHO_RESET,    // Dang RO GAS nhung nong do da xuong duoi nguong: nhac bam RESET
  DA_TAT_COI,
  MAT_DIEN_LUOI,
  CO_DIEN_LAI,
  PIN_YEU,
  DA_RESET,             // Reset thanh cong: ve BINH THUONG
  TU_CHOI_RESET         // Reset khi nong do chua xuong duoi nguong / cam bien dang loi
};

struct SuKien {
  LoaiSuKien  loai;
  TrangThai   trangThai;
  LyDoBaoDong lyDo;
  uint16_t    adc;
  uint8_t     phanTramPin;
  bool        loiCamBien;
};

enum class LenhTuXa : uint8_t {
  TAT_COI,
  RESET
};
