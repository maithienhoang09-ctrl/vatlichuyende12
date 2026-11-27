/**
 * BỘ ĐIỀU KHIỂN TƯƠNG TÁC BÀI HỌC SÁCH GIÁO KHOA HÌNH 9.1 (HERTZ 1887)
 * MỞ RỘNG NHÓM KIM LOẠI KIỀM & KIỀM THỔ (Ca, Na, K, Cs)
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
    arcBtnSubText: document.getElementById('arcBtnSubText'),
    arcBtnStateChip: document.getElementById('arcBtnStateChip'),
    sourceButtons: Array.from(document.querySelectorAll('.source-btn[data-source]')),
    sliderIntensity: document.getElementById('sliderIntensity'),
    outIntensity: document.getElementById('outIntensity'),

    filterButtons: Array.from(document.querySelectorAll('.choice-btn[data-filter]')),
    selectMetal: document.getElementById('selectMetal'),
    metalThresholdNote: document.getElementById('metalThresholdNote'),
    polarityButtons: Array.from(document.querySelectorAll('.pol-btn[data-polarity]')),
    sliderInitialAngle: document.getElementById('sliderInitialAngle'),
    outInitialAngle: document.getElementById('outInitialAngle'),

    btnRecharge: document.getElementById('btnRecharge'),
    btnResetAll: document.getElementById('btnResetAll'),

    scenarioButtons: Array.from(document.querySelectorAll('.exp-run-btn[data-scenario]')),
    quickMetalButtons: Array.from(document.querySelectorAll('.mini-metal-btn[data-quick-metal]')),
    workspaceSection: document.getElementById('mo-phong-hinh-9-1')
  };

  function syncControlsUI() {
    const d = model.getDerivedState();
    const isVisibleLamp = d.lightSource === 'visible';

    // 1. Nút nguồn sáng & loại nguồn sáng
    els.btnArcLamp.classList.toggle('is-on', d.arcOn);
    els.btnArcLamp.setAttribute('aria-pressed', String(d.arcOn));
    if (isVisibleLamp) {
      els.arcBtnMainText.textContent = d.arcOn ? 'TẮT ĐÈN ÁNH SÁNG THƯỜNG' : 'BẬT ĐÈN ÁNH SÁNG THƯỜNG';
      els.arcBtnSubText.textContent = 'Phát ánh sáng nhìn thấy (tím, lam, lục... · không UV)';
    } else {
      els.arcBtnMainText.textContent = d.arcOn ? 'TẮT ĐÈN HỒ QUANG ĐIỆN' : 'BẬT ĐÈN HỒ QUANG ĐIỆN';
      els.arcBtnSubText.textContent = 'Phát ánh sáng nhìn thấy + tia tử ngoại mạnh';
    }
    els.arcBtnStateChip.textContent = d.arcOn ? 'ĐANG BẬT' : 'TẮT';

    els.sourceButtons.forEach((btn) => {
      const selected = btn.dataset.source === d.lightSource;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });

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

    // 4. Kim loại & giới hạn quang điện λ0 (Bộ phận 3)
    els.selectMetal.value = d.metal;
    const lambdaStr = d.metalInfo.lambda0Um.toFixed(2).replace('.', ',');
    const isAlkali = d.metalInfo.group === 'alkali';
    els.metalThresholdNote.classList.toggle('is-alkali', isAlkali);
    if (isAlkali) {
      els.metalThresholdNote.innerHTML =
        `<strong>${d.metalInfo.groupLabel} (${d.metalInfo.symbol}):</strong> λ₀ = <strong>${lambdaStr} μm</strong> (${d.metalInfo.regionLabel}) — <em>Dễ xảy ra quang điện! Chỉ cần chiếu ánh sáng thường là đã bật electron.</em>`;
    } else {
      els.metalThresholdNote.innerHTML =
        `<strong>${d.metalInfo.groupLabel} (${d.metalInfo.symbol}):</strong> λ₀ = <strong>${lambdaStr} μm</strong> — cần chiếu <em>tia tử ngoại</em> (λ ≤ ${lambdaStr} μm) mới bật được electron.`;
    }

    els.polarityButtons.forEach((btn) => {
      const selected = btn.dataset.polarity === d.polarity;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-checked', String(selected));
      btn.tabIndex = selected ? 0 : -1;
    });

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

    // 3. Bức xạ tới tấm kim loại (3)
    if (!d.arcOn) {
      els.valUVStatus.textContent = 'Chưa chiếu';
      els.subUVStatus.textContent = 'Nguồn sáng đang tắt';
    } else if (d.lightSource === 'visible') {
      els.valUVStatus.textContent = 'Ánh sáng nhìn thấy';
      els.subUVStatus.textContent = 'Tím, lam, lục... (không có tia UV)';
    } else if (d.filter === 'uv_absorbing_glass') {
      els.valUVStatus.textContent = 'Chỉ ánh sáng thường';
      els.subUVStatus.textContent = 'Tia UV đã bị kính thủy tinh hấp thụ';
    } else if (d.filter === 'quartz') {
      els.valUVStatus.textContent = 'UV + Nhìn thấy';
      els.subUVStatus.textContent = 'Truyền qua tấm thạch anh (~92% UV)';
    } else {
      els.valUVStatus.textContent = 'Tia UV + Nhìn thấy';
      els.subUVStatus.textContent = 'Chiếu trực tiếp từ hồ quang điện';
    }

    // 4. Quang electron bật ra
    els.valPhotoelectrons.textContent = `${d.emissionRatePerSec} hạt/s`;
    if (!d.arcOn) {
      els.subPhotoelectrons.textContent = 'Không có bức xạ chiếu tới';
    } else if (!d.hasPhotoelectricEmission) {
      els.subPhotoelectrons.textContent = 'Bước sóng λ > λ₀: không bật được e⁻';
    } else if (d.polarity === 'positive') {
      els.subPhotoelectrons.textContent = 'Bật ra nhưng bị hút ngược trở lại';
    } else if (d.chargeRatio <= 0.01) {
      els.subPhotoelectrons.textContent = 'Tấm kim loại đã mất hết điện tích âm';
    } else if (d.emittedByVisibleOnly) {
      els.subPhotoelectrons.textContent = 'Bật ra nhờ ánh sáng nhìn thấy!';
    } else {
      els.subPhotoelectrons.textContent = 'Bị đẩy ra xa tấm kim loại âm';
    }

    updateLiveExplanation(d);
  }

  function updateLiveExplanation(d) {
    const mName = d.metalInfo.name.toLowerCase();
    const sym = d.metalInfo.symbol;
    const lambdaStr = d.metalInfo.lambda0Um.toFixed(2).replace('.', ',');
    const isAlkali = d.metalInfo.group === 'alkali';

    if (!d.arcOn) {
      if (d.chargeRatio <= 0.02) {
        els.liveExplanationText.innerHTML =
          `<strong>Đã mất hết điện tích âm:</strong> Kim tĩnh điện kế (6) đang chỉ <strong>0.0°</strong>. Bấm nút <strong>Tích điện lại cho tấm kim loại</strong> ở bảng điều khiển để nạp điện và thử nghiệm tiếp.`;
      } else {
        els.liveExplanationText.innerHTML =
          `<strong>Trạng thái trước khi chiếu sáng:</strong> Một ${mName} (<code>${sym}</code>, <code>λ₀ = ${lambdaStr} μm</code>) tích điện ${d.polarity === 'negative' ? 'âm (<code>−</code>)' : 'dương (<code>+</code>)'} chạm vào quả cầu tiếp điện (4), làm kim tĩnh điện kế (6) lệch góc <strong>${d.needleAngleDeg.toFixed(1)}°</strong>.`;
      }
      return;
    }

    // Nguồn sáng đang BẬT nhưng KHÔNG gây ra hiệu ứng quang điện (Zn, Al, Cu chiếu ánh sáng thường hoặc qua kính chắn UV)
    if (!d.hasPhotoelectricEmission) {
      if (d.lightSource === 'visible') {
        els.liveExplanationText.innerHTML =
          `<strong>Không xảy ra quang điện với kim loại thường:</strong> Đang chiếu <strong>ánh sáng nhìn thấy</strong> (λ ≥ 0,40 μm) vào ${mName} có <code>λ₀ = ${lambdaStr} μm</code> (λ &gt; λ₀) nên không bật được electron — kim đứng yên ở <strong>${d.needleAngleDeg.toFixed(1)}°</strong>. Hãy thử đổi sang <strong>kim loại kiềm / kiềm thổ (Ca, Na, K, Cs)</strong> để thấy sự khác biệt!`;
      } else {
        els.liveExplanationText.innerHTML =
          `<strong>Đặt kính hấp thụ tia tử ngoại (Bộ phận 2):</strong> Tấm kính thủy tinh đã chặn tia tử ngoại; ánh sáng nhìn thấy đi qua kính có <code>λ &gt; ${lambdaStr} μm</code> nên không bật được electron khỏi ${mName} — góc lệch giữ nguyên <strong>${d.needleAngleDeg.toFixed(1)}°</strong>.`;
      }
      return;
    }

    // Có xảy ra hiệu ứng quang điện nhưng tấm tích điện dương (+)
    if (d.polarity === 'positive') {
      els.liveExplanationText.innerHTML =
        `<strong>Trường hợp mở rộng — ${d.metalInfo.name} tích điện dương (+):</strong> Bức xạ chiếu tới vẫn làm bật các <strong>quang electron</strong> ra khỏi mặt kim loại, nhưng lực hút tĩnh điện của tấm dương lập tức kéo chúng quay trở lại nên <strong>góc lệch kim không giảm (${d.needleAngleDeg.toFixed(1)}°)</strong>.`;
      return;
    }

    // Đã phóng hết điện tích âm về 0°
    if (d.chargeRatio <= 0.015) {
      els.liveExplanationText.innerHTML = isAlkali && d.emittedByVisibleOnly
        ? `<strong>Hoàn tất hiện tượng trên ${d.metalInfo.groupLabel.toLowerCase()} (<code>${sym}</code>):</strong> Chỉ với <strong>ánh sáng nhìn thấy</strong> (tím, lam, lục...), toàn bộ điện tích âm dư trên ${mName} (<code>λ₀ = ${lambdaStr} μm</code>) đã bật ra hết, đưa kim tĩnh điện kế về <strong>0°</strong>!`
        : `<strong>Hoàn tất hiện tượng:</strong> Bức xạ chiếu tới đã làm bật hết các electron dư ra khỏi mặt ${mName}, khiến <strong>góc lệch của kim tĩnh điện kế giảm hẳn về 0°</strong>.`;
      return;
    }

    // Đang giảm góc lệch (hiệu ứng quang điện đang diễn ra trên tấm tích điện âm)
    if (isAlkali && d.emittedByVisibleOnly) {
      els.liveExplanationText.innerHTML =
        `<strong>Đặc trưng của ${d.metalInfo.groupLabel} (<code>${sym}</code>, λ₀ = ${lambdaStr} μm):</strong> Dễ xảy ra quang điện! Dù không có tia tử ngoại, chỉ cần <strong>ánh sáng nhìn thấy thông thường</strong> (tím, lam, lục...) đã đủ năng lượng làm bật các <strong>quang electron</strong> khiến góc lệch kim giảm nhanh (<strong>${d.needleAngleDeg.toFixed(1)}°</strong>).`;
    } else {
      els.liveExplanationText.innerHTML =
        `<strong>Hiện tượng quang điện đang xảy ra!</strong> Bức xạ có bước sóng <code>λ ≤ λ₀ (${lambdaStr} μm)</code> chiếu vào ${mName} (<code>${sym}</code>) tích điện âm làm bật các <strong>quang electron</strong> ra khỏi bề mặt, khiến <strong>góc lệch kim tĩnh điện kế giảm dần (${d.needleAngleDeg.toFixed(1)}°)</strong>.`;
    }
  }

  // ================= SỰ KIỆN TƯƠNG TÁC =================

  els.btnArcLamp.addEventListener('click', () => {
    model.state.arcOn = !model.state.arcOn;
    syncControlsUI();
  });

  els.sourceButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      model.state.lightSource = btn.dataset.source;
      syncControlsUI();
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = (idx + 1) % els.sourceButtons.length;
        model.state.lightSource = els.sourceButtons[nextIdx].dataset.source;
        syncControlsUI();
        els.sourceButtons[nextIdx].focus();
      }
    });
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

  // 5 Thẻ kịch bản thực hành chuẩn SGK & mở rộng kiềm/kiềm thổ
  els.scenarioButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const sc = btn.dataset.scenario;
      model.state.initialAngleDeg = 48;
      model.state.intensityPct = 100;

      if (sc === 'zn_neg_uv') {
        model.state.metal = 'Zn';
        model.state.lightSource = 'arc';
        model.state.polarity = 'negative';
        model.state.filter = 'none';
      } else if (sc === 'zn_neg_glass') {
        model.state.metal = 'Zn';
        model.state.lightSource = 'arc';
        model.state.polarity = 'negative';
        model.state.filter = 'uv_absorbing_glass';
      } else if (sc === 'al_neg_uv') {
        model.state.metal = 'Al';
        model.state.lightSource = 'arc';
        model.state.polarity = 'negative';
        model.state.filter = 'none';
      } else if (sc === 'na_visible') {
        model.state.metal = 'Na';
        model.state.lightSource = 'visible';
        model.state.polarity = 'negative';
        model.state.filter = 'none';
      } else if (sc === 'zn_pos_uv') {
        model.state.metal = 'Zn';
        model.state.lightSource = 'arc';
        model.state.polarity = 'positive';
        model.state.filter = 'none';
      }

      model.rechargePlate();
      model.state.arcOn = true;
      syncControlsUI();
      els.workspaceSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  // Các nút bấm thử nhanh từng nguyên tố (Cu, Zn, Al, Ca, Na, K, Cs) ngay trong bảng giới hạn quang điện
  els.quickMetalButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      model.state.metal = btn.dataset.quickMetal;
      model.state.lightSource = btn.dataset.quickSource || 'arc';
      model.state.polarity = 'negative';
      model.state.filter = 'none';
      model.state.initialAngleDeg = 48;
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
          if (correct === 'c') {
            noteEl.textContent =
              'Chính xác! Thủy tinh hấp thụ mạnh tia tử ngoại; chỉ có tia tử ngoại (λ ≤ 0,35 μm) mới làm bật được electron khỏi tấm kẽm.';
          } else if (correct === 'b') {
            noteEl.textContent =
              'Chính xác! Quang electron mang điện âm vừa bứt khỏi bề mặt sẽ bị tấm kẽm tích điện dương hút quay trở lại ngay nên độ lớn điện tích của tấm kẽm không giảm.';
          } else {
            noteEl.textContent =
              'Chính xác! Kim loại kiềm và kiềm thổ (Ca, Na, K, Cs) có giới hạn quang điện λ₀ từ 0,43 μm đến 0,58 μm nằm trong vùng ánh sáng nhìn thấy, nên chỉ cần chiếu ánh sáng thường (tím, lam, lục...) là đã bật electron!';
          }
        } else {
          btn.classList.add('is-wrong');
          noteEl.textContent =
            'Chưa đúng. Bạn có thể bấm nút "Thử Na (0,50 μm)" hoặc chạy kịch bản tương ứng ở trên để quan sát trực tiếp hiện tượng!';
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
