/**
 * BỘ VẼ MÔ PHỎNG TƯƠNG TÁC CHUẨN HÌNH 9.1 SÁCH GIÁO KHOA VẬT LÍ
 * & ĐỒ THỊ GÓC LỆCH KIM TĨNH ĐIỆN KẾ α(t)
 *
 * Bố cục tái hiện chính xác Hình 9.1 SGK:
 * 1. Ánh sáng do hồ quang điện phát ra (Đèn hồ quang + Khe chắn màu cam + Chùm tia cam & tia UV tím)
 * 2. Kính lọc sắc (Khung nét đứt chuẩn Hình 9.1; đóng/mở tấm kính hấp thụ UV hoặc thạch anh)
 * 3. Tấm kẽm tích điện âm Zn (Vẽ hình bình hành nghiêng 3D chuẩn Hình 9.1, dấu −/+ và nhãn Zn/Al/Cu)
 * 4. Quả cầu tiếp điện (Quả cầu dẫn điện đen tiếp xúc dưới đáy tấm kẽm)
 * 5. Tĩnh điện kế (Vỏ tròn, thước chia độ góc, trục đứng và chân đế xanh dương chuẩn Hình 9.1)
 * 6. Kim điện kế (Kim màu xanh dương quay quanh tâm, hiển thị góc lệch α trực quan)
 */

class HertzSGKRenderer {
  constructor(mainCanvas, chartCanvas, model) {
    this.canvas = mainCanvas;
    this.ctx = mainCanvas.getContext('2d');

    this.chartCanvas = chartCanvas;
    this.chartCtx = chartCanvas.getContext('2d');

    this.model = model;
    this.showNumbers = true;
    this.showElectrons = true;

    // Không gian tọa độ chuẩn của Hình 9.1
    this.vw = 920;
    this.vh = 520;

    this.resize();
  }

  isDarkTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // 1. Canvas chính Hình 9.1
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect.width));
    const h = Math.max(210, Math.floor(rect.height));
    const targetW = Math.floor(w * dpr);
    const targetH = Math.floor(h * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
    this.displayWidth = w;
    this.displayHeight = h;
    this.dpr = dpr;

    // 2. Canvas đồ thị nhỏ α(t)
    const cRect = this.chartCanvas.getBoundingClientRect();
    const cw = Math.max(180, Math.floor(cRect.width));
    const ch = Math.max(75, Math.floor(cRect.height));
    const targetCW = Math.floor(cw * dpr);
    const targetCH = Math.floor(ch * dpr);
    if (this.chartCanvas.width !== targetCW || this.chartCanvas.height !== targetCH) {
      this.chartCanvas.width = targetCW;
      this.chartCanvas.height = targetCH;
    }
    this.chartW = cw;
    this.chartH = ch;
  }

  render() {
    this.renderMainFigure();
    this.renderAngleChart();
  }

  renderMainFigure() {
    const ctx = this.ctx;
    const { displayWidth: w, displayHeight: h, dpr } = this;
    const dark = this.isDarkTheme();
    const d = this.model.getDerivedState();

    ctx.save();
    ctx.scale(dpr, dpr);

    // Nền trang sách sáng hoặc phòng tối
    ctx.fillStyle = dark ? '#0B1326' : '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    // Lưới mờ tinh tế giúp định vị góc và không gian
    ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.05)' : 'rgba(15, 23, 42, 0.035)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = 0; gx <= w; gx += 32) {
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
    }
    for (let gy = 0; gy <= h; gy += 32) {
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
    }
    ctx.stroke();

    // Căn giữa hệ tọa độ chuẩn 920 x 520
    const scale = Math.min(w / this.vw, h / this.vh);
    const offsetX = (w - this.vw * scale) * 0.5;
    const offsetY = (h - this.vh * scale) * 0.5;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // Bố cục tọa độ chuẩn khớp Hình 9.1 SGK
    const layout = {
      arcX: 122,
      arcY: 175,
      slitX: 236,
      slitY: 175,
      filterX: 432,
      filterTopY: 92,
      filterBotY: 258,
      plateCenterX: 626,
      plateCenterY: 168,
      knobX: 626,
      knobY: 238,
      dialX: 626,
      dialY: 356,
      dialR: 88,
      tableY: 486
    };

    // 1. Mặt bàn nằm ngang (như đường kẻ ngang đáy Hình 9.1)
    ctx.strokeStyle = dark ? '#94A3B8' : '#1E293B';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(430, layout.tableY);
    ctx.lineTo(835, layout.tableY);
    ctx.stroke();

    // 2. Đèn hồ quang điện & Màn chắn khe hở màu cam (Bộ phận 1)
    this.drawArcSourceAndSlit(ctx, layout, d, dark);

    // 3. Chùm bức xạ (Tia nhìn thấy màu cam kiểu Hình 9.1 + Sóng tia tử ngoại tím)
    this.drawRadiationBeams(ctx, layout, d, dark);

    // 4. Kính lọc sắc / Kính hấp thụ tia tử ngoại tại vị trí (2)
    this.drawFilterSlot(ctx, layout, d, dark);

    // 5. Tĩnh điện kế (5), Kim điện kế (6) & Quả cầu tiếp điện (4)
    this.drawElectroscope(ctx, layout, d, dark);

    // 6. Tấm kim loại nghiêng 3D (3 - Tấm kẽm Zn / Al / Cu)
    this.drawMetalPlate(ctx, layout, d, dark);

    // 7. Các hạt quang electron (e⁻) bật ra khỏi mặt tấm kim loại
    if (this.showElectrons) {
      this.drawPhotoelectrons(ctx, layout, d, dark);
    }

    // 8. Hệ thống số chú thích 1 – 6 và đường gióng đúng chuẩn Hình 9.1 SGK
    if (this.showNumbers) {
      this.drawSGKNumberCallouts(ctx, layout, d, dark);
    }

    ctx.restore();
  }

  drawArcSourceAndSlit(ctx, layout, d, dark) {
    const { arcX, arcY, slitX, slitY } = layout;
    const isVisibleLamp = d.lightSource === 'visible';

    ctx.save();
    // Hộp gá nguồn sáng bên trái màn chắn
    this.roundRect(ctx, 48, arcY - 62, 146, 124, 12);
    ctx.fillStyle = dark ? 'rgba(15, 23, 42, 0.85)' : '#F8FAFC';
    ctx.fill();
    ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.28)' : '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (isVisibleLamp) {
      // Đèn chiếu ánh sáng thường (phổ nhìn thấy: tím, lam, lục, vàng...)
      ctx.fillStyle = dark ? '#475569' : '#64748B';
      this.roundRect(ctx, 84, arcY - 12, 22, 24, 4);
      ctx.fill();

      if (d.arcOn) {
        const intensityScale = 0.78 + 0.34 * (d.intensityPct / 100);
        const rGlow = 38 * intensityScale;
        const grad = ctx.createRadialGradient(arcX + 4, arcY, 3, arcX + 4, arcY, rGlow);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.35, 'rgba(56, 189, 248, 0.88)');
        grad.addColorStop(0.68, 'rgba(52, 211, 153, 0.48)');
        grad.addColorStop(1, 'rgba(52, 211, 153, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(arcX + 4, arcY, rGlow, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(arcX + 4, arcY, 17, 0, Math.PI * 2);
      ctx.fillStyle = d.arcOn ? '#FEF9C3' : (dark ? '#1E293B' : '#E2E8F0');
      ctx.fill();
      ctx.strokeStyle = d.arcOn ? '#0EA5E9' : '#64748B';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = '600 11px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = dark ? '#94A3B8' : '#475569';
      ctx.textAlign = 'center';
      ctx.fillText('Đèn ánh sáng thường', 121, arcY + 80);
    } else {
      // Hai điện cực than hồ quang đối diện nhau (Chuẩn Hình 9.1 SGK)
      ctx.strokeStyle = dark ? '#CBD5E1' : '#334155';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(86, arcY - 36);
      ctx.lineTo(arcX - 4, arcY - 7);
      ctx.moveTo(86, arcY + 36);
      ctx.lineTo(arcX - 4, arcY + 7);
      ctx.stroke();

      if (d.arcOn) {
        const intensityScale = 0.75 + 0.35 * (d.intensityPct / 100);
        const rGlow = 36 * intensityScale;
        const grad = ctx.createRadialGradient(arcX, arcY, 2, arcX, arcY, rGlow);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.32, 'rgba(251, 191, 36, 0.95)');
        grad.addColorStop(0.68, 'rgba(168, 85, 247, 0.55)');
        grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(arcX, arcY, rGlow, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(arcX - 4, arcY - 6);
        ctx.lineTo(arcX + 2 + (Math.random() - 0.5) * 3, arcY);
        ctx.lineTo(arcX - 4, arcY + 6);
        ctx.stroke();
      }

      ctx.font = '600 11.5px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = dark ? '#94A3B8' : '#475569';
      ctx.textAlign = 'center';
      ctx.fillText('Hồ quang điện', 121, arcY + 80);
    }

    // Màn chắn có khe hở màu cam đặc trưng của Hình 9.1 SGK
    const barW = 11;
    const barLen = 52;
    const apertureHalf = 11;
    ctx.fillStyle = '#EA580C';
    ctx.fillRect(slitX - barW / 2, slitY - apertureHalf - barLen, barW, barLen);
    ctx.fillRect(slitX - barW / 2, slitY + apertureHalf, barW, barLen);

    ctx.restore();
  }

  drawRadiationBeams(ctx, layout, d, dark) {
    if (!d.arcOn) return;

    const { slitX, slitY, filterX, plateCenterX, plateCenterY } = layout;
    const alphaScale = Math.min(1, 0.45 + 0.55 * (d.intensityPct / 100));
    const blockedByGlass = d.filter === 'uv_absorbing_glass';
    const isVisibleLamp = d.lightSource === 'visible';
    const isAlkali = d.metalInfo.group === 'alkali';

    ctx.save();

    const endX = plateCenterX - 18;
    const beamGrad = ctx.createLinearGradient(slitX, slitY, endX, plateCenterY);
    if (isVisibleLamp) {
      // Dải phổ ánh sáng nhìn thấy (tím, lam, lục...) truyền thẳng qua cả kính thủy tinh
      beamGrad.addColorStop(0, `rgba(99, 102, 241, ${0.20 * alphaScale})`);
      beamGrad.addColorStop(0.5, `rgba(14, 165, 233, ${0.18 * alphaScale})`);
      beamGrad.addColorStop(1, `rgba(16, 185, 129, ${0.14 * alphaScale})`);
    } else if (blockedByGlass) {
      beamGrad.addColorStop(0, `rgba(168, 85, 247, ${0.22 * alphaScale})`);
      beamGrad.addColorStop(0.48, `rgba(234, 88, 12, ${0.18 * alphaScale})`);
      beamGrad.addColorStop(0.52, `rgba(14, 165, 233, ${0.14 * alphaScale})`);
      beamGrad.addColorStop(1, `rgba(251, 146, 60, ${0.09 * alphaScale})`);
    } else {
      beamGrad.addColorStop(0, `rgba(234, 88, 12, ${0.22 * alphaScale})`);
      beamGrad.addColorStop(0.5, `rgba(147, 51, 234, ${0.20 * alphaScale})`);
      beamGrad.addColorStop(1, `rgba(124, 58, 237, ${0.12 * alphaScale})`);
    }

    ctx.beginPath();
    ctx.moveTo(slitX + 6, slitY - 9);
    ctx.lineTo(endX, plateCenterY - 52);
    ctx.lineTo(endX, plateCenterY + 52);
    ctx.lineTo(slitX + 6, slitY + 9);
    ctx.closePath();
    ctx.fillStyle = beamGrad;
    ctx.fill();

    if (isVisibleLamp) {
      // Ba tia màu Tím - Lam - Lục minh họa trực quan ánh sáng nhìn thấy (không có tia UV)
      const visRays = [
        { x1: slitX + 10, y1: slitY - 5, x2: endX - 10, y2: plateCenterY - 30, color: '#6366F1' }, // Tím-chàm
        { x1: slitX + 10, y1: slitY,     x2: endX - 8,  y2: plateCenterY,      color: '#0284C7' }, // Lam
        { x1: slitX + 10, y1: slitY + 5, x2: endX - 10, y2: plateCenterY + 30, color: '#10B981' }  // Lục
      ];
      ctx.lineWidth = 2.6;
      for (const ray of visRays) {
        ctx.strokeStyle = ray.color;
        ctx.fillStyle = ray.color;
        this.drawArrow(ctx, ray.x1, ray.y1, ray.x2, ray.y2, 9);
      }

      ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = dark ? '#38BDF8' : '#0369A1';
      ctx.textAlign = 'center';
      ctx.fillText(
        'Ánh sáng thường (tím, lam, lục — không UV)',
        (slitX + plateCenterX) * 0.5,
        layout.filterBotY + 22
      );
    } else {
      // Ba mũi tên màu cam tỏa ra từ khe hở đúng phong cách đồ họa Hình 9.1 SGK
      const arrowTargets = [
        { x1: slitX + 10, y1: slitY - 4, x2: filterX - 36, y2: slitY - 30 },
        { x1: slitX + 10, y1: slitY, x2: filterX - 32, y2: slitY },
        { x1: slitX + 10, y1: slitY + 4, x2: filterX - 36, y2: slitY + 30 }
      ];
      ctx.strokeStyle = '#EA580C';
      ctx.fillStyle = '#EA580C';
      ctx.lineWidth = 3.2;
      for (const ar of arrowTargets) {
        this.drawArrow(ctx, ar.x1, ar.y1, ar.x2, ar.y2, 10);
      }

      // Các mũi tên ánh sáng nhìn thấy đi tiếp từ sau vị trí (2) tới tấm kim loại (3)
      const afterFilterArrows = [
        { x1: filterX + 26, y1: slitY - 22, x2: plateCenterX - 34, y2: plateCenterY - 28 },
        { x1: filterX + 26, y1: slitY + 22, x2: plateCenterX - 34, y2: plateCenterY + 24 }
      ];
      const afterColor = blockedByGlass && isAlkali
        ? (dark ? '#38BDF8' : '#0284C7')
        : `rgba(234, 88, 12, ${0.65 * alphaScale})`;
      ctx.strokeStyle = afterColor;
      ctx.fillStyle = afterColor;
      ctx.lineWidth = 2.4;
      for (const ar of afterFilterArrows) {
        this.drawArrow(ctx, ar.x1, ar.y1, ar.x2, ar.y2, 8);
      }

      // Sóng tia tử ngoại (màu tím bước sóng ngắn)
      const uvStopX = blockedByGlass ? filterX - 10 : plateCenterX - 22;
      const waveRows = [-12, 12];
      const phase = this.model.simTime * 11;

      ctx.strokeStyle = dark ? '#C084FC' : '#7C3AED';
      ctx.lineWidth = 2.0;

      for (const rowOffset of waveRows) {
        ctx.beginPath();
        const startWX = slitX + 16;
        for (let x = startWX; x <= uvStopX; x += 3) {
          const progress = (x - startWX) / (plateCenterX - startWX);
          const baseLineY = slitY + rowOffset * (0.5 + progress * 1.15);
          const waveY = baseLineY + Math.sin(x * 0.22 - phase) * 4.2;
          if (x === startWX) ctx.moveTo(x, waveY);
          else ctx.lineTo(x, waveY);
        }
        ctx.stroke();
      }

      ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
      ctx.textAlign = 'center';
      if (blockedByGlass) {
        ctx.fillStyle = isAlkali ? (dark ? '#34D399' : '#059669') : (dark ? '#D8B4FE' : '#6D28D9');
        ctx.fillText(
          isAlkali
            ? 'Tia UV bị chặn — Ánh sáng tím, lam, lục vẫn đi qua!'
            : 'Tia UV bị kính hấp thụ!',
          filterX + 18,
          layout.filterBotY + 22
        );
      } else {
        ctx.fillStyle = dark ? '#D8B4FE' : '#6D28D9';
        ctx.fillText('Tia tử ngoại (UV) →', (filterX + plateCenterX) * 0.5 - 8, slitY + 2);
      }
    }

    ctx.restore();
  }

  drawFilterSlot(ctx, layout, d, dark) {
    const { filterX, filterTopY, filterBotY } = layout;
    const slotW = 16;
    const slotH = filterBotY - filterTopY;
    const x = filterX - slotW / 2;

    ctx.save();

    if (d.filter === 'none') {
      // Khung chữ nhật nét đứt y hệt ký hiệu số (2) trong Hình 9.1 SGK
      ctx.strokeStyle = dark ? '#94A3B8' : '#475569';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 6]);
      ctx.strokeRect(x, filterTopY, slotW, slotH);
      ctx.setLineDash([]);
    } else if (d.filter === 'uv_absorbing_glass') {
      // Tấm kính thủy tinh hấp thụ tia tử ngoại đặt vào khe (2)
      this.roundRect(ctx, x - 2, filterTopY, slotW + 4, slotH, 4);
      ctx.fillStyle = dark ? 'rgba(148, 163, 184, 0.45)' : 'rgba(186, 230, 253, 0.62)';
      ctx.fill();
      ctx.strokeStyle = dark ? '#E2E8F0' : '#0284C7';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Vạch chéo phản quang kính
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 2, filterTopY + 18);
      ctx.lineTo(x + slotW - 2, filterTopY + 34);
      ctx.moveTo(x + 2, filterTopY + 88);
      ctx.lineTo(x + slotW - 2, filterTopY + 104);
      ctx.stroke();
    } else if (d.filter === 'quartz') {
      // Tấm thạch anh trong suốt cho tia tử ngoại đi qua
      this.roundRect(ctx, x - 2, filterTopY, slotW + 4, slotH, 4);
      ctx.fillStyle = dark ? 'rgba(196, 181, 253, 0.22)' : 'rgba(233, 213, 255, 0.45)';
      ctx.fill();
      ctx.strokeStyle = dark ? '#C084FC' : '#7C3AED';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  drawMetalPlate(ctx, layout, d, dark) {
    const cx = layout.plateCenterX;
    const cy = layout.plateCenterY;

    // Tấm kẽm vẽ dạng hình bình hành nghiêng 3D đúng góc nhìn Hình 9.1 SGK
    const halfW = 42;
    const halfH = 54;
    const skewY = 21;

    const pTopLeft = { x: cx - halfW, y: cy - halfH - skewY };
    const pTopRight = { x: cx + halfW, y: cy - halfH + skewY };
    const pBotRight = { x: cx + halfW, y: cy + halfH + skewY };
    const pBotLeft = { x: cx - halfW, y: cy + halfH - skewY };

    ctx.save();

    // Quầng sáng tím nhẹ trên mặt tấm kim loại khi bị tia UV chiếu vào
    if (d.hasPhotoelectricEmission) {
      ctx.shadowColor = dark ? 'rgba(192, 132, 252, 0.7)' : 'rgba(124, 58, 237, 0.35)';
      ctx.shadowBlur = 16;
    }

    // Bề dày cạnh bên 3D của tấm kim loại
    const depth = 5;
    ctx.fillStyle = dark ? '#64748B' : '#94A3B8';
    ctx.beginPath();
    ctx.moveTo(pTopLeft.x, pTopLeft.y);
    ctx.lineTo(pTopLeft.x + depth, pTopLeft.y - 3);
    ctx.lineTo(pTopRight.x + depth, pTopRight.y - 3);
    ctx.lineTo(pBotRight.x + depth, pBotRight.y - 3);
    ctx.lineTo(pBotRight.x, pBotRight.y);
    ctx.closePath();
    ctx.fill();

    // Mặt chính tấm kim loại
    const grad = ctx.createLinearGradient(pTopLeft.x, pTopLeft.y, pBotRight.x, pBotRight.y);
    grad.addColorStop(0, d.metalInfo.plateFillLight);
    grad.addColorStop(1, d.metalInfo.plateFillDark);

    ctx.beginPath();
    ctx.moveTo(pTopLeft.x, pTopLeft.y);
    ctx.lineTo(pTopRight.x, pTopRight.y);
    ctx.lineTo(pBotRight.x, pBotRight.y);
    ctx.lineTo(pBotLeft.x, pBotLeft.y);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = dark ? '#E2E8F0' : d.metalInfo.plateStroke;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Dấu điện tích lớn ở chính giữa tấm kim loại (giống dấu − đậm trong Hình 9.1)
    if (d.chargeRatio > 0.03) {
      const signAlpha = Math.min(1, 0.3 + 0.7 * d.chargeRatio);
      ctx.save();
      ctx.translate(cx, cy + 2);
      ctx.transform(1, skewY / halfW, 0, 1, 0, 0);
      ctx.strokeStyle =
        d.polarity === 'negative'
          ? `rgba(15, 23, 42, ${signAlpha})`
          : `rgba(190, 24, 93, ${signAlpha})`;
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(11, 0);
      if (d.polarity === 'positive') {
        ctx.moveTo(0, -11);
        ctx.lineTo(0, 11);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Ký hiệu hóa học ("Zn", "Na", "Cs"...) & giới hạn quang điện λ0 bên phải tấm kim loại
    ctx.font = '700 20px "Be Vietnam Pro", sans-serif';
    ctx.fillStyle = dark ? '#F8FAFC' : '#1E293B';
    ctx.textAlign = 'left';
    ctx.fillText(d.metalInfo.symbol, pTopRight.x + 16, cy + 16);

    ctx.font = '600 11.5px "JetBrains Mono", monospace';
    ctx.fillStyle =
      d.metalInfo.group === 'alkali'
        ? (dark ? '#34D399' : '#059669')
        : (dark ? '#94A3B8' : '#64748B');
    ctx.fillText(
      `λ₀ = ${d.metalInfo.lambda0Um.toFixed(2).replace('.', ',')} μm`,
      pTopRight.x + 16,
      cy + 34
    );

    // Hiệu ứng tia nạp điện chớp sáng khi người dùng bấm "Tích điện lại"
    if (this.model.rechargeFlash > 0) {
      ctx.strokeStyle = `rgba(2, 132, 199, ${this.model.rechargeFlash})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 68 * (1.2 - 0.3 * this.model.rechargeFlash), 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  drawElectroscope(ctx, layout, d, dark) {
    const { knobX, knobY, dialX, dialY, dialR, tableY } = layout;
    const blueMain = dark ? '#38BDF8' : '#0284C7';

    ctx.save();

    // 1. Chân đế chữ A màu xanh dương dưới đáy tĩnh điện kế (giống hệt Hình 9.1)
    ctx.fillStyle = blueMain;
    ctx.beginPath();
    ctx.moveTo(dialX - 7, dialY + dialR - 2);
    ctx.lineTo(dialX + 7, dialY + dialR - 2);
    ctx.lineTo(dialX + 9, tableY - 14);
    ctx.lineTo(dialX + 34, tableY - 4);
    ctx.lineTo(dialX + 30, tableY);
    ctx.lineTo(dialX + 6, tableY - 6);
    ctx.lineTo(dialX - 6, tableY - 6);
    ctx.lineTo(dialX - 30, tableY);
    ctx.lineTo(dialX - 34, tableY - 4);
    ctx.lineTo(dialX - 9, tableY - 14);
    ctx.closePath();
    ctx.fill();

    // 2. Vỏ tròn tĩnh điện kế (5)
    ctx.beginPath();
    ctx.arc(dialX, dialY, dialR, 0, Math.PI * 2);
    ctx.fillStyle = dark ? '#0F172A' : '#FFFFFF';
    ctx.fill();

    // Thước chia độ góc mờ bên trong mặt tĩnh điện kế (0° .. 60°)
    ctx.save();
    ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.28)' : 'rgba(100, 116, 139, 0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    // Cung chia độ ở góc phần tư dưới-trái và trên-phải quanh trục đứng
    ctx.arc(dialX, dialY, dialR - 12, Math.PI * 0.5, Math.PI * 0.88);
    ctx.stroke();

    for (let deg = 0; deg <= 60; deg += 15) {
      const rad = (90 + deg) * (Math.PI / 180);
      const rIn = deg % 30 === 0 ? dialR - 17 : dialR - 13;
      const rOut = dialR - 8;
      ctx.beginPath();
      ctx.moveTo(dialX + Math.cos(rad) * rIn, dialY + Math.sin(rad) * rIn);
      ctx.lineTo(dialX + Math.cos(rad) * rOut, dialY + Math.sin(rad) * rOut);
      ctx.stroke();
    }
    ctx.restore();

    // Viền ngoài vỏ tròn tĩnh điện kế
    ctx.beginPath();
    ctx.arc(dialX, dialY, dialR, 0, Math.PI * 2);
    ctx.strokeStyle = dark ? '#E2E8F0' : '#1E293B';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // 3. Nút cách điện cổ tĩnh điện kế & Trục dẫn điện thẳng đứng màu xanh dương
    ctx.fillStyle = blueMain;
    // Cổ trên vỏ tĩnh điện kế
    this.roundRect(ctx, dialX - 13, dialY - dialR - 12, 26, 14, 3);
    ctx.fill();

    // Thanh trụ dẫn điện thẳng đứng bên trong mặt đồng hồ
    ctx.fillRect(dialX - 5, knobY + 6, 10, dialR * 1.92);

    // 4. Quả cầu tiếp điện màu đen ánh kim (4) nằm giữa đáy tấm kẽm và cổ tĩnh điện kế
    const knobGrad = ctx.createRadialGradient(knobX - 4, knobY - 4, 2, knobX, knobY, 12);
    knobGrad.addColorStop(0, '#64748B');
    knobGrad.addColorStop(0.55, '#1E293B');
    knobGrad.addColorStop(1, '#020617');
    ctx.beginPath();
    ctx.arc(knobX, knobY, 11.5, 0, Math.PI * 2);
    ctx.fillStyle = knobGrad;
    ctx.fill();

    // 5. Kim điện kế (6) quay quanh trục tâm (dialX, dialY)
    // Khi α = 0°: kim nằm thẳng đứng trùng với thanh trụ; khi α > 0°: lệch chéo giống Hình 9.1 (/)
    const angleRad = (d.needleAngleDeg * Math.PI) / 180;
    const needleHalfLen = dialR - 16;

    ctx.save();
    ctx.translate(dialX, dialY);
    ctx.rotate(angleRad);

    ctx.strokeStyle = '#0EA5E9';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -needleHalfLen * 0.85);
    ctx.lineTo(0, needleHalfLen);
    ctx.stroke();

    // Chốt trục kim ở tâm
    ctx.fillStyle = dark ? '#F8FAFC' : '#0F172A';
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6. Các dấu điện tích đẩy nhau bên trong tĩnh điện kế (giống 2 dấu − ở Hình 9.1)
    if (d.needleAngleDeg > 4) {
      const signChar = d.polarity === 'negative' ? '−' : '+';
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillStyle = d.polarity === 'negative' ? (dark ? '#F8FAFC' : '#0F172A') : '#E11D48';
      ctx.textAlign = 'center';

      // Dấu cạnh thanh đứng
      ctx.fillText(signChar, dialX + 16, dialY + dialR * 0.66);

      // Dấu cạnh đầu dưới của kim lệch sang trái
      const tipX = dialX - Math.sin(angleRad) * (needleHalfLen * 0.82);
      const tipY = dialY + Math.cos(angleRad) * (needleHalfLen * 0.82);
      ctx.fillText(signChar, tipX - 14, tipY - 4);
    }

    // Nhãn hiển thị số đo góc lệch hiện tại ngay bên phải tĩnh điện kế
    this.roundRect(ctx, dialX + dialR + 16, dialY - 18, 98, 36, 8);
    ctx.fillStyle = dark ? 'rgba(15, 23, 42, 0.9)' : '#F0F9FF';
    ctx.fill();
    ctx.strokeStyle = blueMain;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.fillStyle = blueMain;
    ctx.textAlign = 'center';
    ctx.fillText(`α = ${d.needleAngleDeg.toFixed(1)}°`, dialX + dialR + 65, dialY + 5);

    ctx.restore();
  }

  drawPhotoelectrons(ctx, layout, d, dark) {
    if (this.model.photoelectrons.length === 0) return;

    const cx = layout.plateCenterX;
    const cy = layout.plateCenterY;

    ctx.save();
    for (const e of this.model.photoelectrons) {
      // Vị trí xuất phát trên mặt tấm kim loại
      const baseX = cx - 26 + e.u * 40;
      const baseY = cy - 36 + e.v * 72;
      const px = baseX + e.offsetX;
      const py = baseY + e.offsetY;

      const fade = Math.max(0, 1 - e.age / e.maxAge);

      // Hạt quang electron màu xanh ngọc - tím nổi bật
      ctx.fillStyle = dark
        ? `rgba(56, 189, 248, ${0.95 * fade})`
        : `rgba(2, 132, 199, ${0.92 * fade})`;
      ctx.beginPath();
      ctx.arc(px, py, 5.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 255, 255, ${0.95 * fade})`;
      ctx.font = '700 8.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('−', px, py + 3);
    }

    // Chú thích nhỏ khi có dòng quang electron bật ra
    if (d.hasPhotoelectricEmission) {
      ctx.font = '600 11.5px "Be Vietnam Pro", sans-serif';
      ctx.fillStyle = dark ? '#38BDF8' : '#0369A1';
      ctx.textAlign = 'center';
      const noteText =
        d.polarity === 'negative'
          ? 'Quang electron (e⁻) bật ra!'
          : 'e⁻ bật ra bị hút ngược lại (+)';
      ctx.fillText(noteText, cx - 96, layout.plateCenterY - 94);
    }

    ctx.restore();
  }

  /**
   * Vẽ các con số chú thích 1, 2, 3, 4, 5, 6 và đường chỉ mảnh đúng chuẩn Hình 9.1 SGK
   */
  drawSGKNumberCallouts(ctx, layout, d, dark) {
    const lineColor = dark ? '#CBD5E1' : '#334155';
    const topY = 30;

    const callouts = [
      // 1. Ánh sáng do hồ quang điện phát ra
      { num: '1', nx: 325, ny: topY, tx: 325, ty: layout.slitY - 18 },
      // 2. Kính lọc sắc
      { num: '2', nx: layout.filterX, ny: topY, tx: layout.filterX, ty: layout.filterTopY - 4 },
      // 3. Tấm kẽm tích điện âm
      { num: '3', nx: layout.plateCenterX, ny: topY, tx: layout.plateCenterX, ty: layout.plateCenterY - 54 },
      // 4. Quả cầu tiếp điện
      { num: '4', nx: 486, ny: 254, tx: layout.knobX - 11, ty: layout.knobY + 2 },
      // 5. Tĩnh điện kế
      { num: '5', nx: 486, ny: 342, tx: layout.dialX - layout.dialR, ty: layout.dialY - 14 },
      // 6. Kim điện kế
      {
        num: '6',
        nx: 486,
        ny: 428,
        tx: layout.dialX - Math.sin((Math.max(12, d.needleAngleDeg) * Math.PI) / 180) * 52,
        ty: layout.dialY + Math.cos((Math.max(12, d.needleAngleDeg) * Math.PI) / 180) * 52
      }
    ];

    ctx.save();
    for (const c of callouts) {
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(c.nx, c.ny + (c.ny === topY ? 12 : 0));
      ctx.lineTo(c.tx, c.ty);
      ctx.stroke();

      // Vòng tròn số chú thích sắc nét
      ctx.beginPath();
      ctx.arc(c.nx, c.ny, 11, 0, Math.PI * 2);
      ctx.fillStyle = dark ? '#1E293B' : '#F1F5F9';
      ctx.fill();
      ctx.strokeStyle = dark ? '#38BDF8' : '#0284C7';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillStyle = dark ? '#F8FAFC' : '#0F172A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.num, c.nx, c.ny + 0.5);
    }
    ctx.restore();
  }

  /**
   * Vẽ đồ thị góc lệch kim tĩnh điện kế theo thời gian α(t)
   */
  renderAngleChart() {
    const ctx = this.chartCtx;
    const { chartW: w, chartH: h, dpr } = this;
    const dark = this.isDarkTheme();
    const history = this.model.angleHistory;

    ctx.save();
    ctx.scale(dpr, dpr);

    ctx.fillStyle = dark ? '#0B1326' : '#FFFFFF';
    this.roundRect(ctx, 0, 0, w, h, 6);
    ctx.fill();

    const padL = 34;
    const padR = 10;
    const padT = 10;
    const padB = 16;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const maxDeg = 65;

    // Đường chuẩn 0°, 30°, 60°
    ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.16)' : '#E2E8F0';
    ctx.fillStyle = dark ? '#94A3B8' : '#64748B';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.lineWidth = 1;

    for (const deg of [0, 30, 60]) {
      const y = padT + plotH * (1 - deg / maxDeg);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillText(`${deg}°`, padL - 5, y + 3);
    }

    // Đường biểu diễn α(t)
    if (history.length > 1) {
      ctx.beginPath();
      history.forEach((val, idx) => {
        const x = padL + (idx / (history.length - 1)) * plotW;
        const y = padT + plotH * (1 - Math.min(maxDeg, val) / maxDeg);
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.strokeStyle = dark ? '#38BDF8' : '#0284C7';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Đổ bóng mờ dưới đường cong
      const lastX = padL + plotW;
      const baseY = padT + plotH;
      ctx.lineTo(lastX, baseY);
      ctx.lineTo(padL, baseY);
      ctx.closePath();
      ctx.fillStyle = dark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(2, 132, 199, 0.12)';
      ctx.fill();
    }

    ctx.restore();
  }

  drawArrow(ctx, x1, y1, x2, y2, headLen = 9) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(
      x2 - headLen * Math.cos(angle - Math.PI / 6),
      y2 - headLen * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
      x2 - headLen * Math.cos(angle + Math.PI / 6),
      y2 - headLen * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();
  }

  roundRect(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }
}

window.HertzSGKRenderer = HertzSGKRenderer;
