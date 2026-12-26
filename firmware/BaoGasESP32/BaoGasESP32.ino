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
#include "CauHinh.h"
#include "ChiaSe.h"
#include "CamBienGas.h"
#include "ChapHanh.h"
#include "CanhBaoTuXa.h"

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
