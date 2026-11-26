/**
 * BỘ ĐIỀU KHIỂN TƯƠNG TÁC BÀI HỌC SÁCH GIÁO KHOA HÌNH 9.1 (HERTZ 1887)
 */

(function () {
  const mainCanvas = document.getElementById('hertzTextbookCanvas');
  const chartCanvas = document.getElementById('angleChartCanvas');

  const model = new window.HertzSGKModel();
  const renderer = new window.HertzSGKRenderer(mainCanvas, chartCanvas, model);

  const els = {
    btnToggleNumbers: document.getElementById('btnToggleNumbers'),
    btnToggleElectrons: document.getElementById('btnToggleElectrons'),
    btnToggleTheme: document.getElementById('btnToggleTheme'),
    labelTheme: document.getElementById('labelTheme'),

    pillArc: document.getElementById('pillArc'),
    pillFilter: document.getElementById('pillFilter'),
    pillPlate: document.getElementById('pillPlate'),

    btnPresetDirectUV: document.getElementById('btnPresetDirectUV'),
    btnPresetBlockUV: document.getElementById('btnPresetBlockUV'),

    valAngle: document.getElementById('valAngle'),
    subAngle: document.getElementById('subAngle'),
    valCharge: document.getElementById('valCharge'),
    subCharge: document.getElementById('subCharge'),
    valUVStatus: document.getElementById('valUVStatus'),
    subUVStatus: document.getElementById('subUVStatus'),
    valPhotoelectrons: document.getElementById('valPhotoelectrons'),
    subPhotoelectrons: document.getElementById('subPhotoelectrons'),

    chartTrendBadge: document.getElementById('chartTrendBadge'),
    liveExplanationText: document.getElementById('liveExplanationText'),

    btnArcLamp: document.getElementById('btnArcLamp'),
    arcBtnMainText: document.getElementById('arcBtnMainText'),
    arcBtnStateChip: document.getElementById('arcBtnStateChip'),
    sliderIntensity: document.getElementById('sliderIntensity'),
    outIntensity: document.getElementById('outIntensity'),

    filterButtons: Array.from(document.querySelectorAll('.choice-btn[data-filter]')),
    selectMetal: document.getElementById('selectMetal'),
    polarityButtons: Array.from(document.querySelectorAll('.pol-btn[data-polarity]')),
    sliderInitialAngle: document.getElementById('sliderInitialAngle'),
    outInitialAngle: document.getElementById('outInitialAngle'),

    btnRecharge: document.getElementById('btnRecharge'),
    btnResetAll: document.getElementById('btnResetAll'),

    scenarioButtons: Array.from(document.querySelectorAll('.exp-run-btn[data-scenario]')),
    workspaceSection: document.getElementById('mo-phong-hinh-9-1')
  };

  function syncControlsUI() {
    const d = model.getDerivedState();

    // 1. Nút đèn hồ quang điện
    els.btnArcLamp.classList.toggle('is-on', d.arcOn);
    els.btnArcLamp.setAttribute('aria-pressed', String(d.arcOn));
    els.arcBtnMainText.textContent = d.arcOn ? 'TẮT ĐÈN HỒ QUANG ĐIỆN' : 'BẬT ĐÈN HỒ QUANG ĐIỆN';
    els.arcBtnStateChip.textContent = d.arcOn ? 'ĐANG BẬT' : 'TẮT';

    els.pillArc.classList.toggle('is-arc-on', d.arcOn);
    els.pillArc.innerHTML = `<span class="dot"></span>Đèn hồ quang: ${d.arcOn ? 'ĐANG CHIẾU SÁNG' : 'ĐANG TẮT'}`;

    // 2. Thanh trượt cường độ
    els.sliderIntensity.value = String(d.intensityPct);
    els.outIntensity.textContent = `${d.intensityPct}%`;

    // 3. Kính lọc sắc (Bộ phận 2)
    els.filterButtons.forEach((btn) => {
      const selected = btn.dataset.filter === d.filter;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });

    if (d.filter === 'none') {
      els.pillFilter.textContent = '(2) Không đặt kính chắn';
    } else if (d.filter === 'uv_absorbing_glass') {
      els.pillFilter.textContent = '(2) Kính hấp thụ tia UV';
    } else {
      els.pillFilter.textContent = '(2) Tấm thạch anh (cho UV qua)';
    }

    // 4. Kim loại & dấu điện tích (Bộ phận 3)
    els.selectMetal.value = d.metal;
    els.polarityButtons.forEach((btn) => {
      const selected = btn.dataset.polarity === d.polarity;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });

    els.pillPlate.textContent =
      d.polarity === 'negative'
        ? `(3) Tấm ${d.metalInfo.symbol}: Tích điện âm (−)`
        : `(3) Tấm ${d.metalInfo.symbol}: Tích điện dương (+)`;

    els.sliderInitialAngle.value = String(d.initialAngleDeg);
    els.outInitialAngle.textContent = `${d.initialAngleDeg}°`;
  }

  function updateLiveReadouts() {
    const d = model.getDerivedState();

    // 1. Góc lệch kim tĩnh điện kế (6)
    els.valAngle.textContent = `${d.needleAngleDeg.toFixed(1)}°`;
    if (d.isLosingCharge) {
      els.subAngle.textContent = 'Đang giảm dần do mất điện tích âm';
      els.chartTrendBadge.textContent = 'Góc lệch đang giảm ↓';
      els.chartTrendBadge.classList.add('is-decreasing');
    } else if (d.chargeRatio <= 0.01) {
      els.subAngle.textContent = 'Đã phóng hết điện tích âm (về 0°)';
      els.chartTrendBadge.textContent = 'Đã về 0°';
      els.chartTrendBadge.classList.remove('is-decreasing');
    } else {
      els.subAngle.textContent = 'Giữ nguyên góc lệch xác định';
      els.chartTrendBadge.textContent = 'Kim đứng yên';
      els.chartTrendBadge.classList.remove('is-decreasing');
    }

    // 2. Điện tích trên tấm kim loại (3)
    const signSymbol = d.polarity === 'negative' ? '−' : '+';
    els.valCharge.textContent = d.chargePct === 0 ? '0%' : `${signSymbol}${d.chargePct}%`;
    els.subCharge.textContent =
      d.polarity === 'negative' ? `${d.metalInfo.name} tích điện âm` : `${d.metalInfo.name} tích điện dương`;

    // 3. Trạng thái tia tử ngoại tới tấm kim loại
    if (!d.arcOn) {
      els.valUVStatus.textContent = 'Chưa chiếu';
      els.subUVStatus.textContent = 'Đèn hồ quang đang tắt';
    } else if (d.filter === 'uv_absorbing_glass') {
      els.valUVStatus.textContent = 'Bị kính hấp thụ';
      els.subUVStatus.textContent = 'Chỉ ánh sáng nhìn thấy tới tấm kim loại';
    } else if (d.filter === 'quartz') {
      els.valUVStatus.textContent = 'Truyền qua thạch anh';
      els.subUVStatus.textContent = 'Tia tử ngoại tới mặt kim loại (~92%)';
    } else {
      els.valUVStatus.textContent = 'Chiếu trực tiếp';
      els.subUVStatus.textContent = 'Tia tử ngoại mạnh tới mặt kim loại';
    }

    // 4. Quang electron bật ra
    els.valPhotoelectrons.textContent = `${d.emissionRatePerSec} hạt/s`;
    if (!d.arcOn) {
      els.subPhotoelectrons.textContent = 'Không có bức xạ chiếu tới';
    } else if (!d.hasPhotoelectricEmission) {
      els.subPhotoelectrons.textContent = 'Không có hiệu ứng quang điện';
    } else if (d.polarity === 'positive') {
      els.subPhotoelectrons.textContent = 'Bật ra nhưng bị hút ngược trở lại';
    } else if (d.chargeRatio <= 0.01) {
      els.subPhotoelectrons.textContent = 'Tấm kim loại đã mất hết điện tích âm';
    } else {
      els.subPhotoelectrons.textContent = 'Bị đẩy ra xa tấm kim loại âm';
    }

    // 5. Giải thích chi tiết theo đúng ngôn ngữ Sách giáo khoa
    updateLiveExplanation(d);
  }

  function updateLiveExplanation(d) {
    const mName = d.metalInfo.name.toLowerCase();
    const sym = d.metalInfo.symbol;

    if (!d.arcOn) {
      if (d.chargeRatio <= 0.02) {
        els.liveExplanationText.innerHTML =
          `<strong>Đã mất hết điện tích âm:</strong> Kim tĩnh điện kế (6) đang chỉ <strong>0.0°</strong>. Bấm nút <strong>Tích điện lại cho tấm kim loại</strong> ở bảng điều khiển để nạp điện và thực hiện lần thử tiếp theo.`;
      } else {
        els.liveExplanationText.innerHTML =
          `<strong>Trạng thái trước khi chiếu sáng:</strong> Một ${mName} (<code>${sym}</code>) tích điện ${d.polarity === 'negative' ? 'âm (<code>−</code>)' : 'dương (<code>+</code>)'} chạm vào quả cầu tiếp điện (4), làm kim tĩnh điện kế (6) lệch đi một góc xác định <strong>${d.needleAngleDeg.toFixed(1)}°</strong>.`;
      }
      return;
    }

    // Đèn hồ quang đang BẬT:
    if (d.filter === 'uv_absorbing_glass') {
      els.liveExplanationText.innerHTML =
        `<strong>Đặt kính hấp thụ tia tử ngoại (Bộ phận 2):</strong> Tấm kính thủy tinh đã hấp thụ tia tử ngoại trước khi bức xạ chiếu tới ${mName}. Ánh sáng nhìn thấy đi qua kính không làm bật được electron nên <strong>hiện tượng không xảy ra — góc lệch kim tĩnh điện kế giữ nguyên (${d.needleAngleDeg.toFixed(1)}°)</strong>.`;
      return;
    }

    if (d.polarity === 'positive') {
      els.liveExplanationText.innerHTML =
        `<strong>Trường hợp mở rộng — ${d.metalInfo.name} tích điện dương (+):</strong> Tia tử ngoại vẫn làm bật các <strong>quang electron</strong> ra khỏi mặt kim loại, nhưng lực hút tĩnh điện của tấm tích điện dương lập tức kéo chúng quay trở lại nên <strong>góc lệch của kim tĩnh điện kế không giảm (${d.needleAngleDeg.toFixed(1)}°)</strong>.`;
      return;
    }

    if (d.chargeRatio <= 0.015) {
      els.liveExplanationText.innerHTML =
        `<strong>Hoàn tất hiện tượng:</strong> Chùm tia tử ngoại từ hồ quang điện đã làm bật hết các electron dư ra khỏi mặt ${mName}, khiến <strong>góc lệch của kim tĩnh điện kế giảm hẳn về 0°</strong>. Bấm <strong>Tích điện lại cho tấm kim loại</strong> để thử với kính hấp thụ UV hoặc kim loại khác!`;
      return;
    }

    els.liveExplanationText.innerHTML =
      `<strong>Hiện tượng quang điện đang xảy ra!</strong> Tia tử ngoại từ hồ quang điện chiếu vào ${mName} (<code>${sym}</code>) tích điện âm làm bật các <strong>quang electron</strong> ra khỏi bề mặt. Tấm kim loại mất dần điện tích âm nên <strong>góc lệch của kim tĩnh điện kế giảm dần (${d.needleAngleDeg.toFixed(1)}°)</strong>.`;
  }

  // ================= SỰ KIỆN TƯƠNG TÁC =================

  els.btnArcLamp.addEventListener('click', () => {
    model.state.arcOn = !model.state.arcOn;
    syncControlsUI();
  });

  els.sliderIntensity.addEventListener('input', (e) => {
    model.state.intensityPct = parseInt(e.target.value, 10);
    syncControlsUI();
  });

  els.filterButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      model.state.filter = btn.dataset.filter;
      syncControlsUI();
    });

    btn.addEventListener('keydown', (e) => {
      if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault();
        const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + els.filterButtons.length) % els.filterButtons.length;
        model.state.filter = els.filterButtons[nextIdx].dataset.filter;
        syncControlsUI();
        els.filterButtons[nextIdx].focus();
      }
    });
  });

  els.selectMetal.addEventListener('change', (e) => {
    model.state.metal = e.target.value;
    model.rechargePlate();
    syncControlsUI();
  });

  els.polarityButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      model.state.polarity = btn.dataset.polarity;
      model.rechargePlate();
      syncControlsUI();
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = (idx + 1) % els.polarityButtons.length;
        model.state.polarity = els.polarityButtons[nextIdx].dataset.polarity;
        model.rechargePlate();
        syncControlsUI();
        els.polarityButtons[nextIdx].focus();
      }
    });
  });

  els.sliderInitialAngle.addEventListener('input', (e) => {
    model.state.initialAngleDeg = parseInt(e.target.value, 10);
    model.rechargePlate();
    syncControlsUI();
  });

  els.btnRecharge.addEventListener('click', () => {
    model.rechargePlate();
    syncControlsUI();
  });

  els.btnResetAll.addEventListener('click', () => {
    model.resetAll();
    syncControlsUI();
  });

  // Nút thao tác nhanh ngay trên khung Hình 9.1
  els.btnPresetDirectUV.addEventListener('click', () => {
    model.state.metal = 'Zn';
    model.state.polarity = 'negative';
    model.state.filter = 'none';
    if (model.chargeRatio < 0.25) {
      model.rechargePlate();
    }
    model.state.arcOn = true;
    syncControlsUI();
  });

  els.btnPresetBlockUV.addEventListener('click', () => {
    model.state.filter = 'uv_absorbing_glass';
    if (model.chargeRatio < 0.2) {
      model.state.polarity = 'negative';
      model.rechargePlate();
    }
    model.state.arcOn = true;
    syncControlsUI();
  });

  // 4 Thẻ kịch bản thực hành chuẩn SGK
  els.scenarioButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const sc = btn.dataset.scenario;
      model.state.initialAngleDeg = 48;
      model.state.intensityPct = 100;

      if (sc === 'zn_neg_uv') {
        model.state.metal = 'Zn';
        model.state.polarity = 'negative';
        model.state.filter = 'none';
      } else if (sc === 'zn_neg_glass') {
        model.state.metal = 'Zn';
        model.state.polarity = 'negative';
        model.state.filter = 'uv_absorbing_glass';
      } else if (sc === 'al_neg_uv') {
        model.state.metal = 'Al';
        model.state.polarity = 'negative';
        model.state.filter = 'none';
      } else if (sc === 'zn_pos_uv') {
        model.state.metal = 'Zn';
        model.state.polarity = 'positive';
        model.state.filter = 'none';
      }

      model.rechargePlate();
      model.state.arcOn = true;
      syncControlsUI();
      els.workspaceSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Công cụ Header: Ẩn/hiện số 1–6, Quang electron, Chuyển nền Sáng/Tối
  els.btnToggleNumbers.addEventListener('click', () => {
    renderer.showNumbers = !renderer.showNumbers;
    els.btnToggleNumbers.classList.toggle('is-active', renderer.showNumbers);
    els.btnToggleNumbers.setAttribute('aria-pressed', String(renderer.showNumbers));
  });

  els.btnToggleElectrons.addEventListener('click', () => {
    renderer.showElectrons = !renderer.showElectrons;
    els.btnToggleElectrons.classList.toggle('is-active', renderer.showElectrons);
    els.btnToggleElectrons.setAttribute('aria-pressed', String(renderer.showElectrons));
  });

  els.btnToggleTheme.addEventListener('click', () => {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    const nextTheme = isDark ? 'textbook' : 'dark';
    html.setAttribute('data-theme', nextTheme);

    const activeDark = nextTheme === 'dark';
    els.btnToggleTheme.classList.toggle('is-active', activeDark);
    els.btnToggleTheme.setAttribute('aria-pressed', String(activeDark));
    els.labelTheme.textContent = activeDark ? 'Nền sáng SGK' : 'Nền tối';
  });

  // Câu hỏi trắc nghiệm cuối bài
  document.querySelectorAll('.quiz-card').forEach((card) => {
    const correct = card.dataset.correct;
    const noteEl = card.querySelector('.quiz-answer-note');
    const choices = card.querySelectorAll('.quiz-btn');

    choices.forEach((btn) => {
      btn.addEventListener('click', () => {
        choices.forEach((c) => c.classList.remove('is-correct', 'is-wrong'));
        if (btn.dataset.choice === correct) {
          btn.classList.add('is-correct');
          noteEl.textContent =
            correct === 'c'
              ? 'Chính xác! Thủy tinh hấp thụ mạnh tia tử ngoại; chỉ có tia tử ngoại (bước sóng ngắn hơn giới hạn quang điện của kẽm) mới làm bật được electron khỏi tấm kẽm.'
              : 'Chính xác! Quang electron mang điện âm vừa bứt khỏi bề mặt sẽ bị tấm kẽm tích điện dương hút quay trở lại ngay nên độ lớn điện tích của tấm kẽm không giảm.';
        } else {
          btn.classList.add('is-wrong');
          noteEl.textContent =
            'Chưa đúng. Bạn có thể bấm chạy trực tiếp thí nghiệm tương ứng ở trên để kiểm chứng hiện tượng của kim tĩnh điện kế!';
        }
        noteEl.classList.remove('hidden');
      });
    });
  });

  let resizeRaf = null;
  window.addEventListener('resize', () => {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => renderer.resize());
  });

  // Vòng lặp thời gian thực
  let lastTime = performance.now();
  function loop(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;

    model.step(dt);
    renderer.render();
    updateLiveReadouts();

    requestAnimationFrame(loop);
  }

  syncControlsUI();
  renderer.resize();
  requestAnimationFrame(loop);
})();
