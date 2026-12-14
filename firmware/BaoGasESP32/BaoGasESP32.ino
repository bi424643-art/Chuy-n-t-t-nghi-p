/*
 * ===========================================================================
 *  HE THONG GIAM SAT RO RI KHI GAS NHA BEP
 *  Canh bao tai cho + thong gio tu dong + khoa van gas + canh bao tu xa
 *  Telegram + nguon du phong UPS - Vi dieu khien ESP32
 * ===========================================================================
 *  Kien truc phan mem:
 *   - Loi 1 (loop): doc MQ-2 moi 100 ms, loc trung binh truot, xet nguong,
 *     dieu khien LED/coi/servo/quat/van. Hoan toan KHONG dung delay() -> dinh
 *     thoi bang millis(), khong bao gio bi chan.
 *   - Loi 0 (tac vu FreeRTOS): Wi-Fi + Telegram. Mat mang khong anh huong
 *     viec bao dong va xu ly tai cho.
 *
 *  Chi 2 trang thai, 1 nguong:
 *   KHOI_DONG --(lam nong 30 s)--> BINH_THUONG --(ADC > NGUONG_RO_GAS
 *                                                 hoac loi cam bien)--> RO_GAS
 *   RO_GAS --(bam nut RESET / gui /reset, ADC < NGUONG - VUNG_TRE)--> BINH_THUONG
 *
 *   BINH_THUONG: den xanh, van gas mo, quat tat, cua so dong, coi tat.
 *   RO_GAS:      den do, coi hu, van gas DONG, servo mo cua 90 do, quat 100 %.
 *                Trang thai nay duoc GIU NGUYEN ke ca khi gas da tan, cho den
 *                khi nguoi dung bam RESET. Neu bam RESET luc nong do chua
 *                xuong duoi nguong thi he thong tu choi (coi bip dai 1 s).
 * ===========================================================================
 */
#include "CauHinh.h"
#include "ChiaSe.h"
#include "CamBienGas.h"
#include "ChapHanh.h"
#include "NguonDuPhong.h"
#include "CanhBaoTuXa.h"

CamBienGas   camBien;
ChapHanh     chapHanh;
NguonDuPhong nguon;

TrangThai   trangThai = TrangThai::KHOI_DONG;
LyDoBaoDong lyDo = LyDoBaoDong::KHONG;
uint32_t    thoiDiemKhoiDong = 0;

bool     dangTatCoi = false;         // Tat coi tu xa (/tatcoi), het tac dung khi RESET
bool     daBaoHetGas = false;        // Da nhan "gas da tan, hay bam RESET" chua
uint32_t bipXacNhanDen = 0;          // Tieng bip phan hoi khi bam nut
uint32_t lanNhacLaiCuoi = 0;

bool coDienLuoiTruoc = true;
bool daBaoPinYeu = false;

// ---------------------------------------------------------------------------
void phatSuKien(LoaiSuKien loai) {
  SuKien k{loai, trangThai, lyDo, camBien.adcLoc(), nguon.phanTramPin(), camBien.dangLoi()};
  CanhBaoTuXa::guiSuKien(k);
}

// Nong do da xuong du thap de cho phep RESET chua (co vung tre)
bool nongDoDaAnToan() {
  return !camBien.dangLoi() && camBien.adcLoc() < NGUONG_RO_GAS - VUNG_TRE;
}

void baoDong(LyDoBaoDong ld, uint32_t bayGio) {
  trangThai = TrangThai::RO_GAS;
  lyDo = ld;
  daBaoHetGas = false;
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

  // Dang RO GAS: giu nguyen. Neu gas da tan thi nhan 1 lan de nguoi dung biet bam RESET.
  if (nongDoDaAnToan() && !daBaoHetGas) {
    daBaoHetGas = true;
    phatSuKien(LoaiSuKien::HET_GAS_CHO_RESET);
  } else if (!nongDoDaAnToan()) {
    daBaoHetGas = false;
  }
}

// ---------------------------------------------------------------------------
// RESET (nut GPIO32 hoac lenh /reset): dua he thong ve BINH THUONG.
// Chi cho phep khi nong do da xuong duoi nguong: luc con gas, quat va cua so
// dang thoat khi, mo van gas ra luc nay la nguy hiem.
void resetHeThong(uint32_t bayGio) {
  if (trangThai == TrangThai::KHOI_DONG) return;   // Dang lam nong: bo qua
  if (!nongDoDaAnToan()) {
    bipXacNhanDen = bayGio + 1000;   // Bip dai 1 s = tu choi
    phatSuKien(LoaiSuKien::TU_CHOI_RESET);
    Serial.printf("# Tu choi RESET (ADC=%u, loi=%d)\n", camBien.adcLoc(), camBien.dangLoi());
    return;
  }
  trangThai = TrangThai::BINH_THUONG;
  lyDo = LyDoBaoDong::KHONG;
  dangTatCoi = false;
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

void xuLyLenhTuXa(uint32_t bayGio) {
  LenhTuXa lenh;
  while (CanhBaoTuXa::layLenh(lenh)) {
    if (lenh == LenhTuXa::TAT_COI) {
      if (trangThai == TrangThai::RO_GAS) dangTatCoi = true;
      phatSuKien(LoaiSuKien::DA_TAT_COI);
    } else if (lenh == LenhTuXa::RESET) {
      resetHeThong(bayGio);
    }
  }
}

void giamSatNguon(uint32_t bayGio) {
  if (!CO_MODULE_UPS || !nguon.capNhat(bayGio)) return;

  if (nguon.coDienLuoi() != coDienLuoiTruoc) {
    coDienLuoiTruoc = nguon.coDienLuoi();
    phatSuKien(coDienLuoiTruoc ? LoaiSuKien::CO_DIEN_LAI : LoaiSuKien::MAT_DIEN_LUOI);
    if (coDienLuoiTruoc) daBaoPinYeu = false;
  }
  // Van thuong dong (NC) tu dong lai khi pin can, nen chi can bao truoc
  if (!nguon.coDienLuoi() && nguon.pinYeu() && !daBaoPinYeu) {
    daBaoPinYeu = true;
    phatSuKien(LoaiSuKien::PIN_YEU);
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
      coi = !dangTatCoi && (bayGio % 500) < 400;   // Hu gan nhu lien tuc
      chapHanh.datGocCua(GOC_CUA_MO);
      chapHanh.datQuat(QUAT_HUT);
      chapHanh.datVanGas(false);
      break;
  }

  if ((int32_t)(bayGio - bipXacNhanDen) < 0) coi = true;
  chapHanh.datCoi(coi);
}

void nhacLaiKhiRoGas(uint32_t bayGio) {
  if (trangThai == TrangThai::RO_GAS && !nongDoDaAnToan() &&
      bayGio - lanNhacLaiCuoi >= NHAC_LAI_RO_GAS_MS) {
    lanNhacLaiCuoi = bayGio;
    phatSuKien(LoaiSuKien::NHAC_LAI_RO_GAS);
  }
}

void capNhatAnhChupVaLog(uint32_t bayGio) {
  static uint32_t lanChupCuoi = 0, lanLogCuoi = 0;

  if (bayGio - lanChupCuoi >= 250) {
    lanChupCuoi = bayGio;
    AnhChupHeThong a;
    a.trangThai = trangThai;
    a.lyDo = lyDo;
    a.adc = camBien.adcLoc();
    a.loiCamBien = camBien.dangLoi();
    a.vanMo = chapHanh.vanDangMo();
    a.coiDangTat = dangTatCoi;
    a.tocDoQuat = chapHanh.tocDoQuat();
    a.gocCua = chapHanh.gocCua();
    a.coUps = CO_MODULE_UPS;
    a.coDienLuoi = nguon.coDienLuoi();
    a.apPin = nguon.dienApPin();
    a.phanTramPin = nguon.phanTramPin();
    a.thoiGianChayGiay = bayGio / 1000;
    CanhBaoTuXa::capNhatAnhChup(a);
  }

  // Dong CSV de ve do thi bang Serial Plotter / Excel khi lam bao cao
  if (bayGio - lanLogCuoi >= CHU_KY_GHI_LOG_MS) {
    lanLogCuoi = bayGio;
    Serial.printf("%lu,%u,%u,%u,%d,%u,%u,%d,%.2f,%d\n",
                  (unsigned long)bayGio, camBien.adcTho(), camBien.adcLoc(),
                  (unsigned)trangThai, chapHanh.vanDangMo(), chapHanh.tocDoQuat(),
                  chapHanh.gocCua(), nguon.coDienLuoi(), nguon.dienApPin(),
                  CanhBaoTuXa::daKetNoiWifi());
  }
}

// ---------------------------------------------------------------------------
void setup() {
  chapHanh.batDau();           // Dau tien: dong van, tat quat, dong cua
  Serial.begin(115200);
  pinMode(PIN_NUT_RESET, INPUT_PULLUP);

  camBien.batDau();
  if (CO_MODULE_UPS) nguon.batDau();
  CanhBaoTuXa::batDau();

  thoiDiemKhoiDong = millis();
  Serial.println("# He thong bao gas ESP32 - dang lam nong cam bien MQ-2...");
  Serial.println("ms,adc_tho,adc_loc,trang_thai,van_mo,quat,goc_cua,dien_luoi,ap_pin,wifi");
}

void loop() {
  uint32_t bayGio = millis();

  if (camBien.capNhat(bayGio)) capNhatTrangThai(bayGio);
  giamSatNguon(bayGio);
  xuLyNutReset(bayGio);
  xuLyLenhTuXa(bayGio);
  nhacLaiKhiRoGas(bayGio);
  dieuKhienDauRa(bayGio);
  capNhatAnhChupVaLog(bayGio);
}
