/* ==========================================================================
   CSS Liquid Glass Generator — Optics Engine, Draggable Stage & Exporters
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'clg_workspace_v1';
  const THEME_KEY = 'clg_theme_v1';
  const SOUND_KEY = 'clg_sound_v1';

  const RECIPES = {
    'apple-liquid': {
      blur: 22,
      saturate: 180,
      opacity: 0.20,
      radius: 24,
      specular: 0.55,
      angle: 135,
      shadow: 28,
      tint: '#ffffff',
      textColor: '#ffffff',
      noise: true,
      scene: 'aurora'
    },
    'obsidian-smoke': {
      blur: 28,
      saturate: 150,
      opacity: 0.44,
      radius: 20,
      specular: 0.35,
      angle: 120,
      shadow: 38,
      tint: '#0f172a',
      textColor: '#f8fafc',
      noise: true,
      scene: 'architectural'
    },
    'aqua-prism': {
      blur: 18,
      saturate: 215,
      opacity: 0.24,
      radius: 28,
      specular: 0.72,
      angle: 155,
      shadow: 24,
      tint: '#99f6e4',
      textColor: '#ffffff',
      noise: false,
      scene: 'botanical'
    },
    'warm-mica': {
      blur: 30,
      saturate: 140,
      opacity: 0.28,
      radius: 18,
      specular: 0.45,
      angle: 110,
      shadow: 22,
      tint: '#fef3c7',
      textColor: '#ffffff',
      noise: true,
      scene: 'sunset'
    }
  };

  const Sound = {
    ctx: null,
    enabled: true,
    init() {
      try {
        const s = localStorage.getItem(SOUND_KEY);
        if (s !== null) this.enabled = s === 'true';
      } catch (_) {}
      this.sync();
    },
    play(type) {
      if (!this.enabled) return;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(type === 'save' ? 680 : 520, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'save' ? 880 : 410, now + 0.06);
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.start(now);
      osc.stop(now + 0.08);
    },
    toggle() {
      this.enabled = !this.enabled;
      try { localStorage.setItem(SOUND_KEY, String(this.enabled)); } catch (_) {}
      this.sync();
      if (this.enabled) this.play('click');
    },
    sync() {
      const btn = document.getElementById('btn-sound');
      const icon = document.getElementById('sound-icon');
      if (btn) btn.setAttribute('aria-pressed', String(this.enabled));
      if (icon) icon.setAttribute('data-lucide', this.enabled ? 'volume-2' : 'volume-x');
      refreshIcons();
    }
  };

  const state = {
    ...RECIPES['apple-liquid'],
    codeFormat: 'css',
    tableView: false,
    offsetX: 0,
    offsetY: 0,
    customRecipes: []
  };

  let opticsChart = null;

  const els = {
    blur: document.getElementById('ctrl-blur'),
    saturate: document.getElementById('ctrl-saturate'),
    opacity: document.getElementById('ctrl-opacity'),
    radius: document.getElementById('ctrl-radius'),
    specular: document.getElementById('ctrl-specular'),
    angle: document.getElementById('ctrl-angle'),
    shadow: document.getElementById('ctrl-shadow'),
    tint: document.getElementById('ctrl-tint'),
    textColor: document.getElementById('ctrl-text-color'),
    noise: document.getElementById('ctrl-noise'),
    glassCard: document.getElementById('glass-card'),
    glassDraggable: document.getElementById('glass-draggable'),
    stageBackdrop: document.getElementById('stage-backdrop'),
    codeOutput: document.getElementById('code-output'),
    contrastStatus: document.getElementById('contrast-status'),
    contrastBadge: document.getElementById('contrast-badge'),
    chartWrap: document.getElementById('chart-wrap'),
    chartTable: document.getElementById('chart-table'),
    btnToggleTable: document.getElementById('btn-toggle-table'),
    savedRecipesWrap: document.getElementById('saved-recipes-wrap'),
    savedRecipesList: document.getElementById('saved-recipes-list'),
    confirmModal: document.getElementById('confirm-modal'),
    toastStack: document.getElementById('toast-stack')
  };

  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  function showToast(msg) {
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = msg;
    els.toastStack.appendChild(item);
    setTimeout(() => item.remove(), 2500);
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function luminance({ r, g, b }) {
    const a = [r, g, b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }

  /* ---------- Theme ---------- */
  function getEffectiveTheme() {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(theme) {
    if (theme === 'dark' || theme === 'light') {
      document.documentElement.setAttribute('data-theme', theme);
      try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const eff = getEffectiveTheme();
    document.getElementById('btn-theme').setAttribute('aria-pressed', String(eff === 'dark'));
    document.getElementById('theme-icon').setAttribute('data-lucide', eff === 'dark' ? 'sun' : 'moon');
    refreshIcons();
    renderChart();
  }

  /* ---------- Render Liquid Glass Surface & Code ---------- */
  function render() {
    const rgb = hexToRgb(state.tint);
    const bgRgba = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${state.opacity.toFixed(2)})`;
    const rimAlpha = state.specular.toFixed(2);
    const rimSoft = (state.specular * 0.25).toFixed(2);
    const backdropVal = `blur(${state.blur}px) saturate(${state.saturate}%)`;
    const shadowVal = `0 ${Math.round(state.shadow * 0.6)}px ${state.shadow}px rgba(0, 0, 0, 0.28), inset 0 1px 1px rgba(255, 255, 255, ${rimAlpha})`;

    els.glassCard.style.background = bgRgba;
    els.glassCard.style.backdropFilter = backdropVal;
    els.glassCard.style.webkitBackdropFilter = backdropVal;
    els.glassCard.style.borderRadius = `${state.radius}px`;
    els.glassCard.style.color = state.textColor;
    els.glassCard.style.boxShadow = shadowVal;
    els.glassCard.style.border = `1px solid rgba(255, 255, 255, ${Math.max(0.14, state.specular * 0.65).toFixed(2)})`;

    const specEdge = els.glassCard.querySelector('.glass-specular-edge');
    if (specEdge) {
      specEdge.style.background = `linear-gradient(${state.angle}deg, rgba(255,255,255,${rimAlpha}) 0%, rgba(255,255,255,${rimSoft}) 38%, rgba(255,255,255,0) 68%)`;
    }
    const grainEl = els.glassCard.querySelector('.glass-grain');
    if (grainEl) grainEl.hidden = !state.noise;

    els.glassDraggable.style.transform = `translate3d(${state.offsetX}px, ${state.offsetY}px, 0)`;

    // Update outputs & badges
    document.getElementById('val-blur').textContent = `${state.blur}px`;
    document.getElementById('val-saturate').textContent = `${state.saturate}%`;
    document.getElementById('val-opacity').textContent = state.opacity.toFixed(2);
    document.getElementById('val-radius').textContent = `${state.radius}px`;
    document.getElementById('val-specular').textContent = state.specular.toFixed(2);
    document.getElementById('val-angle').textContent = `${state.angle}deg`;
    document.getElementById('val-shadow').textContent = `${state.shadow}px`;

    document.getElementById('card-metric-blur').textContent = `${state.blur}px`;
    document.getElementById('card-metric-sat').textContent = `${state.saturate}%`;

    // Estimate readability against blended dark studio backdrop
    const inkLum = luminance(hexToRgb(state.textColor));
    const tintLum = luminance(rgb);
    const estBgLum = 0.08 * (1 - state.opacity) + tintLum * state.opacity;
    const ratio = (Math.max(inkLum, estBgLum) + 0.05) / (Math.min(inkLum, estBgLum) + 0.05);
    const passAA = ratio >= 4.5;
    document.getElementById('card-metric-contrast').textContent = `${ratio.toFixed(1)}:1`;
    els.contrastStatus.textContent = `${ratio.toFixed(2)}:1 Estimated Ratio`;
    els.contrastBadge.textContent = passAA ? 'WCAG AA Pass' : 'Low Contrast';
    els.contrastBadge.style.background = passAA ? 'var(--good-soft)' : 'rgba(220,60,61,0.16)';
    els.contrastBadge.style.color = passAA ? 'var(--good-text)' : '#dc3c3d';

    // Code Snippet
    if (state.codeFormat === 'css') {
      els.codeOutput.textContent = [
        '.liquid-glass {',
        `  background: ${bgRgba};`,
        `  backdrop-filter: ${backdropVal};`,
        `  -webkit-backdrop-filter: ${backdropVal};`,
        `  border-radius: ${state.radius}px;`,
        `  border: 1px solid rgba(255, 255, 255, ${Math.max(0.14, state.specular * 0.65).toFixed(2)});`,
        `  box-shadow: ${shadowVal};`,
        `  background-image: linear-gradient(${state.angle}deg, rgba(255,255,255,${(state.specular * 0.25).toFixed(2)}) 0%, transparent 65%);`,
        `  color: ${state.textColor};`,
        '}'
      ].join('\n');
    } else {
      const blurClass = state.blur <= 8 ? 'backdrop-blur-sm' : state.blur <= 16 ? 'backdrop-blur-md' : state.blur <= 24 ? 'backdrop-blur-xl' : 'backdrop-blur-2xl';
      els.codeOutput.textContent = [
        '<!-- Tailwind Utility Composition -->',
        `<div class="relative overflow-hidden ${blurClass} backdrop-saturate-[${state.saturate}%]`,
        `  rounded-[${state.radius}px] border border-white/25`,
        `  bg-[${bgRgba}] shadow-[0_${Math.round(state.shadow * 0.6)}px_${state.shadow}px_rgba(0,0,0,0.28)]">`,
        '  <!-- Content -->',
        '</div>'
      ].join('\n');
    }

    // Scene backdrop
    els.stageBackdrop.className = `stage-backdrop backdrop-${state.scene}`;
    document.querySelectorAll('.scene-btn[data-scene]').forEach((b) => {
      b.classList.toggle('active', b.dataset.scene === state.scene);
    });

    renderChart();
    saveWorkspace();
  }

  function renderChart() {
    const metrics = [
      { label: 'Blur', val: Math.round((state.blur / 48) * 100), raw: `${state.blur}px` },
      { label: 'Saturate', val: Math.round(((state.saturate - 80) / 180) * 100), raw: `${state.saturate}%` },
      { label: 'Tint', val: Math.round((state.opacity / 0.75) * 100), raw: state.opacity.toFixed(2) },
      { label: 'Specular', val: Math.round(state.specular * 100), raw: state.specular.toFixed(2) },
      { label: 'Shadow', val: Math.round((state.shadow / 64) * 100), raw: `${state.shadow}px` }
    ];

    const tbl = document.createElement('table');
    tbl.className = 'spec-table';
    tbl.innerHTML = '<thead><tr><th>Property</th><th>Value</th><th>Normalized %</th></tr></thead><tbody></tbody>';
    const tbody = tbl.querySelector('tbody');
    metrics.forEach((m) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${m.label}</td><td>${m.raw}</td><td>${m.val}%</td>`;
      tbody.appendChild(tr);
    });
    els.chartTable.innerHTML = '';
    els.chartTable.appendChild(tbl);

    const canvas = document.getElementById('optics-chart');
    if (!canvas || !window.Chart) return;
    if (opticsChart) { opticsChart.destroy(); opticsChart = null; }

    const st = getComputedStyle(document.documentElement);
    const barColor = st.getPropertyValue('--series-1').trim() || '#00b894';
    const textCol = st.getPropertyValue('--text-secondary').trim() || '#475569';
    const gridCol = st.getPropertyValue('--border').trim() || 'rgba(15,23,42,0.12)';

    opticsChart = new window.Chart(canvas.getContext('2d'), {
      type: 'bar',
      data: {
        labels: metrics.map((m) => m.label),
        datasets: [{
          label: 'Optical Intensity (%)',
          data: metrics.map((m) => m.val),
          backgroundColor: barColor,
          borderRadius: 4,
          maxBarThickness: 26
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: textCol, font: { size: 11 } } },
          y: { min: 0, max: 100, ticks: { color: textCol, font: { size: 11 } }, grid: { color: gridCol } }
        }
      }
    });
  }

  function syncInputs() {
    els.blur.value = state.blur;
    els.saturate.value = state.saturate;
    els.opacity.value = Math.round(state.opacity * 100);
    els.radius.value = state.radius;
    els.specular.value = Math.round(state.specular * 100);
    els.angle.value = state.angle;
    els.shadow.value = state.shadow;
    els.tint.value = state.tint;
    els.textColor.value = state.textColor;
    els.noise.checked = state.noise;
  }

  function renderSavedRecipes() {
    els.savedRecipesList.innerHTML = '';
    els.savedRecipesWrap.hidden = state.customRecipes.length === 0;
    state.customRecipes.forEach((rec, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'recipe-chip';
      btn.textContent = rec.name || `Recipe ${idx + 1}`;
      btn.addEventListener('click', () => {
        Object.assign(state, rec.data);
        syncInputs();
        render();
        Sound.play('click');
        showToast(`Applied ${btn.textContent}`);
      });
      els.savedRecipesList.appendChild(btn);
    });
  }

  /* ---------- Draggable Card ---------- */
  function initDraggable() {
    let startX = 0;
    let startY = 0;
    let origX = 0;
    let origY = 0;
    let active = false;

    els.glassDraggable.addEventListener('pointerdown', (e) => {
      active = true;
      startX = e.clientX;
      startY = e.clientY;
      origX = state.offsetX;
      origY = state.offsetY;
      els.glassDraggable.setPointerCapture(e.pointerId);
    });
    els.glassDraggable.addEventListener('pointermove', (e) => {
      if (!active) return;
      state.offsetX = Math.max(-180, Math.min(180, origX + (e.clientX - startX)));
      state.offsetY = Math.max(-140, Math.min(140, origY + (e.clientY - startY)));
      els.glassDraggable.style.transform = `translate3d(${state.offsetX}px, ${state.offsetY}px, 0)`;
    });
    els.glassDraggable.addEventListener('pointerup', () => {
      if (active) { active = false; saveWorkspace(); }
    });
    els.glassDraggable.addEventListener('keydown', (e) => {
      const step = 10;
      if (e.key === 'ArrowLeft') state.offsetX = Math.max(-180, state.offsetX - step);
      else if (e.key === 'ArrowRight') state.offsetX = Math.min(180, state.offsetX + step);
      else if (e.key === 'ArrowUp') state.offsetY = Math.max(-140, state.offsetY - step);
      else if (e.key === 'ArrowDown') state.offsetY = Math.min(140, state.offsetY + step);
      else return;
      e.preventDefault();
      els.glassDraggable.style.transform = `translate3d(${state.offsetX}px, ${state.offsetY}px, 0)`;
      saveWorkspace();
    });
  }

  /* ---------- Persistence & Exports ---------- */
  function saveWorkspace() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        blur: state.blur,
        saturate: state.saturate,
        opacity: state.opacity,
        radius: state.radius,
        specular: state.specular,
        angle: state.angle,
        shadow: state.shadow,
        tint: state.tint,
        textColor: state.textColor,
        noise: state.noise,
        scene: state.scene,
        offsetX: state.offsetX,
        offsetY: state.offsetY,
        customRecipes: state.customRecipes
      }));
    } catch (_) {}
  }

  function loadWorkspace() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && typeof d.blur === 'number') {
        Object.assign(state, d);
      }
    } catch (_) {}
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /* ---------- Events ---------- */
  function bindEvents() {
    const mapSlider = (el, prop, scale = 1) => {
      el.addEventListener('input', () => {
        state[prop] = Number(el.value) / scale;
        render();
      });
    };
    mapSlider(els.blur, 'blur');
    mapSlider(els.saturate, 'saturate');
    mapSlider(els.opacity, 'opacity', 100);
    mapSlider(els.radius, 'radius');
    mapSlider(els.specular, 'specular', 100);
    mapSlider(els.angle, 'angle');
    mapSlider(els.shadow, 'shadow');

    els.tint.addEventListener('input', () => { state.tint = els.tint.value; render(); });
    els.textColor.addEventListener('input', () => { state.textColor = els.textColor.value; render(); });
    els.noise.addEventListener('change', () => { state.noise = els.noise.checked; Sound.play('click'); render(); });

    document.querySelectorAll('.recipe-chip[data-recipe]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.recipe-chip[data-recipe]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        Object.assign(state, RECIPES[btn.dataset.recipe]);
        syncInputs();
        render();
        Sound.play('click');
      });
    });

    document.querySelectorAll('.scene-btn[data-scene]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.scene = btn.dataset.scene;
        Sound.play('click');
        render();
      });
    });

    document.getElementById('btn-center-card').addEventListener('click', () => {
      state.offsetX = 0;
      state.offsetY = 0;
      Sound.play('click');
      render();
      showToast('Glass card re-centered');
    });

    document.querySelectorAll('.code-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        state.codeFormat = tab.dataset.format;
        document.querySelectorAll('.code-tab').forEach((t) => {
          t.classList.toggle('active', t === tab);
          t.setAttribute('aria-selected', String(t === tab));
        });
        Sound.play('click');
        render();
      });
    });

    document.getElementById('btn-copy-code').addEventListener('click', () => {
      navigator.clipboard?.writeText(els.codeOutput.textContent).then(() => {
        Sound.play('save');
        showToast('Copied generated snippet');
      }).catch(() => showToast('Copy unavailable'));
    });

    document.getElementById('btn-demo').addEventListener('click', () => {
      Object.assign(state, RECIPES['aqua-prism'], { offsetX: 0, offsetY: 0 });
      syncInputs();
      render();
      Sound.play('save');
      showToast('Loaded Aqua Prism showcase recipe');
    });

    document.getElementById('btn-save-preset').addEventListener('click', () => {
      const idx = state.customRecipes.length + 1;
      state.customRecipes.unshift({
        name: `Custom #${idx}`,
        data: {
          blur: state.blur,
          saturate: state.saturate,
          opacity: state.opacity,
          radius: state.radius,
          specular: state.specular,
          angle: state.angle,
          shadow: state.shadow,
          tint: state.tint,
          textColor: state.textColor,
          noise: state.noise,
          scene: state.scene
        }
      });
      if (state.customRecipes.length > 6) state.customRecipes.pop();
      renderSavedRecipes();
      saveWorkspace();
      Sound.play('save');
      showToast(`Saved Custom #${idx} recipe`);
    });

    els.btnToggleTable.addEventListener('click', () => {
      state.tableView = !state.tableView;
      els.btnToggleTable.setAttribute('aria-pressed', String(state.tableView));
      els.chartWrap.hidden = state.tableView;
      els.chartTable.hidden = !state.tableView;
      Sound.play('click');
    });

    document.getElementById('btn-export-csv').addEventListener('click', () => {
      const rows = [
        ['Property', 'Value'],
        ['BackdropBlur', `${state.blur}px`],
        ['Saturation', `${state.saturate}%`],
        ['TintColor', state.tint],
        ['TintOpacity', state.opacity.toFixed(2)],
        ['BorderRadius', `${state.radius}px`],
        ['SpecularRim', state.specular.toFixed(2)],
        ['LightAngle', `${state.angle}deg`],
        ['ShadowSpread', `${state.shadow}px`],
        ['SurfaceGrain', String(state.noise)],
        ['Scene', state.scene]
      ];
      const csv = '\uFEFF' + rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\r\n');
      downloadFile('liquid-glass-spec.csv', csv, 'text/csv;charset=utf-8;');
      Sound.play('save');
      showToast('Exported optical spec CSV');
    });

    document.getElementById('btn-export-json').addEventListener('click', () => {
      downloadFile('liquid-glass-recipe.json', JSON.stringify({
        blur: state.blur,
        saturate: state.saturate,
        opacity: state.opacity,
        radius: state.radius,
        specular: state.specular,
        angle: state.angle,
        shadow: state.shadow,
        tint: state.tint,
        textColor: state.textColor,
        noise: state.noise,
        scene: state.scene
      }, null, 2), 'application/json');
      Sound.play('save');
      showToast('Exported recipe JSON');
    });

    const importInput = document.getElementById('import-json-input');
    document.getElementById('btn-import-json').addEventListener('click', () => importInput.click());
    importInput.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (typeof parsed.blur === 'number') {
            Object.assign(state, parsed);
            syncInputs();
            render();
            Sound.play('save');
            showToast('Imported recipe JSON');
          }
        } catch (_) {
          showToast('Invalid JSON recipe file');
        }
        importInput.value = '';
      };
      reader.readAsText(f);
    });

    document.getElementById('btn-print').addEventListener('click', () => { Sound.play('click'); window.print(); });
    document.getElementById('btn-sound').addEventListener('click', () => Sound.toggle());
    document.getElementById('btn-theme').addEventListener('click', () => {
      applyTheme(getEffectiveTheme() === 'dark' ? 'light' : 'dark');
      Sound.play('click');
    });

    document.getElementById('btn-toggle-inspector').addEventListener('click', (e) => {
      const body = document.getElementById('inspector-body');
      const open = body.hidden;
      body.hidden = !open;
      e.currentTarget.setAttribute('aria-expanded', String(open));
    });

    document.getElementById('btn-reset').addEventListener('click', () => { els.confirmModal.hidden = false; });
    document.getElementById('confirm-cancel').addEventListener('click', () => { els.confirmModal.hidden = true; });
    document.getElementById('confirm-ok').addEventListener('click', () => {
      els.confirmModal.hidden = true;
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      Object.assign(state, RECIPES['apple-liquid'], { offsetX: 0, offsetY: 0, customRecipes: [] });
      syncInputs();
      renderSavedRecipes();
      render();
      Sound.play('click');
      showToast('Studio reset to Liquid Frost');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') els.confirmModal.hidden = true;
    });
  }

  function init() {
    let savedTheme = null;
    try { savedTheme = localStorage.getItem(THEME_KEY); } catch (_) {}
    applyTheme(savedTheme === 'dark' || savedTheme === 'light' ? savedTheme : null);
    Sound.init();
    loadWorkspace();
    syncInputs();
    renderSavedRecipes();
    initDraggable();
    bindEvents();
    render();
    refreshIcons();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
