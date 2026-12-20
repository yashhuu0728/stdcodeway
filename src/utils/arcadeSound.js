// Lightweight Web Audio API sound effects synthesizer (zero external assets).

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tone(freq, duration = 0.12, type = 'sine', volume = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  } catch {
    // Ignore audio errors in restricted headless environments
  }
}

export function playArcadeSound(kind, enabled = true, streak = 1) {
  if (!enabled) return;
  switch (kind) {
    case 'correct': {
      const pitchBoost = Math.min(streak - 1, 5) * 45;
      tone(523.25 + pitchBoost, 0.11, 'triangle', 0.09, 0);
      tone(659.25 + pitchBoost, 0.15, 'triangle', 0.09, 0.08);
      break;
    }
    case 'zap': {
      const boost = Math.min(streak - 1, 6) * 35;
      tone(740 + boost, 0.09, 'sine', 0.08, 0);
      tone(1046.5 + boost, 0.12, 'triangle', 0.07, 0.04);
      break;
    }
    case 'hop':
      tone(340, 0.08, 'sine', 0.08, 0);
      tone(520, 0.12, 'triangle', 0.08, 0.05);
      tone(680, 0.14, 'sine', 0.07, 0.11);
      break;
    case 'wrong':
      tone(220, 0.16, 'sawtooth', 0.05, 0);
      tone(175, 0.22, 'sawtooth', 0.04, 0.09);
      break;
    case 'step':
      tone(460, 0.05, 'sine', 0.04, 0);
      break;
    case 'win':
      tone(523.25, 0.13, 'triangle', 0.09, 0);
      tone(659.25, 0.13, 'triangle', 0.09, 0.1);
      tone(783.99, 0.13, 'triangle', 0.09, 0.2);
      tone(1046.5, 0.28, 'triangle', 0.1, 0.3);
      break;
    default:
      break;
  }
}
