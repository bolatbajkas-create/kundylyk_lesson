(() => {
  const I18N = {
    kz: {
      title: 'Тұлпар бәйгесі',
      subtitle: 'Интерактивті 3-жолақты білім викторинасы',
      chooseRider: 'Шабандозды таңда',
      start: 'Бәйгені бастау →',
      teacher: 'Мұғалім панелі',
      settings: 'Баптаулар',
      bgLabel: 'Ойын фоны (3 түрлі)',
      spring: 'Көктемгі жайлау',
      autumn: 'Алтын күз',
      winter: 'Қысқы дала',
      speed: 'Жылдамдық',
      slow: 'Баяу (бастауыш)',
      normal: 'Орташа',
      fast: 'Жылдам',
      shuffle: 'Сұрақтарды араластыру',
      close: 'Жабу',
      paused: 'Кідіртілді',
      resume: 'Жалғастыру',
      home: 'Басты мәзір',
      playAgain: 'Қайта ойнау',
      resultTitle: 'Мәреге жеттіңіз!',
      goodToast: '+1 ЖҰЛДЫЗ! Жарайсың!',
      badToast: 'Қате! Дұрысы: ',
      kmh: 'км/сағ',
      m: 'м',
      question: 'Сұрақ',
      r1: 'Айбар', h1: 'Торы ат',
      r2: 'Нұрсұлтан', h2: 'Ақбоз ат',
      r3: 'Ерасыл', h3: 'Қара ат'
    }
  };

  const SETTINGS_KEY = 'tulpar_baigesi_extra_settings';
  const defaultSettings = { lang: 'kz', rider: 'blue', bg: 'spring', speed: 'normal', shuffle: true, muted: false };
  let settings = Object.assign({}, defaultSettings);
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    settings = Object.assign(settings, saved);
  } catch (e) {}

  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {}
  }

  const ASSETS = {
    bg: {
      spring: new Image(),
      autumn: new Image(),
      winter: new Image()
    },
    rider: {
      blue: new Image(),
      red: new Image(),
      green: new Image()
    }
  };
  ASSETS.bg.spring.src = 'assets/bg_spring.jpg';
  ASSETS.bg.autumn.src = 'assets/bg_autumn.jpg';
  ASSETS.bg.winter.src = 'assets/bg_winter.jpg';
  ASSETS.rider.blue.src = 'assets/rider_blue.png';
  ASSETS.rider.red.src = 'assets/rider_red.png';
  ASSETS.rider.green.src = 'assets/rider_green.png';

  const effects = new window.GameEffects();
  effects.setMuted(settings.muted);

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  // State
  let running = false;
  let paused = false;
  let rafId = null;
  let lastTime = 0;
  let questions = [];
  let qIndex = 0;
  let score = 0;
  let distance = 0;
  let lane = 1; // 0 left, 1 center, 2 right
  let lanePos = 1; // smoothed
  let gateZ = 0; // 0 horizon -> 1 player
  let roadScroll = 0;
  let bobTime = 0;
  let speedMult = 1;
  let slowTimer = 0;
  let gateResolved = false;

  const SPEED_MAP = { slow: 0.135, normal: 0.185, fast: 0.25 };
  const KMH_MAP = { slow: 26, normal: 36, fast: 48 };

  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if (id !== 'result-screen') effects.stopConfetti();
    if (id === 'game-screen') {
      document.getElementById('pause-btn').style.display = 'flex';
    } else {
      document.getElementById('pause-btn').style.display = 'none';
    }
  }
  window.showScreen = showScreen;

  function applyI18n() {
    const t = I18N[settings.lang] || I18N.kz;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n;
      if (t[k]) el.textContent = t[k];
    });
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === settings.lang);
    });
    document.getElementById('menu-screen').style.backgroundImage = `url('assets/bg_${settings.bg}.jpg')`;
    document.getElementById('sound-btn').textContent = settings.muted ? '🔇' : '🔊';
  }

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function setLane(target) {
    const clamped = Math.max(0, Math.min(2, target));
    if (clamped !== lane) {
      lane = clamped;
      effects.playSwitch();
      updateLaneButtons();
    }
  }

  function updateLaneButtons() {
    document.querySelectorAll('.lane-btn').forEach(btn => {
      btn.classList.toggle('active-lane', Number(btn.dataset.lane) === lane);
    });
  }

  function showToast(text, good) {
    const el = document.getElementById('feedback-toast');
    el.textContent = text;
    el.className = 'feedback-toast show ' + (good ? 'good' : 'bad');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      el.classList.remove('show');
    }, 1150);
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function loadCurrentQuestionUI() {
    const t = I18N[settings.lang] || I18N.kz;
    const item = questions[qIndex];
    if (!item) return;
    document.getElementById('q-progress').textContent = `${t.question} ${qIndex + 1} / ${questions.length}`;
    document.getElementById('q-stars-top').textContent = `⭐ ${score}`;
    document.getElementById('q-text').textContent = item.q;
    document.getElementById('hud-stars').textContent = `⭐ ${score} / ${questions.length}`;
    const btns = document.querySelectorAll('.lane-btn');
    btns.forEach((b, i) => {
      b.querySelector('.lane-label').textContent = item.options[i] || '';
    });
    updateLaneButtons();
  }

  function startGame() {
    effects.ensureAudio();
    let raw = window.QuestionStore.load();
    if (!raw.length) raw = window.DEFAULT_QUESTIONS.slice();
    questions = settings.shuffle ? shuffleArray(raw) : raw.slice();
    // Shuffle options inside each question if shuffle is on
    if (settings.shuffle) {
      questions = questions.map(item => {
        const correctText = item.options[item.correct];
        const shuffledOpts = shuffleArray(item.options);
        return {
          q: item.q,
          options: shuffledOpts,
          correct: shuffledOpts.indexOf(correctText)
        };
      });
    }
    qIndex = 0;
    score = 0;
    distance = 0;
    lane = 1;
    lanePos = 1;
    gateZ = 0;
    gateResolved = false;
    slowTimer = 0;
    speedMult = 1;
    paused = false;
    running = true;
    showScreen('game-screen');
    resizeCanvas();
    loadCurrentQuestionUI();
    lastTime = performance.now();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function finishGame() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    const total = questions.length;
    const pct = total ? Math.round((score / total) * 100) : 0;
    const starCount = pct >= 85 ? 3 : pct >= 50 ? 2 : pct > 0 ? 1 : 0;
    document.getElementById('result-stars').textContent = '★'.repeat(starCount) + '☆'.repeat(3 - starCount);
    document.getElementById('result-score').textContent = `${score} / ${total}`;
    const t = I18N[settings.lang] || I18N.kz;
    document.getElementById('result-stats').textContent = `${pct}% • ${Math.round(distance)} ${t.m}`;
    showScreen('result-screen');
    effects.playVictory();
    effects.startConfetti(document.getElementById('confetti-canvas'));
  }

  function resolveGate() {
    const item = questions[qIndex];
    const t = I18N[settings.lang] || I18N.kz;
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (lane === item.correct) {
      score++;
      effects.playCorrect();
      effects.spawnStars(w * (0.28 + lanePos * 0.22), h * 0.62, 24);
      showToast(t.goodToast, true);
    } else {
      effects.playWrong();
      effects.triggerWrongShake();
      slowTimer = 0.7;
      showToast(t.badToast + item.options[item.correct], false);
    }
    qIndex++;
    if (qIndex >= questions.length) {
      setTimeout(finishGame, 650);
    } else {
      gateZ = -0.15;
      gateResolved = false;
      loadCurrentQuestionUI();
    }
  }

  function drawScene(dt) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const horizonY = h * 0.43;
    const bottomY = h;
    const centerX = w * 0.5;
    const topHalfW = w * 0.085;
    const botHalfW = w * 0.46;

    const shake = effects.getShakeOffset();
    ctx.save();
    ctx.translate(shake.x, shake.y);

    // 1. Background panorama
    const bgImg = ASSETS.bg[settings.bg] || ASSETS.bg.spring;
    if (bgImg.complete && bgImg.naturalWidth > 0) {
      const parallax = (1 - lanePos) * 14;
      ctx.drawImage(bgImg, -16 + parallax, 0, w + 32, h * 0.62);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, '#44b4ff');
      sky.addColorStop(1, '#c7efff');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizonY);
    }

    // 2. Ground verge (left/right of track)
    const groundColors = {
      spring: ['#61b83c', '#3c8c22'],
      autumn: ['#d8a23a', '#a8701d'],
      winter: ['#e8f2fa', '#bcd6ec']
    }[settings.bg] || ['#61b83c', '#3c8c22'];
    const gGrad = ctx.createLinearGradient(0, horizonY, 0, bottomY);
    gGrad.addColorStop(0, groundColors[0]);
    gGrad.addColorStop(1, groundColors[1]);
    ctx.fillStyle = gGrad;
    ctx.fillRect(-20, horizonY, w + 40, bottomY - horizonY + 20);

    // 3. Dirt 3-lane track trapezoid
    const roadColors = {
      spring: ['#dfb878', '#b58442'],
      autumn: ['#d6a66c', '#9e6f3a'],
      winter: ['#dce8f2', '#adc3d6']
    }[settings.bg] || ['#dfb878', '#b58442'];
    const rGrad = ctx.createLinearGradient(0, horizonY, 0, bottomY);
    rGrad.addColorStop(0, roadColors[0]);
    rGrad.addColorStop(1, roadColors[1]);
    ctx.fillStyle = rGrad;
    ctx.beginPath();
    ctx.moveTo(centerX - topHalfW, horizonY);
    ctx.lineTo(centerX + topHalfW, horizonY);
    ctx.lineTo(centerX + botHalfW, bottomY);
    ctx.lineTo(centerX - botHalfW, bottomY);
    ctx.closePath();
    ctx.fill();

    // Wooden fence borders & moving posts
    ctx.strokeStyle = '#6c4218';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(centerX - topHalfW, horizonY);
    ctx.lineTo(centerX - botHalfW, bottomY);
    ctx.moveTo(centerX + topHalfW, horizonY);
    ctx.lineTo(centerX + botHalfW, bottomY);
    ctx.stroke();

    // Dashed lane dividers (scrolling)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    for (let i = 0; i < 10; i++) {
      let z0 = ((i / 10) + roadScroll) % 1;
      let z1 = z0 + 0.05;
      if (z1 > 1) z1 = 1;
      const p0 = Math.pow(z0, 1.7);
      const p1 = Math.pow(z1, 1.7);
      const y0 = horizonY + (bottomY - horizonY) * p0;
      const y1 = horizonY + (bottomY - horizonY) * p1;
      const hw0 = topHalfW + (botHalfW - topHalfW) * p0;
      const hw1 = topHalfW + (botHalfW - topHalfW) * p1;

      ctx.lineWidth = 1.5 + p0 * 5;
      for (const frac of [-1 / 3, 1 / 3]) {
        ctx.beginPath();
        ctx.moveTo(centerX + hw0 * frac, y0);
        ctx.lineTo(centerX + hw1 * frac, y1);
        ctx.stroke();
      }

      // Fence posts on both sides
      const postH = 12 + p0 * 44;
      const postW = 3 + p0 * 9;
      ctx.fillStyle = '#5c3614';
      ctx.fillRect(centerX - hw0 - postW * 1.6, y0 - postH, postW, postH);
      ctx.fillRect(centerX + hw0 + postW * 0.6, y0 - postH, postW, postH);
    }

    // 4. Approaching Answer Gates
    const item = questions[qIndex];
    if (item && gateZ >= 0 && gateZ <= 1.05) {
      const p = Math.pow(Math.min(gateZ, 1), 1.65);
      const gy = horizonY + (bottomY - horizonY) * (0.04 + p * 0.72);
      const hw = topHalfW + (botHalfW - topHalfW) * (0.04 + p * 0.72);
      const laneW = (hw * 2) / 3;
      const gateH = 26 + p * 82;
      const gateColors = ['#e03c31', '#1c70e0', '#1ea84f'];

      for (let li = 0; li < 3; li++) {
        const lx = centerX - hw + li * laneW + laneW * 0.5;
        const bw = laneW * 0.88;
        const bx = lx - bw / 2;
        const by = gy - gateH;

        // Gate wooden pillars
        ctx.fillStyle = '#5c3510';
        const pilW = 4 + p * 10;
        ctx.fillRect(bx, by, pilW, gateH);
        ctx.fillRect(bx + bw - pilW, by, pilW, gateH);

        // Answer banner board
        const boardH = 20 + p * 42;
        ctx.fillStyle = gateColors[li];
        ctx.strokeStyle = li === lane ? '#ffe26a' : '#fff';
        ctx.lineWidth = 1.5 + p * 3;
        roundRect(ctx, bx, by, bw, boardH, 4 + p * 8);
        ctx.fill();
        ctx.stroke();

        // Text on gate
        ctx.fillStyle = '#fff';
        const fontSize = Math.max(9, Math.round(9 + p * 16));
        ctx.font = `900 ${fontSize}px "Segoe UI", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(item.options[li] || '', lx, by + boardH / 2, bw - 8);
      }
    }

    // 5. Speed lines at fast speed
    if (settings.speed === 'fast' && slowTimer <= 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const sy = horizonY + ((i * 73 + roadScroll * 900) % (h - horizonY));
        const sx = i % 2 === 0 ? w * 0.04 + Math.random() * 14 : w * 0.94 - Math.random() * 14;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + 28);
        ctx.stroke();
      }
    }

    // 6. Effects under/around rider (dust)
    const riderX = centerX + (lanePos - 1) * (botHalfW * 0.52);
    const riderBaseY = h * 0.81;
    effects.updateAndDraw(ctx, dt, w, h);

    // 7. Rider PNG with galloping bob + tilt
    const riderImg = ASSETS.rider[settings.rider] || ASSETS.rider.blue;
    const bob = Math.sin(bobTime * 15) * 7;
    const tilt = (lane - lanePos) * 0.22;
    const rSize = Math.min(w, h) * 0.31;

    // Ground shadow
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(riderX, riderBaseY + 6, rSize * 0.26, rSize * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (riderImg.complete && riderImg.naturalWidth > 0) {
      ctx.save();
      ctx.translate(riderX, riderBaseY + bob);
      ctx.rotate(tilt);
      ctx.drawImage(riderImg, -rSize / 2, -rSize * 0.88, rSize, rSize);
      ctx.restore();
    }

    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!paused) {
      if (slowTimer > 0) {
        slowTimer = Math.max(0, slowTimer - dt);
        speedMult = 0.55;
      } else {
        speedMult += (1 - speedMult) * dt * 4;
      }

      const baseSpeed = SPEED_MAP[settings.speed] || 0.185;
      const curSpeed = baseSpeed * speedMult;

      roadScroll = (roadScroll + dt * (curSpeed * 3.8)) % 1;
      bobTime += dt * speedMult;
      lanePos += (lane - lanePos) * Math.min(1, dt * 11);
      distance += dt * (KMH_MAP[settings.speed] * speedMult * 0.28);

      // Spawn hoof dust & soft hoofbeat sound
      effects.hoofTimer += dt * speedMult;
      if (effects.hoofTimer >= 0.28) {
        effects.hoofTimer = 0;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const rx = w * 0.5 + (lanePos - 1) * (w * 0.46 * 0.52);
        effects.spawnDust(rx, h * 0.80, 2);
        effects.playHoof();
      }

      // Advance gate
      gateZ += dt * curSpeed;
      if (gateZ >= 0.88 && !gateResolved && qIndex < questions.length) {
        gateResolved = true;
        resolveGate();
      }

      // Update HUD speedometer
      const t = I18N[settings.lang] || I18N.kz;
      document.getElementById('hud-speed-val').textContent = `${Math.round(KMH_MAP[settings.speed] * speedMult)} ${t.kmh}`;
      document.getElementById('hud-dist-val').textContent = `${Math.round(distance)} ${t.m}`;
    }

    drawScene(dt);
    rafId = requestAnimationFrame(loop);
  }

  // Controls
  document.addEventListener('keydown', (e) => {
    if (!running || paused) return;
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') setLane(lane - 1);
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') setLane(lane + 1);
    if (e.key === '1') setLane(0);
    if (e.key === '2') setLane(1);
    if (e.key === '3') setLane(2);
    if (e.key === ' ' || e.key === 'Escape') togglePause();
  });

  document.querySelectorAll('.lane-btn').forEach(btn => {
    btn.addEventListener('click', () => setLane(Number(btn.dataset.lane)));
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (!running || paused) return;
    const x = e.clientX / window.innerWidth;
    setLane(x < 0.36 ? 0 : x > 0.64 ? 2 : 1);
  });

  function togglePause() {
    if (!running) return;
    paused = !paused;
    document.getElementById('pause-modal').classList.toggle('active', paused);
  }

  // UI Bindings
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      settings.lang = btn.dataset.lang;
      saveSettings();
      applyI18n();
      if (running) loadCurrentQuestionUI();
    });
  });

  document.querySelectorAll('.rider-card').forEach(card => {
    if (card.dataset.rider === settings.rider) card.classList.add('selected');
    else card.classList.remove('selected');
    card.addEventListener('click', () => {
      document.querySelectorAll('.rider-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      settings.rider = card.dataset.rider;
      saveSettings();
      effects.playSwitch();
    });
  });

  document.getElementById('start-btn').addEventListener('click', startGame);
  document.getElementById('teacher-btn').addEventListener('click', () => {
    window.initEditor();
    showScreen('editor-screen');
  });

  document.getElementById('settings-btn').addEventListener('click', () => {
    document.querySelectorAll('.bg-option').forEach(opt => {
      opt.classList.toggle('selected', opt.dataset.bg === settings.bg);
    });
    document.getElementById('set-speed').value = settings.speed;
    document.getElementById('set-shuffle').checked = !!settings.shuffle;
    document.getElementById('settings-modal').classList.add('active');
  });

  document.getElementById('settings-close').addEventListener('click', () => {
    document.getElementById('settings-modal').classList.remove('active');
  });

  document.querySelectorAll('.bg-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.bg-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      settings.bg = opt.dataset.bg;
      saveSettings();
      applyI18n();
    });
  });

  document.getElementById('set-speed').addEventListener('change', (e) => {
    settings.speed = e.target.value;
    saveSettings();
  });

  document.getElementById('set-shuffle').addEventListener('change', (e) => {
    settings.shuffle = e.target.checked;
    saveSettings();
  });

  document.getElementById('sound-btn').addEventListener('click', () => {
    settings.muted = !settings.muted;
    effects.setMuted(settings.muted);
    saveSettings();
    applyI18n();
  });

  document.getElementById('fs-btn').addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  document.getElementById('pause-btn').addEventListener('click', togglePause);
  document.getElementById('resume-btn').addEventListener('click', togglePause);
  document.getElementById('pause-home-btn').addEventListener('click', () => {
    running = false;
    paused = false;
    document.getElementById('pause-modal').classList.remove('active');
    showScreen('menu-screen');
  });

  document.getElementById('replay-btn').addEventListener('click', startGame);
  document.getElementById('result-home-btn').addEventListener('click', () => {
    showScreen('menu-screen');
  });

  applyI18n();
})();
