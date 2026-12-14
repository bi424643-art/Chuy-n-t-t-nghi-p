/*
 * ===========================================================================
 *  HE THONG GIAM SAT RO RI KHI GAS NHA BEP
 *  Canh bao tai cho + thong gio tu dong + khoa van gas + canh bao tu xa
 *  Telegram + nguon du phong UPS - Vi dieu khien ESP32
 * ===========================================================================
 *  Kien truc phan mem:
 *   - Loi 1 (loop): doc MQ-2 moi 100 ms, loc trung binh truot, may trang thai,
 *     dieu khien LED/coi/servo/quat/van. Hoan toan KHONG dung delay() -> dinh
 *     thoi bang millis(), khong bao gio bi chan.
 *   - Loi 0 (tac vu FreeRTOS): Wi-Fi + Telegram. Mat mang khong anh huong
 *     viec bao dong va xu ly tai cho.
 *
 *  May trang thai:
 *   KHOI_DONG --(lam nong 30 s)--> AN_TOAN <--> CANH_BAO <--> NGUY_HIEM
 *        bat ky trang thai nao --(ADC bat thuong > 3 s)--> LOI_CAM_BIEN
 *        LOI_CAM_BIEN --(hop le lien tuc 5 s)--> danh gia lai theo ADC
 *
 *  Van gas: dong khi KHOI_DONG; bi CHOT KHOA khi vao NGUY_HIEM hoac
 *  LOI_CAM_BIEN. Chi mo lai khi da AN_TOAN VA nguoi dung xac nhan
 *  (giu nut 3 s, gui /molai, hoac bam nut RESET / gui /reset).
 *
 *  Nut RESET: dua he thong ve hoat dong binh thuong ngay lap tuc: tat quat
 *  (bo giai doan thong gio bo sung), servo gap cua lai, mo lai van, bat lai
 *  coi. Chi thuc hien khi nong do gas da ve muc AN_TOAN; neu chua an toan
 *  thi tu choi (coi bip dai) vi quat va cua dang can de thoat khi.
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

TrangThai trangThai = TrangThai::KHOI_DONG;
uint32_t  thoiDiemVaoTrangThai = 0;

bool     vanBiKhoa = false;          // Chot khoa van sau su co
bool     nguyHiemDoQuaHan = false;   // NGUY_HIEM vi canh bao keo dai qua lau
bool     dangTatCoi = false;
uint32_t tatCoiDen = 0;
bool     dangThongGioBoSung = false;
uint32_t thongGioBoSungDen = 0;
uint32_t bipXacNhanDen = 0;          // Tieng bip ngan phan hoi thao tac nut
uint32_t lanNhacLaiCuoi = 0;

bool coDienLuoiTruoc = true;
bool daBaoPinYeu = false;

// ---------------------------------------------------------------------------
void phatSuKien(LoaiSuKien loai, TrangThai cu = TrangThai::KHOI_DONG) {
  SuKien k{loai, trangThai, cu, camBien.adcLoc(), nguon.phanTramPin()};
  CanhBaoTuXa::guiSuKien(k);
}

// So sanh ADC voi 2 nguong, co vung tre (hysteresis) de tranh nhay qua lai
// khi gia tri dao dong quanh nguong.
TrangThai xacDinhMucNongDo(uint16_t adc, TrangThai hienTai) {
  if (hienTai == TrangThai::NGUY_HIEM) {
    if (nguyHiemDoQuaHan)  // Giu NGUY_HIEM den khi thuc su het gas
      return (adc > NGUONG_CANH_BAO - VUNG_TRE) ? TrangThai::NGUY_HIEM : TrangThai::AN_TOAN;
    if (adc > NGUONG_NGUY_HIEM - VUNG_TRE) return TrangThai::NGUY_HIEM;
    if (adc > NGUONG_CANH_BAO - VUNG_TRE)  return TrangThai::CANH_BAO;
    return TrangThai::AN_TOAN;
  }
  if (hienTai == TrangThai::CANH_BAO) {
    if (adc > NGUONG_NGUY_HIEM)            return TrangThai::NGUY_HIEM;
    if (adc > NGUONG_CANH_BAO - VUNG_TRE)  return TrangThai::CANH_BAO;
    return TrangThai::AN_TOAN;
  }
  if (adc > NGUONG_NGUY_HIEM) return TrangThai::NGUY_HIEM;
  if (adc > NGUONG_CANH_BAO)  return TrangThai::CANH_BAO;
  return TrangThai::AN_TOAN;
}

void chuyenTrangThai(TrangThai moi, uint32_t bayGio) {
  TrangThai cu = trangThai;
  if (moi == cu) return;
  trangThai = moi;
  thoiDiemVaoTrangThai = bayGio;

  // Muc do tang -> bat lai coi neu dang tat tam thoi
  if (mucNghiemTrong(moi) > mucNghiemTrong(cu)) dangTatCoi = false;

  if (moi == TrangThai::NGUY_HIEM || moi == TrangThai::LOI_CAM_BIEN) vanBiKhoa = true;
  if (moi != TrangThai::NGUY_HIEM) nguyHiemDoQuaHan = false;

  // Vua thoat su co -> quat chay them 1 luc de day not khi con sot
  if (moi == TrangThai::AN_TOAN && mucNghiemTrong(cu) > 0) {
    dangThongGioBoSung = true;
    thongGioBoSungDen = bayGio + THONG_GIO_BO_SUNG_MS;
  }

  if (cu == TrangThai::KHOI_DONG && moi == TrangThai::AN_TOAN) {
    phatSuKien(LoaiSuKien::SAN_SANG, cu);
  } else {
    phatSuKien(LoaiSuKien::DOI_TRANG_THAI, cu);
  }
  lanNhacLaiCuoi = bayGio;
  Serial.printf("# Trang thai: %s -> %s (ADC=%u)\n", tenTrangThai(cu), tenTrangThai(moi), camBien.adcLoc());
}

void capNhatTrangThai(uint32_t bayGio) {
  if (trangThai == TrangThai::KHOI_DONG && bayGio - thoiDiemVaoTrangThai < THOI_GIAN_LAM_NONG_MS)
    return;  // Chua lam nong xong: chua danh gia, chua xet loi (MQ-2 nguoi cho gia tri gia)

  if (camBien.dangLoi()) {
    chuyenTrangThai(TrangThai::LOI_CAM_BIEN, bayGio);
    return;
  }

  // Tu KHOI_DONG hoac vua phuc hoi loi: danh gia lai tu dau
  TrangThai goc = (trangThai == TrangThai::KHOI_DONG || trangThai == TrangThai::LOI_CAM_BIEN)
                    ? TrangThai::AN_TOAN : trangThai;
  TrangThai moi = xacDinhMucNongDo(camBien.adcLoc(), goc);

  // Canh bao keo dai: thong gio khong ha duoc nong do -> nang len NGUY HIEM
  if (moi == TrangThai::CANH_BAO && trangThai == TrangThai::CANH_BAO &&
      bayGio - thoiDiemVaoTrangThai >= CANH_BAO_TOI_DA_MS) {
    moi = TrangThai::NGUY_HIEM;
    nguyHiemDoQuaHan = true;
  }
  chuyenTrangThai(moi, bayGio);
}

// ---------------------------------------------------------------------------
void tamTatCoi(uint32_t bayGio) {
  if (mucNghiemTrong(trangThai) == 0) return;   // Khong co gi de tat
  dangTatCoi = true;
  tatCoiDen = bayGio + TAT_COI_TAM_THOI_MS;
  phatSuKien(LoaiSuKien::DA_TAT_COI);
}

void yeuCauMoLaiVan(uint32_t bayGio) {
  if (!vanBiKhoa) {
    bipXacNhanDen = bayGio + 80;
    return;
  }
  if (trangThai == TrangThai::AN_TOAN) {
    vanBiKhoa = false;
    bipXacNhanDen = bayGio + 300;
    phatSuKien(LoaiSuKien::VAN_DA_MO_LAI);
  } else {
    phatSuKien(LoaiSuKien::TU_CHOI_MO_VAN);
  }
}

// Reset he thong ve hoat dong binh thuong (nut RESET hoac lenh /reset).
// Chi cho phep khi nong do gas da AN_TOAN: luc con gas, quat va cua so dang
// lam nhiem vu thoat khi, van gas mo ra luc nay la nguy hiem.
void resetHeThong(uint32_t bayGio) {
  if (trangThai != TrangThai::AN_TOAN) {
    bipXacNhanDen = bayGio + 1000;   // Bip dai 1 s = tu choi
    phatSuKien(LoaiSuKien::TU_CHOI_RESET);
    Serial.printf("# Tu choi RESET: dang %s (ADC=%u)\n", tenTrangThai(trangThai), camBien.adcLoc());
    return;
  }
  dangThongGioBoSung = false;        // Quat tat, servo gap cua lai
  vanBiKhoa = false;                 // Van gas mo lai
  dangTatCoi = false;
  bipXacNhanDen = bayGio + 300;
  phatSuKien(LoaiSuKien::DA_RESET);
  Serial.println("# RESET: quat tat, cua dong, van mo lai");
}

// Nut RESET rieng (GPIO32): bam la reset, co chong doi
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

// Nut nhan: nhan ngan = tam tat coi; giu 3 s = mo lai van gas
void xuLyNutNhan(uint32_t bayGio) {
  static bool     docTruoc = HIGH, onDinh = HIGH, daXuLyGiu = false;
  static uint32_t tDoi = 0, tNhan = 0;

  bool doc = digitalRead(PIN_NUT_NHAN);
  if (doc != docTruoc) { docTruoc = doc; tDoi = bayGio; }

  if (bayGio - tDoi >= CHONG_DOI_NUT_MS && doc != onDinh) {
    onDinh = doc;
    if (onDinh == LOW) {           // Vua nhan xuong
      tNhan = bayGio;
      daXuLyGiu = false;
    } else if (!daXuLyGiu) {       // Nha ra truoc 3 s -> nhan ngan
      tamTatCoi(bayGio);
      bipXacNhanDen = bayGio + 60;
    }
  }
  if (onDinh == LOW && !daXuLyGiu && bayGio - tNhan >= NHAN_GIU_MO_VAN_MS) {
    daXuLyGiu = true;
    yeuCauMoLaiVan(bayGio);
  }
}

void xuLyLenhTuXa(uint32_t bayGio) {
  LenhTuXa lenh;
  while (CanhBaoTuXa::layLenh(lenh)) {
    if (lenh == LenhTuXa::TAT_COI) {
      if (mucNghiemTrong(trangThai) == 0) phatSuKien(LoaiSuKien::DA_TAT_COI);  // Van tra loi cho nguoi dung
      else tamTatCoi(bayGio);
    } else if (lenh == LenhTuXa::MO_LAI_VAN) {
      if (!vanBiKhoa) phatSuKien(LoaiSuKien::VAN_DA_MO_LAI);
      else yeuCauMoLaiVan(bayGio);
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
  if (!nguon.coDienLuoi() && nguon.pinYeu() && !daBaoPinYeu) {
    daBaoPinYeu = true;
    // Van thuong dong ton ~6 W de giu mo -> khoa van truoc khi pin can de:
    // (1) keo dai thoi gian giam sat, (2) van o trang thai an toan khi he thong tat han.
    vanBiKhoa = true;
    phatSuKien(LoaiSuKien::PIN_YEU);
  }
}

// ---------------------------------------------------------------------------
// Xuat tin hieu ra co cau chap hanh theo trang thai hien tai.
// Nhip nhay/bip tinh tu millis() nen khong can delay().
void dieuKhienDauRa(uint32_t bayGio) {
  bool nhayCham = (bayGio / 500) % 2;
  bool coi = false;

  if (dangTatCoi && (int32_t)(bayGio - tatCoiDen) >= 0) dangTatCoi = false;
  if (dangThongGioBoSung && (int32_t)(bayGio - thongGioBoSungDen) >= 0) dangThongGioBoSung = false;

  switch (trangThai) {
    case TrangThai::KHOI_DONG:
      chapHanh.datLed(false, nhayCham, false);
      chapHanh.datGocCua(GOC_CUA_DONG);
      chapHanh.datQuat(QUAT_TAT);
      break;

    case TrangThai::AN_TOAN:
      // Den do loe 150 ms moi 2 s = nhac van dang bi khoa
      chapHanh.datLed(true, false, vanBiKhoa && (bayGio % 2000) < 150);
      chapHanh.datGocCua(dangThongGioBoSung ? GOC_CUA_MO : GOC_CUA_DONG);
      chapHanh.datQuat(dangThongGioBoSung ? QUAT_BO_SUNG : QUAT_TAT);
      break;

    case TrangThai::CANH_BAO:
      chapHanh.datLed(false, true, false);
      coi = (bayGio % 1000) < 200;                   // "Tit... tit..." 1 lan/giay
      chapHanh.datGocCua(GOC_CUA_MO);
      chapHanh.datQuat(QUAT_CANH_BAO);
      break;

    case TrangThai::NGUY_HIEM:
      chapHanh.datLed(false, false, true);
      coi = (bayGio % 500) < 400;                    // Hu gan nhu lien tuc
      chapHanh.datGocCua(GOC_CUA_MO);
      chapHanh.datQuat(QUAT_NGUY_HIEM);
      break;

    case TrangThai::LOI_CAM_BIEN: {
      chapHanh.datLed(false, nhayCham, !nhayCham);   // Vang/do nhay luan phien
      uint32_t t = bayGio % 5000;                    // 3 tieng bip ngan moi 5 s
      coi = t < 900 && (t % 300) < 120;
      chapHanh.datGocCua(GOC_CUA_MO);                // Khong biet nong do -> thong gio phong ngua
      chapHanh.datQuat(QUAT_LOI);
      break;
    }
  }

  if (dangTatCoi) coi = false;
  if ((int32_t)(bayGio - bipXacNhanDen) < 0) coi = true;
  chapHanh.datCoi(coi);

  bool choPhepMoVan = !vanBiKhoa &&
                      (trangThai == TrangThai::AN_TOAN || trangThai == TrangThai::CANH_BAO);
  chapHanh.datVanGas(choPhepMoVan);
}

void nhacLaiKhiNguyHiem(uint32_t bayGio) {
  if (trangThai == TrangThai::NGUY_HIEM && bayGio - lanNhacLaiCuoi >= NHAC_LAI_NGUY_HIEM_MS) {
    lanNhacLaiCuoi = bayGio;
    phatSuKien(LoaiSuKien::NHAC_LAI_NGUY_HIEM);
  }
}

void capNhatAnhChupVaLog(uint32_t bayGio) {
  static uint32_t lanChupCuoi = 0, lanLogCuoi = 0;

  if (bayGio - lanChupCuoi >= 250) {
    lanChupCuoi = bayGio;
    AnhChupHeThong a;
    a.trangThai = trangThai;
    a.adc = camBien.adcLoc();
    a.vanMo = chapHanh.vanDangMo();
    a.vanBiKhoa = vanBiKhoa;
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
  pinMode(PIN_NUT_NHAN, INPUT_PULLUP);
  pinMode(PIN_NUT_RESET, INPUT_PULLUP);

  camBien.batDau();
  if (CO_MODULE_UPS) nguon.batDau();
  CanhBaoTuXa::batDau();

  thoiDiemVaoTrangThai = millis();
  Serial.println("# He thong bao gas ESP32 - dang lam nong cam bien MQ-2...");
  Serial.println("ms,adc_tho,adc_loc,trang_thai,van_mo,quat,goc_cua,dien_luoi,ap_pin,wifi");
}

void loop() {
  uint32_t bayGio = millis();

  if (camBien.capNhat(bayGio)) capNhatTrangThai(bayGio);
  giamSatNguon(bayGio);
  xuLyNutNhan(bayGio);
  xuLyNutReset(bayGio);
  xuLyLenhTuXa(bayGio);
  nhacLaiKhiNguyHiem(bayGio);
  dieuKhienDauRa(bayGio);
  capNhatAnhChupVaLog(bayGio);
}
