let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.06,
  delayMs = 0
): void {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime + delayMs / 1000;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.03);
}

export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 130, 'triangle', 0.055, 0);
  playTone(659.25, 170, 'triangle', 0.05, 70);
}

export function playMissSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(260, 110, 'sine', 0.045, 0);
  playTone(205, 180, 'sine', 0.04, 75);
}

export function playFinishSound(enabled: boolean, strongScore: boolean): void {
  if (!enabled) return;
  if (strongScore) {
    playTone(523.25, 180, 'triangle', 0.05, 0);
    playTone(659.25, 190, 'triangle', 0.05, 90);
    playTone(783.99, 280, 'triangle', 0.055, 185);
  } else {
    playTone(392, 160, 'sine', 0.04, 0);
    playTone(440, 220, 'sine', 0.04, 110);
  }
}

export function playStartSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(440, 90, 'triangle', 0.035, 0);
}
