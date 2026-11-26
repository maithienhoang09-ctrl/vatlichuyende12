/**
 * MÔ HÌNH VẬT LÝ CHUẨN SÁCH GIÁO KHOA (HÌNH 9.1):
 * THÍ NGHIỆM CỦA HERTZ NĂM 1887 PHÁT HIỆN HIỆU ỨNG QUANG ĐIỆN
 *
 * Cấu tạo hệ thí nghiệm (Hình 9.1):
 * 1. Ánh sáng do hồ quang điện phát ra (gồm ánh sáng nhìn thấy + giàu tia tử ngoại λ ≈ 0,20–0,32 μm)
 * 2. Kính lọc sắc / Kính hấp thụ tia tử ngoại (không kính | kính thủy tinh hấp thụ UV | thạch anh)
 * 3. Tấm kim loại (mặc định: Tấm kẽm Zn tích điện âm; có thể đổi sang Al, Cu hoặc thử tích điện dương)
 * 4. Quả cầu tiếp điện
 * 5. Tĩnh điện kế
 * 6. Kim điện kế (góc lệch α phản ánh độ lớn điện tích trên hệ tấm kim loại – tĩnh điện kế)
 */

const SGK_METALS = {
  Zn: {
    symbol: 'Zn',
    name: 'Tấm kẽm (Zn)',
    lambda0Um: 0.35,
    yieldRate: 1.0,
    plateFillLight: '#E2E8F0',
    plateFillDark: '#CBD5E1',
    plateStroke: '#1E293B'
  },
  Al: {
    symbol: 'Al',
    name: 'Tấm nhôm (Al)',
    lambda0Um: 0.36,
    yieldRate: 1.08,
    plateFillLight: '#F1F5F9',
    plateFillDark: '#CBD5E1',
    plateStroke: '#334155'
  },
  Cu: {
    symbol: 'Cu',
    name: 'Tấm đồng (Cu)',
    lambda0Um: 0.30,
    yieldRate: 0.78,
    plateFillLight: '#FED7AA',
    plateFillDark: '#FDBA74',
    plateStroke: '#9A3412'
  }
};

class HertzSGKModel {
  constructor() {
    this.defaults = {
      arcOn: false,
      intensityPct: 100,       // 25% .. 150%
      filter: 'none',          // 'none' | 'uv_absorbing_glass' | 'quartz'
      metal: 'Zn',             // 'Zn' | 'Al' | 'Cu'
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

    // Dữ liệu lịch sử góc lệch α(t) cho đồ thị thời gian thực (lưu 140 mẫu gần nhất)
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
   * Hệ số tia tử ngoại truyền qua vị trí (2) tới tấm kim loại (3)
   */
  getUVTransmission() {
    if (!this.state.arcOn) return 0;
    if (this.state.filter === 'uv_absorbing_glass') return 0; // Kính hấp thụ tia tử ngoại
    if (this.state.filter === 'quartz') return 0.92;          // Thạch anh cho UV truyền qua
    return 1.0;                                               // Không đặt kính chắn
  }

  /**
   * Kiểm tra có xảy ra hiện tượng bứt quang electron khỏi bề mặt kim loại hay không
   */
  getDerivedState() {
    const metalInfo = this.getMetalInfo();
    const uvTrans = this.getUVTransmission();
    const intensityFactor = this.state.intensityPct / 100;

    // Chùm sáng hồ quang có tia tử ngoại λ ≈ 0,22 μm < λ0 của Zn (0,35), Al (0,36), Cu (0,30)
    // Khi đặt kính hấp thụ UV, chỉ còn ánh sáng nhìn thấy λ > 0,39 μm > λ0 nên không bứt được electron!
    const hasPhotoelectricEmission = this.state.arcOn && uvTrans > 0;

    // Tốc độ bứt quang electron (tỷ lệ thuận với cường độ chùm bức xạ tử ngoại tới mặt kim loại)
    const rawEmissionRate = hasPhotoelectricEmission
      ? Math.round(38 * intensityFactor * uvTrans * metalInfo.yieldRate)
      : 0;

    // Điện tích âm chỉ giảm khi: (1) có bứt quang electron VÀ (2) tấm kim loại đang tích điện âm!
    // Nếu tấm kim loại tích điện dương (+), quang electron vừa bứt ra bị lực hút tĩnh điện kéo trở lại ngay.
    const isLosingCharge =
      hasPhotoelectricEmission &&
      this.state.polarity === 'negative' &&
      this.chargeRatio > 0.002;

    const targetAngleDeg = this.state.initialAngleDeg * this.chargeRatio;

    return {
      ...this.state,
      metalInfo,
      uvTrans,
      hasPhotoelectricEmission,
      emissionRatePerSec: rawEmissionRate,
      isLosingCharge,
      chargeRatio: this.chargeRatio,
      chargePct: Math.round(this.chargeRatio * 100),
      targetAngleDeg,
      needleAngleDeg: Math.max(0, this.needleAngleDeg)
    };
  }

  /**
   * Tích điện lại cho tấm kim loại về góc lệch ban đầu α0
   */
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
      // Tốc độ phóng điện tỷ lệ với cường độ bức xạ UV và lượng điện tích âm còn đẩy electron đi
      const intensityFactor = this.state.intensityPct / 100;
      const driveFactor = 0.32 + 0.68 * Math.sqrt(this.chargeRatio);
      const decayPerSec = 0.165 * intensityFactor * derived.uvTrans * derived.metalInfo.yieldRate * driveFactor;
      this.chargeRatio = Math.max(0, this.chargeRatio - decayPerSec * clampedDt);
      if (this.chargeRatio < 0.003) {
        this.chargeRatio = 0;
      }
    }

    // 2. Động lực học kim điện kế (lò xo xoắn / trọng lực phục hồi êm mượt)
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

    // 3. Mô phỏng chuyển động của các hạt quang electron (e⁻) sát mặt tấm kim loại (3)
    if (derived.hasPhotoelectricEmission) {
      const spawnRate = 14 * (this.state.intensityPct / 100) * derived.uvTrans * derived.metalInfo.yieldRate;
      this.spawnAccumulator += spawnRate * clampedDt;
      while (this.spawnAccumulator >= 1) {
        this.spawnAccumulator -= 1;
        if (this.photoelectrons.length < 42) {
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
    // Tọa độ tương đối trên bề mặt nghiêng của tấm kim loại
    const u = 0.18 + Math.random() * 0.64;
    const v = 0.18 + Math.random() * 0.64;
    const isNegative = this.state.polarity === 'negative';

    this.photoelectrons.push({
      u,
      v,
      offsetX: 0,
      offsetY: 0,
      // Bật ra từ mặt trái-trước của tấm kẽm
      vx: -(58 + Math.random() * 44),
      vy: -(24 + Math.random() * 38) + (Math.random() - 0.5) * 20,
      age: 0,
      maxAge: isNegative ? (this.chargeRatio > 0.02 ? 1.25 : 0.75) : 0.68,
      returned: false
    });
  }

  updatePhotoelectrons(dt) {
    const isNegative = this.state.polarity === 'negative';

    for (let i = this.photoelectrons.length - 1; i >= 0; i--) {
      const e = this.photoelectrons[i];
      e.age += dt;

      if (isNegative && this.chargeRatio > 0.015) {
        // Tấm kẽm tích điện âm (−) đẩy quang electron (e⁻) bay văng ra xa!
        const push = 95 * this.chargeRatio;
        e.vx -= push * dt;
        e.vy -= push * 0.32 * dt;
      } else if (!isNegative) {
        // Tấm kẽm tích điện dương (+) hút ngược quang electron quay trở lại mặt kim loại!
        const pull = 260 * Math.max(0.35, this.chargeRatio);
        e.vx += pull * dt;
        e.vy += pull * 0.35 * dt;
      } else {
        // Khi tấm kẽm đã trung hòa hết điện tích âm (α ≈ 0°), electron thoát chậm dần
        e.vx *= 0.96;
        e.vy *= 0.96;
      }

      e.offsetX += e.vx * dt;
      e.offsetY += e.vy * dt;

      // Nếu bị hút quay trở về mặt tấm kim loại dương (+) thì biến mất ngay trên bề mặt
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

window.HertzSGKModel = HertzSGKModel;
