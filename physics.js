/**
 * MÔ HÌNH VẬT LÝ CHUẨN SÁCH GIÁO KHOA (HÌNH 9.1) MỞ RỘNG GIỚI HẠN QUANG ĐIỆN:
 * THÍ NGHIỆM CỦA HERTZ NĂM 1887 & SO SÁNH KIM LOẠI THƯỜNG VỚI KIM LOẠI KIỀM / KIỀM THỔ
 *
 * Hai nhóm kim loại đối chứng:
 * - Kim loại thông thường (Zn, Al, Cu): λ0 từ 0,30 đến 0,36 μm (vùng tử ngoại)
 *   -> Phải có tia tử ngoại mới bật được electron; ánh sáng nhìn thấy không gây quang điện.
 * - Kim loại kiềm & kiềm thổ (Ca, Na, K, Cs): λ0 từ 0,43 đến 0,58 μm (vùng ánh sáng nhìn thấy)
 *   -> Dễ xảy ra quang điện! Chỉ cần chiếu ánh sáng thường (tím, lam, lục...) hoặc chiếu qua
 *      kính thủy tinh chặn tia UV là đã bật quang electron làm giảm góc lệch kim tĩnh điện kế.
 */

const SGK_METALS = {
  Zn: {
    symbol: 'Zn',
    name: 'Tấm kẽm (Zn)',
    group: 'common',
    groupLabel: 'Kim loại thường',
    lambda0Um: 0.35,
    regionLabel: 'Tia tử ngoại',
    uvYield: 1.0,
    visYield: 0,
    plateFillLight: '#E2E8F0',
    plateFillDark: '#CBD5E1',
    plateStroke: '#1E293B'
  },
  Al: {
    symbol: 'Al',
    name: 'Tấm nhôm (Al)',
    group: 'common',
    groupLabel: 'Kim loại thường',
    lambda0Um: 0.36,
    regionLabel: 'Tia tử ngoại',
    uvYield: 1.08,
    visYield: 0,
    plateFillLight: '#F1F5F9',
    plateFillDark: '#CBD5E1',
    plateStroke: '#334155'
  },
  Cu: {
    symbol: 'Cu',
    name: 'Tấm đồng (Cu)',
    group: 'common',
    groupLabel: 'Kim loại thường',
    lambda0Um: 0.30,
    regionLabel: 'Tia tử ngoại',
    uvYield: 0.78,
    visYield: 0,
    plateFillLight: '#FED7AA',
    plateFillDark: '#FDBA74',
    plateStroke: '#9A3412'
  },
  Ca: {
    symbol: 'Ca',
    name: 'Tấm canxi (Ca)',
    group: 'alkali',
    groupLabel: 'Kim loại kiềm thổ',
    lambda0Um: 0.43,
    regionLabel: 'Ánh sáng nhìn thấy (tím)',
    uvYield: 1.15,
    visYield: 0.78,
    plateFillLight: '#E0E7FF',
    plateFillDark: '#C7D2FE',
    plateStroke: '#3730A3'
  },
  Na: {
    symbol: 'Na',
    name: 'Tấm natri (Na)',
    group: 'alkali',
    groupLabel: 'Kim loại kiềm',
    lambda0Um: 0.50,
    regionLabel: 'Ánh sáng nhìn thấy (lam, lục)',
    uvYield: 1.25,
    visYield: 1.05,
    plateFillLight: '#E0F2FE',
    plateFillDark: '#BAE6FD',
    plateStroke: '#0369A1'
  },
  K: {
    symbol: 'K',
    name: 'Tấm kali (K)',
    group: 'alkali',
    groupLabel: 'Kim loại kiềm',
    lambda0Um: 0.55,
    regionLabel: 'Ánh sáng nhìn thấy (lục)',
    uvYield: 1.32,
    visYield: 1.22,
    plateFillLight: '#DCFCE7',
    plateFillDark: '#BBF7D0',
    plateStroke: '#15803D'
  },
  Cs: {
    symbol: 'Cs',
    name: 'Tấm xêzi (Cs)',
    group: 'alkali',
    groupLabel: 'Kim loại kiềm',
    lambda0Um: 0.58,
    regionLabel: 'Ánh sáng nhìn thấy (vàng, lục)',
    uvYield: 1.40,
    visYield: 1.35,
    plateFillLight: '#FEF9C3',
    plateFillDark: '#FDE68A',
    plateStroke: '#A16207'
  }
};

class HertzSGKModel {
  constructor() {
    this.defaults = {
      arcOn: false,
      lightSource: 'arc',      // 'arc' (Hồ quang: UV + nhìn thấy) | 'visible' (Ánh sáng thường: tím, lam, lục...)
      intensityPct: 100,       // 25% .. 150%
      filter: 'none',          // 'none' | 'uv_absorbing_glass' | 'quartz'
      metal: 'Zn',             // 'Zn' | 'Al' | 'Cu' | 'Ca' | 'Na' | 'K' | 'Cs'
      polarity: 'negative',    // 'negative' | 'positive'
      initialAngleDeg: 48      // 20° .. 60°
    };

    this.state = { ...this.defaults };

    // Tỷ lệ điện tích còn lại trên tấm kim loại [0 .. 1]
    this.chargeRatio = 1.0;

    // Góc lệch thực tế của kim điện kế (có quán tính cơ học nhẹ như kim thật)
    this.needleAngleDeg = this.defaults.initialAngleDeg;
    this.needleVelocity = 0;

    // Hiệu ứng tia nạp điện ngắn khi bấm "Tích điện lại"
    this.rechargeFlash = 0;

    // Danh sách hạt quang electron (e⁻) đang bay ra / bị hút lại
    this.photoelectrons = [];
    this.simTime = 0;
    this.spawnAccumulator = 0;

    // Dữ liệu lịch sử góc lệch α(t) cho đồ thị thời gian thực
    this.angleHistory = [];
    this.historySampleTimer = 0;
    for (let i = 0; i < 120; i++) {
      this.angleHistory.push(this.defaults.initialAngleDeg);
    }
  }

  getMetalInfo() {
    return SGK_METALS[this.state.metal] || SGK_METALS.Zn;
  }

  /**
   * Hệ số tia tử ngoại truyền tới tấm kim loại (3)
   */
  getUVTransmission() {
    if (!this.state.arcOn) return 0;
    if (this.state.lightSource === 'visible') return 0;        // Đèn ánh sáng thường không phát tia UV
    if (this.state.filter === 'uv_absorbing_glass') return 0;  // Kính thủy tinh hấp thụ tia UV
    if (this.state.filter === 'quartz') return 0.92;           // Thạch anh cho tia UV truyền qua
    return 1.0;
  }

  /**
   * Hệ số ánh sáng nhìn thấy (tím, lam, lục...) truyền tới tấm kim loại (3)
   * Kính thủy tinh trong suốt và thạch anh đều cho ánh sáng nhìn thấy đi qua dễ dàng!
   */
  getVisibleTransmission() {
    if (!this.state.arcOn) return 0;
    if (this.state.filter === 'uv_absorbing_glass') return 0.92;
    if (this.state.filter === 'quartz') return 0.95;
    return 1.0;
  }

  /**
   * Tính toán các đại lượng dẫn xuất cho hiển thị và động lực học
   */
  getDerivedState() {
    const metalInfo = this.getMetalInfo();
    const uvTrans = this.getUVTransmission();
    const visTrans = this.getVisibleTransmission();
    const intensityFactor = this.state.intensityPct / 100;

    // Hiệu suất quang điện tổng hợp từ thành phần tử ngoại + thành phần ánh sáng nhìn thấy:
    // - Với Zn, Al, Cu: visYield = 0 -> chỉ tia tử ngoại (uvTrans > 0) mới làm bật electron.
    // - Với Ca, Na, K, Cs (λ0 = 0,43..0,58 μm): visYield > 0 -> chỉ cần ánh sáng thường (tím, lam, lục...)
    //   hoặc ánh sáng đi qua kính thủy tinh chặn UV cũng làm bật mạnh các quang electron!
    let effectiveDrive = 0;
    if (this.state.arcOn) {
      if (this.state.lightSource === 'visible') {
        effectiveDrive = visTrans * metalInfo.visYield;
      } else {
        effectiveDrive = uvTrans * metalInfo.uvYield + visTrans * metalInfo.visYield * 0.55;
      }
    }

    const hasPhotoelectricEmission = effectiveDrive > 0.01;
    const emittedByVisibleOnly = hasPhotoelectricEmission && uvTrans === 0;

    const rawEmissionRate = hasPhotoelectricEmission
      ? Math.round(38 * intensityFactor * effectiveDrive)
      : 0;

    const isLosingCharge =
      hasPhotoelectricEmission &&
      this.state.polarity === 'negative' &&
      this.chargeRatio > 0.002;

    const targetAngleDeg = this.state.initialAngleDeg * this.chargeRatio;

    return {
      ...this.state,
      metalInfo,
      uvTrans,
      visTrans,
      effectiveDrive,
      hasPhotoelectricEmission,
      emittedByVisibleOnly,
      emissionRatePerSec: rawEmissionRate,
      isLosingCharge,
      chargeRatio: this.chargeRatio,
      chargePct: Math.round(this.chargeRatio * 100),
      targetAngleDeg,
      needleAngleDeg: Math.max(0, this.needleAngleDeg)
    };
  }

  rechargePlate() {
    this.chargeRatio = 1.0;
    this.rechargeFlash = 1.0;
    this.photoelectrons = [];
  }

  resetAll() {
    this.state = { ...this.defaults };
    this.chargeRatio = 1.0;
    this.needleAngleDeg = this.defaults.initialAngleDeg;
    this.needleVelocity = 0;
    this.rechargeFlash = 0;
    this.photoelectrons = [];
    this.angleHistory = [];
    for (let i = 0; i < 120; i++) {
      this.angleHistory.push(this.defaults.initialAngleDeg);
    }
  }

  step(dt) {
    const clampedDt = Math.min(dt, 0.05);
    this.simTime += clampedDt;

    if (this.rechargeFlash > 0) {
      this.rechargeFlash = Math.max(0, this.rechargeFlash - clampedDt * 2.4);
    }

    const derived = this.getDerivedState();

    // 1. Giảm điện tích âm khi các quang electron thoát đi xa khỏi tấm kim loại âm
    if (derived.isLosingCharge) {
      const intensityFactor = this.state.intensityPct / 100;
      const driveFactor = 0.32 + 0.68 * Math.sqrt(this.chargeRatio);
      const decayPerSec = 0.165 * intensityFactor * derived.effectiveDrive * driveFactor;
      this.chargeRatio = Math.max(0, this.chargeRatio - decayPerSec * clampedDt);
      if (this.chargeRatio < 0.003) {
        this.chargeRatio = 0;
      }
    }

    // 2. Động lực học kim điện kế
    const targetAngle = this.state.initialAngleDeg * this.chargeRatio;
    const stiffness = 38;
    const damping = 10.5;
    const accel = stiffness * (targetAngle - this.needleAngleDeg) - damping * this.needleVelocity;
    this.needleVelocity += accel * clampedDt;
    this.needleAngleDeg += this.needleVelocity * clampedDt;
    if (this.needleAngleDeg < 0) {
      this.needleAngleDeg = 0;
      this.needleVelocity = Math.max(0, this.needleVelocity);
    }

    // 3. Sinh & cập nhật các hạt quang electron (e⁻)
    if (derived.hasPhotoelectricEmission) {
      const spawnRate = 14 * (this.state.intensityPct / 100) * Math.min(1.6, derived.effectiveDrive);
      this.spawnAccumulator += spawnRate * clampedDt;
      while (this.spawnAccumulator >= 1) {
        this.spawnAccumulator -= 1;
        if (this.photoelectrons.length < 46) {
          this.spawnPhotoelectron();
        }
      }
    } else {
      this.spawnAccumulator = 0;
    }

    this.updatePhotoelectrons(clampedDt);

    // 4. Ghi mẫu đồ thị góc lệch α(t) mỗi 0.08s
    this.historySampleTimer += clampedDt;
    if (this.historySampleTimer >= 0.08) {
      this.historySampleTimer = 0;
      this.angleHistory.push(Math.max(0, this.needleAngleDeg));
      if (this.angleHistory.length > 120) {
        this.angleHistory.shift();
      }
    }
  }

  spawnPhotoelectron() {
    const u = 0.18 + Math.random() * 0.64;
    const v = 0.18 + Math.random() * 0.64;
    const isNegative = this.state.polarity === 'negative';

    this.photoelectrons.push({
      u,
      v,
      offsetX: 0,
      offsetY: 0,
      vx: -(58 + Math.random() * 44),
      vy: -(24 + Math.random() * 38) + (Math.random() - 0.5) * 20,
      age: 0,
      maxAge: isNegative ? (this.chargeRatio > 0.02 ? 1.25 : 0.75) : 0.68
    });
  }

  updatePhotoelectrons(dt) {
    const isNegative = this.state.polarity === 'negative';

    for (let i = this.photoelectrons.length - 1; i >= 0; i--) {
      const e = this.photoelectrons[i];
      e.age += dt;

      if (isNegative && this.chargeRatio > 0.015) {
        const push = 95 * this.chargeRatio;
        e.vx -= push * dt;
        e.vy -= push * 0.32 * dt;
      } else if (!isNegative) {
        const pull = 260 * Math.max(0.35, this.chargeRatio);
        e.vx += pull * dt;
        e.vy += pull * 0.35 * dt;
      } else {
        e.vx *= 0.96;
        e.vy *= 0.96;
      }

      e.offsetX += e.vx * dt;
      e.offsetY += e.vy * dt;

      if (!isNegative && e.age > 0.14 && e.offsetX >= 2) {
        this.photoelectrons.splice(i, 1);
        continue;
      }

      if (e.age >= e.maxAge) {
        this.photoelectrons.splice(i, 1);
      }
    }
  }
}

window.SGK_METALS = SGK_METALS;
window.HertzSGKModel = HertzSGKModel;
