class GameEffects {
  constructor() {
    this.particles = [];
    this.confetti = [];
    this.audioCtx = null;
    this.muted = false;
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.flashColor = null;
    this.flashAlpha = 0;
    this.hoofTimer = 0;
  }

  ensureAudio() {
    if (!this.audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.audioCtx = new AudioCtx();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
  }

  setMuted(m) {
    this.muted = !!m;
  }

  playTone(freq, duration = 0.14, type = 'sine', gainVal = 0.12, endFreq = null) {
    if (this.muted) return;
    this.ensureAudio();
    if (!this.audioCtx) return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playHoof() {
    if (this.muted) return;
    this.ensureAudio();
    if (!this.audioCtx) return;
    this.playTone(115 + Math.random() * 25, 0.055, 'triangle', 0.045, 55);
  }

  playSwitch() {
    this.playTone(300, 0.09, 'sine', 0.07, 460);
  }

  playCorrect() {
    this.playTone(523.25, 0.12, 'triangle', 0.14, 659.25);
    setTimeout(() => this.playTone(659.25, 0.14, 'triangle', 0.14, 783.99), 90);
    setTimeout(() => this.playTone(1046.5, 0.25, 'sine', 0.13), 180);
  }

  playWrong() {
    this.playTone(210, 0.2, 'sawtooth', 0.09, 130);
    setTimeout(() => this.playTone(150, 0.26, 'sawtooth', 0.08, 95), 110);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, i === notes.length - 1 ? 0.5 : 0.16, 'triangle', 0.14), i * 130);
    });
  }

  spawnDust(x, y, count = 2) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 46,
        y: y + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * 60,
        vy: 30 + Math.random() * 50,
        size: 6 + Math.random() * 10,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        kind: 'dust',
        color: 'rgba(222, 198, 152, 0.65)'
      });
    }
  }

  spawnStars(x, y, count = 22) {
    const colors = ['#ffe26a', '#fff7b2', '#ffb800', '#6ef59b', '#6ad4ff'];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
      const speed = 110 + Math.random() * 210;
      this.particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        size: 5 + Math.random() * 8,
        life: 0.8 + Math.random() * 0.35,
        maxLife: 1.1,
        kind: 'star',
        color: colors[i % colors.length]
      });
    }
    this.flashColor = 'rgba(255, 226, 106, 0.28)';
    this.flashAlpha = 1;
  }

  triggerWrongShake() {
    this.shakeTime = 0.38;
    this.shakeIntensity = 12;
    this.flashColor = 'rgba(224, 60, 49, 0.32)';
    this.flashAlpha = 1;
  }

  updateAndDraw(ctx, dt, w, h) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'star') p.vy += 260 * dt;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.kind === 'dust') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1.5 - alpha * 0.5), 0, Math.PI * 2);
        ctx.fill();
      } else {
        this.drawStar(ctx, p.x, p.y, 5, p.size, p.size * 0.48);
        ctx.fill();
      }
      ctx.restore();
    }

    if (this.flashAlpha > 0.01 && this.flashColor) {
      ctx.save();
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.8);
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
    }
  }

  getShakeOffset() {
    if (this.shakeTime <= 0) return { x: 0, y: 0 };
    const mag = this.shakeIntensity * (this.shakeTime / 0.38);
    return {
      x: (Math.random() - 0.5) * 2 * mag,
      y: (Math.random() - 0.5) * 2 * mag
    };
  }

  drawStar(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;
    ctx.beginPath();
    ctx.moveTo(cx, cy - outerR);
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
  }

  startConfetti(canvas) {
    const ctx = canvas.getContext('2d');
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    const colors = ['#ffe26a', '#ff5d52', '#3294ff', '#34d168', '#ffffff', '#ff9f1c'];
    this.confetti = Array.from({ length: 130 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      w: 7 + Math.random() * 7,
      h: 10 + Math.random() * 10,
      vy: 110 + Math.random() * 170,
      vx: (Math.random() - 0.5) * 70,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 6,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    let active = true;
    this.stopConfettiFn = () => { active = false; ctx.clearRect(0, 0, canvas.width, canvas.height); };
    let last = performance.now();
    const loop = (now) => {
      if (!active) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const c of this.confetti) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vrot * dt;
        if (c.y > canvas.height + 20) {
          c.y = -20;
          c.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  stopConfetti() {
    if (this.stopConfettiFn) this.stopConfettiFn();
  }
}

window.GameEffects = GameEffects;
