/*
 * ChiaSe.h - Kieu du lieu dung chung giua vong lap dieu khien (loi 1)
 *            va tac vu gui canh bao Telegram (loi 0)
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

enum class LoaiSuKien : uint8_t {
  SAN_SANG,             // Lam nong xong, bat dau giam sat
  PHAT_HIEN_RO_GAS,     // Vao trang thai RO GAS (do nong do hoac loi cam bien)
  NHAC_LAI_RO_GAS,
  HET_GAS_CHO_RESET,    // Dang RO GAS nhung nong do da xuong duoi nguong: nhac bam RESET
  MAT_DIEN_LUOI,
  CO_DIEN_LAI,
  PIN_YEU,
  DA_RESET,             // Reset thanh cong: ve BINH THUONG
  TAT_COI_CON_GAS       // Bam RESET luc con gas / cam bien loi: chi tat coi, giu nguyen RO GAS
};

struct SuKien {
  LoaiSuKien  loai;
  TrangThai   trangThai;
  LyDoBaoDong lyDo;
  uint16_t    adc;
  uint8_t     phanTramPin;
  bool        loiCamBien;
};
