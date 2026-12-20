/* ==========================================================================
   NutriThali Pro — Interactive Logic (Plate Visualizer, All 5 Meals,
   Food Library, Gym Timer, BMI/Target Lab, Heatmap, Real-Time Excel & Sync)
   ========================================================================== */

(() => {
  const { WEEK_TITLES, MEAL_SLOTS, BASE_WEEK_PLANS, FOOD_LIBRARY, MEAL_SWAPS, WORKOUT_PLAN, HABIT_LABELS } = window.NUTRI_DATA;
  const STORAGE_KEY = 'nutrithali_pro_v2_state';

  let state = loadState();
  let currentDay = state.currentDay || 1;
  let plateScope = 'all';         // all | breakfast | lunch | snack | pre | dinner
  let selectedMacro = 'protein';  // protein | carbs | fibre
  let swapTargetSlot = null;

  // Gym Timer state
  let timerSeconds = 60;
  let timerInterval = null;
  let timerRunning = false;

  // ==================== STATE INIT & PERSISTENCE ====================
  function getPlanForDay(dayNum) {
    const week = dayNum <= 28 ? Math.ceil(dayNum / 7) : 4;
    const idx = (dayNum - 1) % 7;
    return { week, plan: BASE_WEEK_PLANS[week][idx] };
  }

  function buildDefaultState() {
    const days = {};
    for (let d = 1; d <= 30; d++) {
      const { week, plan } = getPlanForDay(d);
      const meals = {};
      MEAL_SLOTS.forEach(s => {
        meals[s.key] = { ...plan[s.key], scale: 1, done: false, fasted: false };
      });
      days[d] = {
        day: d,
        week,
        weight: d === 1 ? 120 : '',
        meals,
        customFoods: [], // { id, slot, name, kcal, pro, carb, fib, cat }
        water: 0,
        steps: 4000,
        gymDone: false,
        checkedExercises: [],
        habits: [false, false, false, false, false, false],
        notes: ''
      };
    }
    return {
      currentDay: 1,
      eatingMode: 'full', // full (Breakfast–Dinner) | if168 (16:8 IF)
      theme: 'dark',
      targets: { kcal: 2000, pro: 120, carb: 210, fib: 38, water: 3.0, steps: 7000 },
      profile: { startWeight: 120, goalWeight: 80, heightCm: 165, age: 27 },
      webhookUrl: '',
      autoSync: false,
      days
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildDefaultState();
      const parsed = JSON.parse(raw);
      if (!parsed.days || !parsed.days[1] || !parsed.days[1].meals.breakfast) return buildDefaultState();
      if (!parsed.targets) parsed.targets = { kcal: 2000, pro: 120, carb: 210, fib: 38, water: 3.0, steps: 7000 };
      if (!parsed.profile) parsed.profile = { startWeight: 120, goalWeight: 80, heightCm: 165, age: 27 };
      return parsed;
    } catch (e) {
      return buildDefaultState();
    }
  }

  function saveState(triggerCloud = true) {
    state.currentDay = currentDay;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    const pill = document.getElementById('syncStatus');
    if (pill) {
      pill.innerHTML = `<span class="sync-dot"></span> Saved • ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
    }
    if (triggerCloud && state.autoSync && state.webhookUrl) {
      pushDayToWebhook(currentDay, true);
    }
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._tm);
    t._tm = setTimeout(() => t.classList.remove('show'), 2300);
  }

  // ==================== CONFETTI CELEBRATION ====================
  function fireConfetti() {
    const canvas = document.getElementById('confettiCanvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const colors = ['#f5b942', '#38bdf8', '#22c55e', '#f43f5e', '#a78bfa'];
    const particles = Array.from({ length: 75 }, () => ({
      x: Math.random() * canvas.width,
      y: -15 - Math.random() * 100,
      vx: (Math.random() - 0.5) * 6,
      vy: 3 + Math.random() * 4.5,
      size: 6 + Math.random() * 5,
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 12,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    let frames = 0;
    function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vrot; p.vy += 0.08;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot * Math.PI / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });
      if (++frames < 95) requestAnimationFrame(step);
      else ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    step();
  }

  // ==================== MACRO CALCULATIONS ====================
  function getMealScaled(m) {
    if (m.fasted) return { kcal: 0, pro: 0, carb: 0, fib: 0 };
    const s = Number(m.scale) || 1;
    return {
      kcal: Math.round((Number(m.kcal) || 0) * s),
      pro: Math.round((Number(m.pro) || 0) * s * 10) / 10,
      carb: Math.round((Number(m.carb) || 0) * s * 10) / 10,
      fib: Math.round((Number(m.fib) || 0) * s * 10) / 10
    };
  }

  function getDayTotals(dayNum, scope = 'all', eatenOnly = false) {
    const d = state.days[dayNum];
    const slots = scope === 'all' ? MEAL_SLOTS.map(s => s.key) : [scope];
    let kcal = 0, pro = 0, carb = 0, fib = 0;
    const items = [];

    slots.forEach(slotKey => {
      const m = d.meals[slotKey];
      if (!m) return;
      if (eatenOnly && !m.done) return;
      const sc = getMealScaled(m);
      kcal += sc.kcal;
      pro += sc.pro;
      carb += sc.carb;
      fib += sc.fib;
      if (!m.fasted) {
        items.push({
          slot: slotKey,
          name: m.name + (m.scale !== 1 ? ` (${m.scale}x)` : ''),
          kcal: sc.kcal, pro: sc.pro, carb: sc.carb, fib: sc.fib,
          isBase: true, done: m.done
        });
      }
    });

    d.customFoods.forEach(cf => {
      if (scope === 'all' || cf.slot === scope) {
        kcal += Number(cf.kcal) || 0;
        pro += Number(cf.pro) || 0;
        carb += Number(cf.carb) || 0;
        fib += Number(cf.fib) || 0;
        items.push({ ...cf, isBase: false });
      }
    });

    return {
      kcal: Math.round(kcal),
      pro: Math.round(pro * 10) / 10,
      carb: Math.round(carb * 10) / 10,
      fib: Math.round(fib * 10) / 10,
      items
    };
  }

  // ==================== INTERACTIVE SVG DIET PLATE ====================
  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = (angleDeg - 90) * Math.PI / 180.0;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function describeSlice(cx, cy, rInner, rOuter, startAngle, endAngle) {
    const clampedEnd = Math.min(endAngle, startAngle + 359.5);
    const startOuter = polarToCartesian(cx, cy, rOuter, clampedEnd);
    const endOuter = polarToCartesian(cx, cy, rOuter, startAngle);
    const startInner = polarToCartesian(cx, cy, rInner, clampedEnd);
    const endInner = polarToCartesian(cx, cy, rInner, startAngle);
    const largeArc = clampedEnd - startAngle <= 180 ? '0' : '1';
    return [
      'M', startOuter.x, startOuter.y,
      'A', rOuter, rOuter, 0, largeArc, 0, endOuter.x, endOuter.y,
      'L', endInner.x, endInner.y,
      'A', rInner, rInner, 0, largeArc, 1, startInner.x, startInner.y,
      'Z'
    ].join(' ');
  }

  function renderPlate() {
    const mode = document.getElementById('plateViewMode').value;
    const eatenOnly = document.getElementById('eatenOnlyToggle').checked;
    const showIdeal = document.getElementById('idealGuideToggle').checked;
    const totals = getDayTotals(currentDay, plateScope, eatenOnly);

    const hasFood = (totals.pro + totals.carb + totals.fib) > 0;
    // Thali volume weights: 1g fibre represents ~4.2x veggie/salad plate area
    const wPro = hasFood ? (mode === 'volume' ? Math.max(totals.pro * 1.45, 0.5) : Math.max(totals.pro, 0.5)) : 35;
    const wCarb = hasFood ? (mode === 'volume' ? Math.max(totals.carb * 0.88, 0.5) : Math.max(totals.carb, 0.5)) : 35;
    const wFib = hasFood ? (mode === 'volume' ? Math.max(totals.fib * 4.2, 0.5) : Math.max(totals.fib, 0.5)) : 30;
    const totalW = wPro + wCarb + wFib;

    const pPro = hasFood ? Math.round((wPro / totalW) * 100) : 0;
    const pCarb = hasFood ? Math.round((wCarb / totalW) * 100) : 0;
    const pFib = hasFood ? Math.max(0, 100 - pPro - pCarb) : 0;

    const slices = [
      { key: 'protein', label: 'PROTEIN', g: totals.pro,  pct: pPro,  weight: wPro,  fill: 'url(#gradPro)' },
      { key: 'carbs',   label: 'CARBS',   g: totals.carb, pct: pCarb, weight: wCarb, fill: 'url(#gradCarb)' },
      { key: 'fibre',   label: 'FIBRE',   g: totals.fib,  pct: pFib,  weight: wFib,  fill: 'url(#gradFib)' }
    ];

    const slicesG = document.getElementById('plateSlicesGroup');
    const dividersG = document.getElementById('plateDividersGroup');
    const labelsG = document.getElementById('plateLabelsGroup');
    const idealG = document.getElementById('plateIdealGroup');
    slicesG.innerHTML = '';
    dividersG.innerHTML = '';
    labelsG.innerHTML = '';
    idealG.innerHTML = '';

    const cx = 220, cy = 220;
    let angle = 0;

    slices.forEach(s => {
      const sweep = (s.weight / totalW) * 360;
      const endAngle = angle + sweep;
      const pathD = describeSlice(cx, cy, 66, 184, angle, endAngle);

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', pathD);
      path.setAttribute('fill', s.fill);
      path.setAttribute('opacity', hasFood ? '0.94' : '0.28');
      path.setAttribute('stroke', '#090c12');
      path.setAttribute('stroke-width', '4.5');
      path.setAttribute('class', 'plate-slice' + (selectedMacro === s.key ? ' selected' : ''));
      path.addEventListener('click', () => selectMacroSection(s.key));
      slicesG.appendChild(path);

      // Metallic Thali ridge divider
      const p1 = polarToCartesian(cx, cy, 65, angle);
      const p2 = polarToCartesian(cx, cy, 188, angle);
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', p1.x); line.setAttribute('y1', p1.y);
      line.setAttribute('x2', p2.x); line.setAttribute('y2', p2.y);
      line.setAttribute('stroke', 'rgba(255,255,255,0.48)');
      line.setAttribute('stroke-width', '2.2');
      dividersG.appendChild(line);

      if (sweep > 24) {
        const mid = angle + sweep / 2;
        const pos = polarToCartesian(cx, cy, 128, mid);
        const textColor = hasFood ? '#061019' : '#cbd5e1';

        const t1 = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t1.setAttribute('x', pos.x); t1.setAttribute('y', pos.y - 11);
        t1.setAttribute('text-anchor', 'middle');
        t1.setAttribute('fill', textColor);
        t1.setAttribute('font-size', '11.5');
        t1.setAttribute('font-weight', '900');
        t1.style.pointerEvents = 'none';
        t1.textContent = s.label;

        const t2 = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t2.setAttribute('x', pos.x); t2.setAttribute('y', pos.y + 8);
        t2.setAttribute('text-anchor', 'middle');
        t2.setAttribute('fill', textColor);
        t2.setAttribute('font-size', '16.5');
        t2.setAttribute('font-weight', '900');
        t2.style.pointerEvents = 'none';
        t2.textContent = s.g + 'g';

        const t3 = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t3.setAttribute('x', pos.x); t3.setAttribute('y', pos.y + 24);
        t3.setAttribute('text-anchor', 'middle');
        t3.setAttribute('fill', hasFood ? 'rgba(6,16,25,0.82)' : '#94a3b8');
        t3.setAttribute('font-size', '11');
        t3.setAttribute('font-weight', '800');
        t3.style.pointerEvents = 'none';
        t3.textContent = hasFood ? `${s.pct}% plate` : 'Empty';

        labelsG.appendChild(t1);
        labelsG.appendChild(t2);
        labelsG.appendChild(t3);
      }
      angle = endAngle;
    });

    // Optional Ideal 35/35/30 dashed reference markers on the outer rim
    if (showIdeal) {
      [0, 126, 252].forEach(deg => {
        const pA = polarToCartesian(cx, cy, 174, deg);
        const pB = polarToCartesian(cx, cy, 198, deg);
        const tick = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        tick.setAttribute('x1', pA.x); tick.setAttribute('y1', pA.y);
        tick.setAttribute('x2', pB.x); tick.setAttribute('y2', pB.y);
        tick.setAttribute('stroke', '#f5b942');
        tick.setAttribute('stroke-width', '3');
        tick.setAttribute('stroke-dasharray', '4,2');
        idealG.appendChild(tick);
      });
    }

    const scopeNames = { all: 'FULL DAY', breakfast: 'BREAKFAST', lunch: 'LUNCH', snack: 'SNACKS', pre: 'PRE-GYM', dinner: 'DINNER' };
    document.getElementById('centerScopeLabel').textContent = scopeNames[plateScope];
    document.getElementById('centerKcal').textContent = totals.kcal;

    const diff = Math.abs(pPro - 35) + Math.abs(pCarb - 35) + Math.abs(pFib - 30);
    const score = hasFood ? Math.max(40, Math.min(100, Math.round(100 - diff * 0.85))) : 0;
    document.getElementById('centerScore').textContent = hasFood ? `Balance ${score}%` : 'Tap meal ✓';

    document.getElementById('legProG').textContent = totals.pro + 'g';
    document.getElementById('legProPct').textContent = pPro + '% of plate';
    document.getElementById('legCarbG').textContent = totals.carb + 'g';
    document.getElementById('legCarbPct').textContent = pCarb + '% of plate';
    document.getElementById('legFibG').textContent = totals.fib + 'g';
    document.getElementById('legFibPct').textContent = pFib + '% of plate';

    ['protein', 'carbs', 'fibre'].forEach(k => {
      document.getElementById('chip-' + k).className = 'macro-chip' + (selectedMacro === k ? ' active-' + k : '');
    });

    renderPlateInspector(totals);
  }

  function renderPlateInspector(totals) {
    const meta = {
      protein: { title: 'Protein Compartment (Muscle & Satiety)', color: 'var(--protein)', badgeClass: 'b-pro', target: `Target: ${state.targets.pro}g/day (~35% plate)` },
      carbs:   { title: 'Complex Carbs Compartment (Energy & Gym Fuel)', color: 'var(--carbs)', badgeClass: 'b-carb', target: `Target: ${state.targets.carb}g/day (~35% plate)` },
      fibre:   { title: 'Fibre & Veggies Compartment (Gut & Fat Loss)', color: 'var(--fibre)', badgeClass: 'b-fib', target: `Target: ${state.targets.fib}g/day (~30% plate)` }
    }[selectedMacro];

    const titleEl = document.getElementById('inspectorTitle');
    titleEl.textContent = meta.title;
    titleEl.style.color = meta.color;

    const advEl = document.getElementById('inspectorAdvice');
    advEl.className = 'badge ' + meta.badgeClass;
    advEl.textContent = meta.target;

    const tagsEl = document.getElementById('inspectorFoodTags');
    tagsEl.innerHTML = '';
    const macroKey = { protein: 'pro', carbs: 'carb', fibre: 'fib' }[selectedMacro];

    totals.items.forEach(item => {
      if (Number(item[macroKey]) > 0) {
        const span = document.createElement('span');
        span.className = 'food-tag';
        const slotTag = item.slot.toUpperCase();
        span.innerHTML = `<span><small style="color:var(--gold);font-weight:800;">[${slotTag}]</small> ${item.name} <strong style="color:${meta.color}">(${item[macroKey]}g)</strong></span>` +
          (!item.isBase ? `<button title="Remove" data-remove-cf="${item.id}">&times;</button>` : '');
        tagsEl.appendChild(span);
      }
    });

    if (!tagsEl.children.length) {
      tagsEl.innerHTML = '<span style="font-size:0.78rem;color:var(--muted);">No items in this compartment yet — tap a Quick-Add food below.</span>';
    }

    const quickEl = document.getElementById('inspectorQuickAdd');
    quickEl.innerHTML = '';
    const matching = FOOD_LIBRARY.filter(f => f.cat === selectedMacro).slice(0, 6);
    matching.forEach(f => {
      const btn = document.createElement('button');
      btn.className = 'quick-btn';
      btn.innerHTML = `<strong>+ ${f.name}</strong><small>${f.kcal} kcal • P:${f.pro}g C:${f.carb}g F:${f.fib}g</small>`;
      btn.addEventListener('click', () => quickAddFood(f, plateScope === 'all' ? 'snack' : plateScope));
      quickEl.appendChild(btn);
    });
  }

  function setPlateScope(scope, btn) {
    plateScope = scope;
    document.querySelectorAll('#plateMealPills .pill').forEach(p => p.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderPlate();
  }

  function selectMacroSection(section) {
    selectedMacro = section;
    renderPlate();
  }

  function quickAddFood(item, slot = 'snack') {
    state.days[currentDay].customFoods.push({
      id: 'cf_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      slot,
      name: item.name,
      kcal: item.kcal,
      pro: item.pro,
      carb: item.carb,
      fib: item.fib,
      cat: item.cat
    });
    saveState();
    renderAll();
    showToast(`Added ${item.name} to ${slot.toUpperCase()}!`);
  }

  function removeCustomFood(id) {
    state.days[currentDay].customFoods = state.days[currentDay].customFoods.filter(f => f.id !== id);
    saveState();
    renderAll();
    showToast('Removed food item from plate');
  }

  // ==================== KPI STRIP ====================
  function renderKPIs() {
    const t = getDayTotals(currentDay, 'all', false);
    const tg = state.targets;
    document.getElementById('kpiKcalTarget').textContent = `Target ${tg.kcal} kcal`;
    document.getElementById('kpiProTarget').textContent = `Target ${tg.pro} g`;
    document.getElementById('kpiCarbTarget').textContent = `Target ${tg.carb} g`;
    document.getElementById('kpiFibTarget').textContent = `Target ${tg.fib} g`;

    document.getElementById('kpiKcal').innerHTML = `${t.kcal} <small>kcal</small>`;
    document.getElementById('kpiProtein').innerHTML = `${t.pro} <small>g</small>`;
    document.getElementById('kpiCarbs').innerHTML = `${t.carb} <small>g</small>`;
    document.getElementById('kpiFibre').innerHTML = `${t.fib} <small>g</small>`;

    document.getElementById('barKcal').style.width = Math.min(100, (t.kcal / tg.kcal) * 100) + '%';
    document.getElementById('barProtein').style.width = Math.min(100, (t.pro / tg.pro) * 100) + '%';
    document.getElementById('barCarbs').style.width = Math.min(100, (t.carb / tg.carb) * 100) + '%';
    document.getElementById('barFibre').style.width = Math.min(100, (t.fib / tg.fib) * 100) + '%';
  }

  // ==================== TODAY'S 5 MEALS (BREAKFAST TO DINNER) ====================
  function renderTodayMeals() {
    const d = state.days[currentDay];
    const container = document.getElementById('todayMealsList');
    container.innerHTML = '';

    MEAL_SLOTS.forEach(slot => {
      const m = d.meals[slot.key];
      const sc = getMealScaled(m);
      const extras = d.customFoods.filter(f => f.slot === slot.key);
      const extraHtml = extras.length
        ? `<div style="font-size:0.73rem;color:var(--gold);margin-top:3px;">+ Extra added: ${extras.map(x => x.name).join(', ')}</div>`
        : '';

      const card = document.createElement('div');
      card.className = 'meal-card' + (m.done ? ' done' : '') + (m.fasted ? ' fasted' : '');
      card.innerHTML = `
        <div class="meal-head">
          <div class="meal-left">
            <input type="checkbox" class="check-box" ${m.done ? 'checked' : ''} data-meal-done="${slot.key}" />
            <div>
              <div class="meal-slot-label">
                <span>${slot.icon} ${slot.time} • ${slot.label}</span>
                ${slot.key === 'breakfast' ? `<button class="btn btn-xs" data-toggle-fast="breakfast">${m.fasted ? '🍽 Eat Breakfast' : '⏱ Fast (16:8)'}</button>` : ''}
              </div>
              <div class="meal-name">${m.fasted ? 'Fasting Window (Water / Black Coffee / Green Tea)' : m.name}</div>
              ${extraHtml}
            </div>
          </div>
          <div class="meal-actions">
            <button class="btn btn-xs" data-swap-slot="${slot.key}">⇄ Swap</button>
            <button class="btn btn-xs btn-primary" data-focus-plate="${slot.key}">🍽 Plate</button>
          </div>
        </div>
        <div class="macro-mini">
          <div class="macro-badges">
            <span class="badge b-kcal">${sc.kcal} kcal</span>
            <span class="badge b-pro">P: ${sc.pro}g</span>
            <span class="badge b-carb">C: ${sc.carb}g</span>
            <span class="badge b-fib">Fibre: ${sc.fib}g</span>
          </div>
          ${!m.fasted ? `
            <div class="scale-pills" title="Adjust portion size">
              ${[0.5, 1, 1.5, 2].map(v => `<button class="scale-btn ${m.scale === v ? 'active' : ''}" data-scale-slot="${slot.key}" data-scale-val="${v}">${v}x</button>`).join('')}
            </div>` : ''}
        </div>
      `;
      container.appendChild(card);
    });
  }

  // ==================== MEAL SWAP MODAL ====================
  function openSwapModal(slotKey) {
    swapTargetSlot = slotKey;
    const slotObj = MEAL_SLOTS.find(s => s.key === slotKey);
    document.getElementById('swapModalTitle').textContent = `${slotObj.icon} Swap ${slotObj.label} (${slotObj.time})`;
    const list = document.getElementById('swapModalList');
    list.innerHTML = '';

    (MEAL_SWAPS[slotKey] || []).forEach(opt => {
      const div = document.createElement('div');
      div.className = 'swap-option';
      div.innerHTML = `
        <div>
          <strong style="font-size:0.86rem;">${opt.name}</strong>
          <div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap;">
            <span class="badge b-kcal">${opt.kcal} kcal</span>
            <span class="badge b-pro">P: ${opt.pro}g</span>
            <span class="badge b-carb">C: ${opt.carb}g</span>
            <span class="badge b-fib">F: ${opt.fib}g</span>
          </div>
        </div>
        <button class="btn btn-sm btn-primary">Use</button>
      `;
      div.addEventListener('click', () => {
        const cur = state.days[currentDay].meals[slotKey];
        state.days[currentDay].meals[slotKey] = {
          ...opt,
          scale: 1,
          done: cur.done,
          fasted: opt.kcal === 0
        };
        closeSwapModal();
        saveState();
        renderAll();
        showToast(`Swapped ${slotObj.label} for Day ${currentDay}!`);
      });
      list.appendChild(div);
    });

    document.getElementById('swapModal').classList.add('open');
  }

  function closeSwapModal() {
    document.getElementById('swapModal').classList.remove('open');
    swapTargetSlot = null;
  }

  // ==================== HYDRATION, STEPS & HABITS ====================
  function renderWaterAndHabits() {
    const d = state.days[currentDay];
    const targetW = state.targets.water || 3.0;
    const wVal = Number(d.water) || 0;
    const pct = Math.min(100, Math.round((wVal / targetW) * 100));

    document.getElementById('waterVal').textContent = `${wVal.toFixed(2)} / ${targetW.toFixed(1)} L`;
    document.getElementById('waterFillBar').style.height = pct + '%';
    document.getElementById('waterPctText').textContent = pct + '%';

    document.getElementById('stepsInput').value = d.steps || 0;
    const stepTarget = state.targets.steps || 7000;
    document.getElementById('stepsHint').textContent = d.steps >= stepTarget
      ? `🎉 Goal hit! (${d.steps.toLocaleString()} / ${stepTarget.toLocaleString()})`
      : `${Math.max(0, stepTarget - (d.steps || 0)).toLocaleString()} steps left for daily goal`;

    const list = document.getElementById('habitsList');
    list.innerHTML = '';
    let count = 0;
    HABIT_LABELS.forEach((label, idx) => {
      const checked = !!d.habits[idx];
      if (checked) count++;
      const row = document.createElement('div');
      row.className = 'habit-item';
      row.innerHTML = `<label><input type="checkbox" class="check-box" ${checked ? 'checked' : ''} data-habit-idx="${idx}" /><span>${label}</span></label>`;
      list.appendChild(row);
    });
    document.getElementById('habitsCountText').textContent = `${count}/6 habits completed today`;
  }

  // ==================== LIVE CLOCK & EATING MODE ====================
  function updateLiveClock() {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const secs = now.getSeconds();
    const mode = state.eatingMode || 'full';

    const phaseEl = document.getElementById('fastPhaseLabel');
    const cdEl = document.getElementById('fastCountdown');
    const nextEl = document.getElementById('nextEventBadge');

    if (mode === 'if168') {
      const eatStart = 15 * 60;
      const eatEnd = 23 * 60;
      const isEating = mins >= eatStart && mins < eatEnd;
      const targetMins = isEating ? eatEnd : (mins < eatStart ? eatStart : 24 * 60 + eatStart);
      const diff = Math.max(0, (targetMins - mins) * 60 - secs);
      cdEl.textContent = formatHMS(diff);
      if (isEating) {
        phaseEl.textContent = '16:8 EATING WINDOW OPEN • CLOSES AT 11:00 PM';
        phaseEl.style.color = 'var(--fibre)';
      } else {
        phaseEl.textContent = '16:8 FASTING WINDOW • WATER / BLACK COFFEE ONLY';
        phaseEl.style.color = 'var(--gold)';
      }
    } else {
      const schedule = [
        { m: 9 * 60,      name: '9:00 AM Breakfast' },
        { m: 15 * 60,     name: '3:00 PM Lunch' },
        { m: 18 * 60,     name: '6:00 PM Snacks' },
        { m: 20 * 60 + 30,name: '8:30 PM Pre-Workout' },
        { m: 21 * 60,     name: '9:00 PM Night Gym' },
        { m: 22 * 60,     name: '10:00 PM Post-Gym Dinner' }
      ];
      let nextItem = schedule.find(s => s.m > mins);
      let diff;
      if (nextItem) {
        diff = (nextItem.m - mins) * 60 - secs;
      } else {
        nextItem = schedule[0];
        diff = ((24 * 60 - mins) + nextItem.m) * 60 - secs;
      }
      phaseEl.textContent = `FULL MEAL MODE (ALL 5 MEALS) • COUNTDOWN TO NEXT`;
      phaseEl.style.color = 'var(--protein)';
      cdEl.textContent = formatHMS(Math.max(0, diff));
      nextEl.textContent = 'Next: ' + nextItem.name;
      return;
    }

    if (mins < 15 * 60) nextEl.textContent = 'Next: 3:00 PM Lunch';
    else if (mins < 18 * 60) nextEl.textContent = 'Next: 6:00 PM Snacks';
    else if (mins < 20 * 60 + 30) nextEl.textContent = 'Next: 8:30 PM Pre-Gym';
    else if (mins < 22 * 60) nextEl.textContent = '🏋️ Night Gym: 9–10 PM';
    else nextEl.textContent = 'Next: 10 PM Dinner (Finish by 11 PM)';
  }

  function formatHMS(totalSec) {
    const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  // ==================== 30-DAY MENU & FOOD LIBRARY ====================
  function renderMealPlanTable(weekNum, btn) {
    if (btn) {
      document.querySelectorAll('#weekFilterPills .pill').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
    }
    document.getElementById('weekPlanSubtitle').textContent = WEEK_TITLES[weekNum] + ' — Includes Breakfast, Lunch, Snacks, Pre-Workout & Dinner.';
    const tbody = document.getElementById('mealPlanTableBody');
    tbody.innerHTML = '';

    BASE_WEEK_PLANS[weekNum].forEach((row, idx) => {
      const dayNumber = (weekNum - 1) * 7 + idx + 1;
      const pSum = row.breakfast.pro + row.lunch.pro + row.snack.pro + row.pre.pro + row.dinner.pro;
      const cSum = row.breakfast.carb + row.lunch.carb + row.snack.carb + row.pre.carb + row.dinner.carb;
      const fSum = row.breakfast.fib + row.lunch.fib + row.snack.fib + row.pre.fib + row.dinner.fib;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>Day ${dayNumber}</strong><br/><small style="color:var(--muted)">${row.dayName}</small></td>
        <td>${row.breakfast.name}</td>
        <td>${row.lunch.name}</td>
        <td>${row.snack.name}</td>
        <td>${row.pre.name}</td>
        <td>${row.dinner.name}</td>
        <td><span class="badge b-pro">P:${pSum}g</span> <span class="badge b-carb">C:${cSum}g</span> <span class="badge b-fib">F:${fSum}g</span></td>
        <td><button class="btn btn-xs btn-primary" data-jump-day="${dayNumber}">Load Plate</button></td>
      `;
      tbody.appendChild(tr);
    });
  }

  function renderFoodLibrary() {
    const query = (document.getElementById('foodSearchInput').value || '').toLowerCase().trim();
    const catFilter = document.getElementById('foodCatFilter').value;
    const targetSlot = document.getElementById('libraryTargetSlot').value;
    const tbody = document.getElementById('foodLibraryBody');
    tbody.innerHTML = '';

    const badgeMap = { protein: 'b-pro', carbs: 'b-carb', fibre: 'b-fib' };
    const filtered = FOOD_LIBRARY.filter(f => {
      const matchQ = !query || f.name.toLowerCase().includes(query) || f.cat.includes(query);
      const matchC = catFilter === 'all' || f.cat === catFilter;
      return matchQ && matchC;
    });

    filtered.forEach(f => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${f.name}</strong></td>
        <td>${f.portion}</td>
        <td>${f.kcal} kcal</td>
        <td style="color:var(--protein);font-weight:700;">${f.pro}g</td>
        <td style="color:var(--carbs);font-weight:700;">${f.carb}g</td>
        <td style="color:var(--fibre);font-weight:700;">${f.fib}g</td>
        <td><span class="badge ${badgeMap[f.cat]}">${f.cat.toUpperCase()}</span></td>
        <td><button class="btn btn-xs btn-green">+ Add to ${targetSlot.toUpperCase()}</button></td>
      `;
      tr.querySelector('button').addEventListener('click', () => quickAddFood(f, targetSlot));
      tbody.appendChild(tr);
    });
  }

  // ==================== NIGHT GYM & INTERACTIVE TIMER ====================
  function renderWorkoutSection() {
    const tbody = document.getElementById('workoutPlanBody');
    tbody.innerHTML = '';
    const todayIdx = (currentDay - 1) % 7;

    WORKOUT_PLAN.forEach((w, i) => {
      const tr = document.createElement('tr');
      if (i === todayIdx) tr.style.background = 'rgba(245,185,66,0.1)';
      tr.innerHTML = `
        <td><strong>${w.day}</strong> ${i === todayIdx ? '<span class="badge b-kcal">TODAY</span>' : ''}</td>
        <td>${w.routine}</td>
        <td style="color:var(--muted)">${w.focus}</td>
      `;
      tbody.appendChild(tr);
    });

    // Today's interactive exercise checklist
    const todayPlan = WORKOUT_PLAN[todayIdx];
    document.getElementById('todayWorkoutHeading').textContent = `🏋️ Day ${currentDay} (${todayPlan.day}): ${todayPlan.routine}`;
    const exList = document.getElementById('todayExercisesList');
    exList.innerHTML = '';
    const checkedArr = state.days[currentDay].checkedExercises || [];

    todayPlan.exercises.forEach((ex, idx) => {
      const isDone = checkedArr.includes(idx);
      const row = document.createElement('div');
      row.className = 'habit-item';
      row.innerHTML = `<label><input type="checkbox" class="check-box" ${isDone ? 'checked' : ''} data-ex-idx="${idx}" /><span>${ex}</span></label>`;
      exList.appendChild(row);
    });
  }

  function playBeep() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {}
  }

  function updateTimerDisplay() {
    const m = String(Math.floor(timerSeconds / 60)).padStart(2, '0');
    const s = String(timerSeconds % 60).padStart(2, '0');
    document.getElementById('gymTimerDisplay').textContent = `${m}:${s}`;
  }

  function setGymTimer(sec) {
    clearInterval(timerInterval);
    timerRunning = false;
    timerSeconds = sec;
    document.getElementById('timerToggleBtn').textContent = '▶ Start';
    updateTimerDisplay();
  }

  function toggleGymTimer() {
    if (timerRunning) {
      clearInterval(timerInterval);
      timerRunning = false;
      document.getElementById('timerToggleBtn').textContent = '▶ Resume';
    } else {
      timerRunning = true;
      document.getElementById('timerToggleBtn').textContent = '⏸ Pause';
      timerInterval = setInterval(() => {
        if (timerSeconds > 0) {
          timerSeconds--;
          updateTimerDisplay();
        } else {
          clearInterval(timerInterval);
          timerRunning = false;
          document.getElementById('timerToggleBtn').textContent = '▶ Start';
          playBeep();
          showToast('⏱ Gym Timer Complete!');
        }
      }, 1000);
    }
  }

  // ==================== PROGRESS HEATMAP, WEIGHT CHART & BMI LAB ====================
  function renderHeatmapAndStreak() {
    const grid = document.getElementById('heatmapGrid');
    grid.innerHTML = '';
    let streak = 0;
    let totalHabits = 0;
    let gymDays = 0;

    for (let d = 1; d <= 30; d++) {
      const dayObj = state.days[d];
      const hCount = dayObj.habits.filter(Boolean).length;
      const mDone = MEAL_SLOTS.filter(s => dayObj.meals[s.key].done).length;
      totalHabits += hCount;
      if (dayObj.gymDone) gymDays++;
      if (hCount >= 4 || mDone >= 3) streak++;

      const score = hCount + mDone;
      const lvl = score >= 8 ? 'lvl-3' : (score >= 4 ? 'lvl-2' : (score >= 1 ? 'lvl-1' : ''));

      const cell = document.createElement('div');
      cell.className = `heat-cell ${lvl}` + (d === currentDay ? ' current' : '');
      cell.innerHTML = `<strong>D${d}</strong><small>${hCount}/6 • ${mDone}/5</small>`;
      cell.title = `Day ${d}: ${hCount}/6 habits, ${mDone}/5 meals logged`;
      cell.addEventListener('click', () => {
        selectDay(d);
        switchTab('dashboard', document.querySelector('.nav-tab'));
      });
      grid.appendChild(cell);
    }

    document.getElementById('statActiveDays').textContent = `${streak} / 30`;
    document.getElementById('statGymDays').textContent = `${gymDays} sessions`;
    document.getElementById('statTotalHabits').textContent = `${totalHabits} / 180`;
  }

  function renderWeightMilestones() {
    [1, 7, 14, 21, 30].forEach(d => {
      const el = document.getElementById('w-' + d);
      if (el) el.value = state.days[d].weight !== '' ? state.days[d].weight : '';
    });
    renderWeightSVG();
  }

  function renderWeightSVG() {
    const svg = document.getElementById('weightChartSvg');
    const milestones = [1, 7, 14, 21, 30];
    const startW = Number(state.days[1].weight) || state.profile.startWeight || 120;
    const targetPts = milestones.map(d => ({ day: d, w: +(startW - ((d - 1) / 7) * 0.75).toFixed(1) }));
    const loggedPts = [];
    for (let d = 1; d <= 30; d++) {
      if (state.days[d].weight !== '' && !isNaN(Number(state.days[d].weight))) {
        loggedPts.push({ day: d, w: Number(state.days[d].weight) });
      }
    }

    const allVals = [...targetPts.map(p => p.w), ...loggedPts.map(p => p.w)];
    const minW = Math.floor(Math.min(...allVals) - 1.5);
    const maxW = Math.ceil(Math.max(...allVals) + 1.5);
    const padL = 48, padR = 24, padT = 26, padB = 30, W = 540, H = 215;

    const xOf = d => padL + ((d - 1) / 29) * (W - padL - padR);
    const yOf = w => padT + ((maxW - w) / Math.max(1, maxW - minW)) * (H - padT - padB);

    let html = '';
    for (let i = 0; i <= 4; i++) {
      const wVal = maxW - ((maxW - minW) * i / 4);
      const y = yOf(wVal);
      html += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="rgba(255,255,255,0.08)" stroke-dasharray="3,3"/>`;
      html += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#94a3b8" font-size="10">${wVal.toFixed(1)}</text>`;
    }

    milestones.forEach(d => {
      html += `<text x="${xOf(d)}" y="${H - 8}" text-anchor="middle" fill="#94a3b8" font-size="10">Day ${d}</text>`;
    });

    const tPath = targetPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.day)} ${yOf(p.w)}`).join(' ');
    html += `<path d="${tPath}" fill="none" stroke="#22c55e" stroke-width="2.2" stroke-dasharray="5,4"/>`;

    if (loggedPts.length > 0) {
      const lPath = loggedPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.day)} ${yOf(p.w)}`).join(' ');
      html += `<path d="${lPath}" fill="none" stroke="#f5b942" stroke-width="3"/>`;
      loggedPts.forEach(p => {
        html += `<circle cx="${xOf(p.day)}" cy="${yOf(p.w)}" r="5" fill="#f5b942" stroke="#090c12" stroke-width="2"/>`;
        html += `<text x="${xOf(p.day)}" y="${yOf(p.w) - 9}" text-anchor="middle" fill="#f5b942" font-size="10" font-weight="700">${p.w} kg</text>`;
      });
    }

    html += `<circle cx="64" cy="13" r="4" fill="#f5b942"/><text x="73" y="16" fill="#cbd5e1" font-size="10">Logged Weight</text>`;
    html += `<line x1="172" y1="13" x2="194" y2="13" stroke="#22c55e" stroke-width="2" stroke-dasharray="4,3"/><text x="200" y="16" fill="#cbd5e1" font-size="10">Sustainable Target (0.75 kg/wk)</text>`;
    svg.innerHTML = html;
  }

  function renderBMILab() {
    const p = state.profile;
    const t = state.targets;
    document.getElementById('labWeight').value = p.startWeight;
    document.getElementById('labGoal').value = p.goalWeight;
    document.getElementById('labHeight').value = p.heightCm;
    document.getElementById('labKcal').value = t.kcal;
    document.getElementById('labPro').value = t.pro;
    document.getElementById('labCarb').value = t.carb;
    document.getElementById('labFib').value = t.fib;

    const hM = (Number(p.heightCm) || 165) / 100;
    const bmi = (Number(p.startWeight) || 120) / (hM * hM);
    const toLose = Math.max(0, (Number(p.startWeight) || 120) - (Number(p.goalWeight) || 80));
    const weeksEst = Math.round(toLose / 0.75);
    document.getElementById('bmiResultBox').innerHTML = `
      <strong>Current BMI:</strong> <span style="color:var(--gold);font-size:1.1rem;">${bmi.toFixed(1)}</span> &nbsp;|&nbsp;
      <strong>Goal Loss:</strong> ${toLose.toFixed(1)} kg &nbsp;|&nbsp;
      <strong>Sustainable Timeline (~0.75 kg/wk):</strong> ~${weeksEst} weeks (${(weeksEst / 4.3).toFixed(1)} months)
    `;
  }

  // ==================== REAL-TIME EXCEL SPREADSHEET ====================
  function renderExcelTable() {
    const tbody = document.getElementById('excelTableBody');
    tbody.innerHTML = '';

    for (let d = 1; d <= 30; d++) {
      const obj = state.days[d];
      const t = getDayTotals(d, 'all', false);
      const habCount = obj.habits.filter(Boolean).length;
      const mealsDone = MEAL_SLOTS.filter(s => obj.meals[s.key].done).length;

      const tr = document.createElement('tr');
      if (d === currentDay) tr.style.background = 'rgba(245,185,66,0.09)';
      tr.innerHTML = `
        <td><strong>Day ${d}</strong></td>
        <td>W${obj.week}</td>
        <td><input class="xl-input" type="number" step="0.1" value="${obj.weight}" placeholder="-" data-xl-day="${d}" data-xl-field="weight" /></td>
        <td><strong style="color:var(--gold)">${t.kcal}</strong></td>
        <td style="color:var(--protein);font-weight:700;">${t.pro}</td>
        <td style="color:var(--carbs);font-weight:700;">${t.carb}</td>
        <td style="color:var(--fibre);font-weight:700;">${t.fib}</td>
        <td><span class="badge b-pur">${mealsDone}/5</span></td>
        <td><input class="xl-input" type="number" step="0.25" value="${obj.water}" data-xl-day="${d}" data-xl-field="water" /></td>
        <td><input class="xl-input" type="number" step="250" value="${obj.steps}" data-xl-day="${d}" data-xl-field="steps" /></td>
        <td><input type="checkbox" class="check-box" ${obj.gymDone ? 'checked' : ''} data-xl-day="${d}" data-xl-field="gymDone" /></td>
        <td><span class="badge b-fib">${habCount}/6</span></td>
        <td><input class="xl-input xl-note" type="text" value="${(obj.notes || '').replace(/"/g, '&quot;')}" placeholder="Add note..." data-xl-day="${d}" data-xl-field="notes" /></td>
      `;
      tbody.appendChild(tr);
    }
  }

  function buildMasterRows() {
    const rows = [];
    for (let d = 1; d <= 30; d++) {
      const obj = state.days[d];
      const t = getDayTotals(d, 'all', false);
      rows.push({
        Day: d,
        Week: 'Week ' + obj.week,
        Weight_kg: obj.weight === '' ? '' : obj.weight,
        Calories_kcal: t.kcal,
        Protein_g: t.pro,
        Carbs_g: t.carb,
        Fibre_g: t.fib,
        Meals_Checked: MEAL_SLOTS.filter(s => obj.meals[s.key].done).length + '/5',
        Water_L: obj.water,
        Steps: obj.steps,
        Gym_Done: obj.gymDone ? 'Yes' : 'No',
        Habits_Completed: obj.habits.filter(Boolean).length + '/6',
        Breakfast_9AM: obj.meals.breakfast.fasted ? 'Fasting (16:8)' : obj.meals.breakfast.name,
        Lunch_3PM: obj.meals.lunch.name,
        Snacks_6PM: obj.meals.snack.name,
        PreWorkout_830PM: obj.meals.pre.name,
        Dinner_10PM: obj.meals.dinner.name,
        Notes: obj.notes || ''
      });
    }
    return rows;
  }

  function exportExcelFile() {
    const masterRows = buildMasterRows();
    const foodRows = FOOD_LIBRARY.map(f => ({
      Food: f.name, Portion: f.portion, Calories: f.kcal, Protein_g: f.pro, Carbs_g: f.carb, Fibre_g: f.fib, Plate_Section: f.cat.toUpperCase()
    }));
    const workoutRows = WORKOUT_PLAN.map(w => ({ Day: w.day, Workout: w.routine, Focus: w.focus, Exercises: w.exercises.join(' | ') }));
    const milestoneRows = [1, 7, 14, 21, 30].map(d => ({ Milestone: 'Day ' + d, Weight_kg: state.days[d].weight || '' }));

    if (typeof XLSX !== 'undefined') {
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(masterRows), '30Day_Master_Log');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(foodRows), 'Indian_Food_Library');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(workoutRows), 'Night_Gym_Plan');
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(milestoneRows), 'Weight_Milestones');
      XLSX.writeFile(wb, 'NutriThali_Pro_30Day_Tracker.xlsx');
      showToast('Downloaded NutriThali_Pro_30Day_Tracker.xlsx!');
    } else {
      let xml = '<?xml version="1.0"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="30Day_Master_Log"><Table>';
      const headers = Object.keys(masterRows[0]);
      xml += '<Row>' + headers.map(h => `<Cell><Data ss:Type="String">${h}</Data></Cell>`).join('') + '</Row>';
      masterRows.forEach(r => {
        xml += '<Row>' + headers.map(h => {
          const v = r[h];
          const type = typeof v === 'number' ? 'Number' : 'String';
          const esc = String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
          return `<Cell><Data ss:Type="${type}">${esc}</Data></Cell>`;
        }).join('') + '</Row>';
      });
      xml += '</Table></Worksheet></Workbook>';
      downloadBlob(xml, 'NutriThali_Pro_30Day_Tracker.xls', 'application/vnd.ms-excel');
      showToast('Downloaded offline Excel (.xls) workbook!');
    }
  }

  function exportCSV() {
    const rows = buildMasterRows();
    const headers = Object.keys(rows[0]);
    const lines = [headers.join(',')];
    rows.forEach(r => {
      lines.push(headers.map(h => '"' + String(r[h]).replace(/"/g, '""') + '"').join(','));
    });
    downloadBlob(lines.join('\n'), 'NutriThali_Pro_30Day_Tracker.csv', 'text/csv;charset=utf-8;');
    showToast('Downloaded CSV file!');
  }

  function exportJSONBackup() {
    downloadBlob(JSON.stringify(state, null, 2), 'NutriThali_Pro_Backup.json', 'application/json');
    showToast('Backup JSON downloaded!');
  }

  function importJSONBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const parsed = JSON.parse(e.target.result);
        if (!parsed.days || !parsed.days[1]) throw new Error('Invalid backup');
        state = parsed;
        currentDay = state.currentDay || 1;
        saveState(false);
        selectDay(currentDay);
        renderBMILab();
        renderWeightMilestones();
        showToast('Backup restored successfully!');
      } catch (err) {
        showToast('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
  }

  function downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // ==================== GOOGLE SHEETS WEBHOOK ====================
  function pushDayToWebhook(dayNum, silent = false) {
    if (!state.webhookUrl) { if (!silent) showToast('Paste a Google Apps Script URL first'); return; }
    const obj = state.days[dayNum];
    const t = getDayTotals(dayNum, 'all', false);
    const payload = {
      day: dayNum, week: obj.week, weight: obj.weight, kcal: t.kcal,
      protein: t.pro, carbs: t.carb, fibre: t.fib,
      breakfast: obj.meals.breakfast.fasted ? 'Fasting' : obj.meals.breakfast.name,
      lunch: obj.meals.lunch.name, snack: obj.meals.snack.name, dinner: obj.meals.dinner.name,
      water: obj.water, steps: obj.steps, gym: obj.gymDone,
      habits: obj.habits.filter(Boolean).length, notes: obj.notes
    };
    fetch(state.webhookUrl, { method: 'POST', mode: 'no-cors', body: JSON.stringify(payload) })
      .then(() => { if (!silent) showToast(`Synced Day ${dayNum} to Google Sheets!`); })
      .catch(() => { if (!silent) showToast('Sync failed — verify webhook URL'); });
  }

  function pushAllToWebhook() {
    if (!state.webhookUrl) { showToast('Paste your Google Apps Script URL first'); return; }
    const rows = [];
    for (let d = 1; d <= 30; d++) {
      const obj = state.days[d];
      const t = getDayTotals(d, 'all', false);
      rows.push({
        day: d, week: obj.week, weight: obj.weight, kcal: t.kcal,
        protein: t.pro, carbs: t.carb, fibre: t.fib,
        breakfast: obj.meals.breakfast.fasted ? 'Fasting' : obj.meals.breakfast.name,
        lunch: obj.meals.lunch.name, snack: obj.meals.snack.name, dinner: obj.meals.dinner.name,
        water: obj.water, steps: obj.steps, gym: obj.gymDone,
        habits: obj.habits.filter(Boolean).length, notes: obj.notes
      });
    }
    fetch(state.webhookUrl, { method: 'POST', mode: 'no-cors', body: JSON.stringify({ rows }) })
      .then(() => showToast('All 30 days synced to Google Sheets!'))
      .catch(() => showToast('Could not reach webhook URL'));
  }

  // ==================== NAVIGATION & MASTER RENDER ====================
  function switchTab(tabId, btn) {
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('tab-' + tabId).classList.add('active');
    document.querySelectorAll('.nav-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    if (tabId === 'progress') { renderHeatmapAndStreak(); renderWeightMilestones(); renderBMILab(); }
    if (tabId === 'workout') renderWorkoutSection();
    if (tabId === 'excel') renderExcelTable();
  }

  function populateDayDropdown() {
    const sel = document.getElementById('daySelect');
    sel.innerHTML = '';
    for (let d = 1; d <= 30; d++) {
      const { week, plan } = getPlanForDay(d);
      const opt = document.createElement('option');
      opt.value = d;
      opt.textContent = `Day ${d} (Week ${week} • ${plan.dayName})`;
      sel.appendChild(opt);
    }
    sel.value = currentDay;
  }

  function selectDay(dayNum) {
    currentDay = Math.max(1, Math.min(30, dayNum));
    document.getElementById('daySelect').value = currentDay;
    document.getElementById('weekBadge').textContent = WEEK_TITLES[state.days[currentDay].week];
    saveState(false);
    renderAll();
  }

  function renderAll() {
    renderKPIs();
    renderPlate();
    renderTodayMeals();
    renderWaterAndHabits();
    renderWorkoutSection();
    renderExcelTable();
    renderHeatmapAndStreak();
  }

  // ==================== EVENT BINDINGS ====================
  function bindEvents() {
    // Top actions
    document.getElementById('exportXlsxBtn').addEventListener('click', exportExcelFile);
    document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
    document.getElementById('themeBtn').addEventListener('click', () => {
      document.body.classList.toggle('light');
      state.theme = document.body.classList.contains('light') ? 'light' : 'dark';
      document.getElementById('themeBtn').textContent = state.theme === 'light' ? '🌙 Dark' : '☀ Light';
      saveState(false);
    });

    // Nav Tabs
    document.querySelectorAll('.nav-tab').forEach(btn => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab, btn));
    });

    // Day bar
    document.getElementById('prevDayBtn').addEventListener('click', () => selectDay(currentDay - 1));
    document.getElementById('nextDayBtn').addEventListener('click', () => selectDay(currentDay + 1));
    document.getElementById('daySelect').addEventListener('change', e => selectDay(parseInt(e.target.value, 10)));
    document.getElementById('eatingModeSelect').addEventListener('change', e => {
      state.eatingMode = e.target.value;
      // When switching to 16:8 IF, optionally fast today's breakfast; when switching to Full, enable it
      state.days[currentDay].meals.breakfast.fasted = (state.eatingMode === 'if168');
      saveState();
      updateLiveClock();
      renderAll();
      showToast(state.eatingMode === 'if168' ? 'Switched to 16:8 IF Mode (Breakfast Fasted)' : 'Full Day Mode: All 5 Meals Active!');
    });

    // Plate controls
    document.querySelectorAll('#plateMealPills .pill').forEach(pill => {
      pill.addEventListener('click', () => setPlateScope(pill.dataset.scope, pill));
    });
    document.getElementById('plateViewMode').addEventListener('change', renderPlate);
    document.getElementById('eatenOnlyToggle').addEventListener('change', renderPlate);
    document.getElementById('idealGuideToggle').addEventListener('change', renderPlate);
    document.getElementById('chip-protein').addEventListener('click', () => selectMacroSection('protein'));
    document.getElementById('chip-carbs').addEventListener('click', () => selectMacroSection('carbs'));
    document.getElementById('chip-fibre').addEventListener('click', () => selectMacroSection('fibre'));

    // Inspector tag remove delegation
    document.getElementById('inspectorFoodTags').addEventListener('click', e => {
      const btn = e.target.closest('[data-remove-cf]');
      if (btn) removeCustomFood(btn.dataset.removeCf);
    });

    // Meals list delegation
    document.getElementById('todayMealsList').addEventListener('change', e => {
      const slot = e.target.dataset.mealDone;
      if (slot) {
        state.days[currentDay].meals[slot].done = e.target.checked;
        saveState();
        renderAll();
        if (MEAL_SLOTS.every(s => state.days[currentDay].meals[s.key].done)) {
          fireConfetti();
          showToast('🎉 All 5 meals logged today!');
        }
      }
    });

    document.getElementById('todayMealsList').addEventListener('click', e => {
      const swapBtn = e.target.closest('[data-swap-slot]');
      if (swapBtn) { openSwapModal(swapBtn.dataset.swapSlot); return; }

      const focusBtn = e.target.closest('[data-focus-plate]');
      if (focusBtn) {
        const slot = focusBtn.dataset.focusPlate;
        const pill = document.querySelector(`#plateMealPills .pill[data-scope="${slot}"]`);
        setPlateScope(slot, pill);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const fastBtn = e.target.closest('[data-toggle-fast]');
      if (fastBtn) {
        const m = state.days[currentDay].meals.breakfast;
        m.fasted = !m.fasted;
        saveState();
        renderAll();
        showToast(m.fasted ? 'Breakfast set to Fasting (16:8)' : 'Breakfast enabled on plate!');
        return;
      }

      const scaleBtn = e.target.closest('[data-scale-slot]');
      if (scaleBtn) {
        const slot = scaleBtn.dataset.scaleSlot;
        const val = parseFloat(scaleBtn.dataset.scaleVal);
        state.days[currentDay].meals[slot].scale = val;
        saveState();
        renderAll();
        showToast(`Scaled ${slot} portion to ${val}x`);
      }
    });

    // Custom Food form
    document.getElementById('addCustomFoodBtn').addEventListener('click', () => {
      const name = document.getElementById('cfName').value.trim();
      const kcal = Number(document.getElementById('cfKcal').value) || 0;
      const pro = Number(document.getElementById('cfPro').value) || 0;
      const carb = Number(document.getElementById('cfCarb').value) || 0;
      const fib = Number(document.getElementById('cfFib').value) || 0;
      const slot = document.getElementById('cfSlot').value;
      if (!name) { showToast('Enter a food name first'); return; }
      const cat = (pro >= carb && pro >= fib * 3) ? 'protein' : (fib * 3.5 >= carb ? 'fibre' : 'carbs');
      quickAddFood({ name, kcal, pro, carb, fib, cat }, slot);
      ['cfName', 'cfKcal', 'cfPro', 'cfCarb', 'cfFib'].forEach(id => document.getElementById(id).value = '');
    });

    // Water, steps, habits
    document.getElementById('waterMinusBtn').addEventListener('click', () => {
      state.days[currentDay].water = Math.max(0, Math.round(((Number(state.days[currentDay].water) || 0) - 0.25) * 100) / 100);
      saveState(); renderWaterAndHabits(); renderExcelTable();
    });
    document.getElementById('waterPlus250Btn').addEventListener('click', () => {
      state.days[currentDay].water = Math.round(((Number(state.days[currentDay].water) || 0) + 0.25) * 100) / 100;
      if (state.days[currentDay].water >= 2.5) state.days[currentDay].habits[3] = true;
      saveState(); renderWaterAndHabits(); renderExcelTable();
    });
    document.getElementById('waterPlus500Btn').addEventListener('click', () => {
      state.days[currentDay].water = Math.round(((Number(state.days[currentDay].water) || 0) + 0.5) * 100) / 100;
      if (state.days[currentDay].water >= 2.5) state.days[currentDay].habits[3] = true;
      saveState(); renderWaterAndHabits(); renderExcelTable();
    });
    document.getElementById('stepsInput').addEventListener('change', e => {
      state.days[currentDay].steps = Math.max(0, parseInt(e.target.value, 10) || 0);
      if (state.days[currentDay].steps >= (state.targets.steps || 6000)) state.days[currentDay].habits[2] = true;
      saveState(); renderWaterAndHabits(); renderExcelTable();
    });
    document.getElementById('habitsList').addEventListener('change', e => {
      const idx = e.target.dataset.habitIdx;
      if (idx !== undefined) {
        state.days[currentDay].habits[idx] = e.target.checked;
        if (Number(idx) === 2) state.days[currentDay].gymDone = e.target.checked;
        saveState(); renderWaterAndHabits(); renderExcelTable(); renderHeatmapAndStreak();
        if (state.days[currentDay].habits.every(Boolean)) {
          fireConfetti();
          showToast('🏆 6/6 Daily Habits Completed!');
        }
      }
    });
    document.getElementById('resetHabitsBtn').addEventListener('click', () => {
      state.days[currentDay].habits = [false, false, false, false, false, false];
      state.days[currentDay].gymDone = false;
      saveState(); renderWaterAndHabits(); renderExcelTable(); renderHeatmapAndStreak();
      showToast('Daily habits reset');
    });

    // 30-day Menu & Library
    document.querySelectorAll('#weekFilterPills .pill').forEach(p => {
      p.addEventListener('click', () => renderMealPlanTable(parseInt(p.dataset.week, 10), p));
    });
    document.getElementById('mealPlanTableBody').addEventListener('click', e => {
      const btn = e.target.closest('[data-jump-day]');
      if (btn) {
        selectDay(parseInt(btn.dataset.jumpDay, 10));
        switchTab('dashboard', document.querySelector('.nav-tab[data-tab="dashboard"]'));
        showToast(`Loaded Day ${btn.dataset.jumpDay} onto Diet Plate!`);
      }
    });
    document.getElementById('foodSearchInput').addEventListener('input', renderFoodLibrary);
    document.getElementById('foodCatFilter').addEventListener('change', renderFoodLibrary);
    document.getElementById('libraryTargetSlot').addEventListener('change', renderFoodLibrary);

    // Workout checklist & timer
    document.getElementById('todayExercisesList').addEventListener('change', e => {
      const idx = Number(e.target.dataset.exIdx);
      const arr = state.days[currentDay].checkedExercises || [];
      if (e.target.checked && !arr.includes(idx)) arr.push(idx);
      else if (!e.target.checked) {
        const pos = arr.indexOf(idx);
        if (pos > -1) arr.splice(pos, 1);
      }
      state.days[currentDay].checkedExercises = arr;
      const totalEx = WORKOUT_PLAN[(currentDay - 1) % 7].exercises.length;
      if (arr.length === totalEx) {
        state.days[currentDay].gymDone = true;
        state.days[currentDay].habits[2] = true;
        fireConfetti();
        showToast('💪 Night Gym Workout Complete!');
      }
      saveState(); renderWaterAndHabits(); renderExcelTable(); renderHeatmapAndStreak();
    });
    document.querySelectorAll('[data-timer-sec]').forEach(btn => {
      btn.addEventListener('click', () => setGymTimer(parseInt(btn.dataset.timerSec, 10)));
    });
    document.getElementById('timerToggleBtn').addEventListener('click', toggleGymTimer);
    document.getElementById('timerResetBtn').addEventListener('click', () => setGymTimer(60));

    // Weight milestones & BMI Lab
    [1, 7, 14, 21, 30].forEach(d => {
      document.getElementById('w-' + d).addEventListener('change', e => {
        state.days[d].weight = e.target.value === '' ? '' : parseFloat(e.target.value);
        saveState(); renderWeightSVG(); renderExcelTable();
        showToast(`Saved Day ${d} weight`);
      });
    });
    document.getElementById('saveLabBtn').addEventListener('click', () => {
      state.profile.startWeight = parseFloat(document.getElementById('labWeight').value) || 120;
      state.profile.goalWeight = parseFloat(document.getElementById('labGoal').value) || 80;
      state.profile.heightCm = parseFloat(document.getElementById('labHeight').value) || 165;
      state.targets.kcal = parseInt(document.getElementById('labKcal').value, 10) || 2000;
      state.targets.pro = parseInt(document.getElementById('labPro').value, 10) || 120;
      state.targets.carb = parseInt(document.getElementById('labCarb').value, 10) || 210;
      state.targets.fib = parseInt(document.getElementById('labFib').value, 10) || 38;
      saveState(false);
      renderBMILab(); renderAll(); renderWeightSVG();
      showToast('Updated personal targets & BMI!');
    });

    // Excel inline editing delegation
    document.getElementById('excelTableBody').addEventListener('change', e => {
      const dayNum = parseInt(e.target.dataset.xlDay, 10);
      const field = e.target.dataset.xlField;
      if (!dayNum || !field) return;
      if (field === 'weight') state.days[dayNum].weight = e.target.value === '' ? '' : parseFloat(e.target.value);
      else if (field === 'water') state.days[dayNum].water = parseFloat(e.target.value) || 0;
      else if (field === 'steps') state.days[dayNum].steps = parseInt(e.target.value, 10) || 0;
      else if (field === 'gymDone') {
        state.days[dayNum].gymDone = e.target.checked;
        state.days[dayNum].habits[2] = e.target.checked;
      }
      else if (field === 'notes') state.days[dayNum].notes = e.target.value;
      saveState();
      if (dayNum === currentDay) renderWaterAndHabits();
      showToast(`Day ${dayNum} updated in real time`);
    });

    // Excel exports, backup & cloud webhook
    document.getElementById('xlDownloadBtn').addEventListener('click', exportExcelFile);
    document.getElementById('xlCsvBtn').addEventListener('click', exportCSV);
    document.getElementById('backupJsonBtn').addEventListener('click', exportJSONBackup);
    document.getElementById('restoreJsonInput').addEventListener('change', e => importJSONBackup(e.target.files[0]));
    document.getElementById('syncAllBtn').addEventListener('click', pushAllToWebhook);
    document.getElementById('saveWebhookBtn').addEventListener('click', () => {
      state.webhookUrl = document.getElementById('webhookUrl').value.trim();
      state.autoSync = document.getElementById('autoSyncToggle').checked;
      saveState(false);
      showToast('Cloud webhook settings saved!');
    });
    document.getElementById('copyScriptBtn').addEventListener('click', () => {
      navigator.clipboard.writeText(document.getElementById('appsScriptPreview').textContent)
        .then(() => showToast('Google Apps Script copied!'));
    });

    // Swap modal close
    document.getElementById('closeSwapModalBtn').addEventListener('click', closeSwapModal);
    document.getElementById('swapModal').addEventListener('click', e => {
      if (e.target.id === 'swapModal') closeSwapModal();
    });
  }

  // ==================== BOOTSTRAP ====================
  window.addEventListener('DOMContentLoaded', () => {
    if (state.theme === 'light') {
      document.body.classList.add('light');
      document.getElementById('themeBtn').textContent = '🌙 Dark';
    }
    document.getElementById('eatingModeSelect').value = state.eatingMode || 'full';
    document.getElementById('webhookUrl').value = state.webhookUrl || '';
    document.getElementById('autoSyncToggle').checked = !!state.autoSync;

    populateDayDropdown();
    bindEvents();
    selectDay(currentDay);
    renderMealPlanTable(1);
    renderFoodLibrary();
    renderWeightMilestones();
    renderBMILab();
    updateTimerDisplay();
    updateLiveClock();
    setInterval(updateLiveClock, 1000);
  });
})();
