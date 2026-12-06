let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(freq: number, duration = 0.08, type: OscillatorType = 'sine', volume = 0.05) {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Audio playback optional
  }
}

export function playWinSound() {
  playTone(523.25, 0.09, 'triangle', 0.06);
  setTimeout(() => playTone(659.25, 0.09, 'triangle', 0.06), 70);
  setTimeout(() => playTone(783.99, 0.16, 'triangle', 0.07), 140);
}

export function playLoseSound() {
  playTone(240, 0.14, 'sawtooth', 0.04);
  setTimeout(() => playTone(165, 0.22, 'sawtooth', 0.04), 110);
}

export function playClickSound() {
  playTone(440, 0.045, 'sine', 0.035);
}
