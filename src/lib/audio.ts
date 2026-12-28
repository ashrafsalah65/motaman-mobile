// Synthesized audio via Web Audio API — works completely offline in APK, iOS & browsers.

let activeCtx: AudioContext | null = null;
let musicStopper: (() => void) | null = null;

function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!activeCtx || activeCtx.state === 'closed') {
      activeCtx = new AudioCtx();
    }
    if (activeCtx.state === 'suspended') {
      activeCtx.resume().catch(() => {});
    }
    return activeCtx;
  } catch {
    return null;
  }
}

/**
 * Plays pleasant warm Hijaz/ambient welcome music when the app opens.
 * Returns a stop function.
 */
export function playWelcomeMusic(): () => void {
  stopWelcomeMusic();
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  let stopped = false;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + 0.6);
  master.connect(ctx.destination);

  // Warm gentle pentatonic/oriental inspired notes (D4, Eb4, F#4, G4, A4, Bb4, D5)
  const melody = [
    { f: 293.66, t: 0.0, d: 1.1 },
    { f: 369.99, t: 0.45, d: 0.9 },
    { f: 440.0, t: 0.9, d: 1.2 },
    { f: 392.0, t: 1.6, d: 0.8 },
    { f: 369.99, t: 2.1, d: 0.9 },
    { f: 311.13, t: 2.6, d: 1.0 },
    { f: 293.66, t: 3.2, d: 1.5 },
    { f: 587.33, t: 3.7, d: 1.4 },
    { f: 440.0, t: 4.5, d: 1.6 }
  ];

  const basePad = [146.83, 220.0, 293.66];
  const oscs: OscillatorNode[] = [];

  // Soft pad chord
  basePad.forEach((freq) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.04, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 6.2);
    o.connect(g);
    g.connect(master);
    o.start(ctx.currentTime);
    o.stop(ctx.currentTime + 6.3);
    oscs.push(o);
  });

  // Gentle plucked oud/harp melody
  melody.forEach((note) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = note.f;
    const start = ctx.currentTime + note.t;
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.22, start + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, start + note.d);
    o.connect(g);
    g.connect(master);
    o.start(start);
    o.stop(start + note.d + 0.05);
    oscs.push(o);
  });

  const stopper = () => {
    if (stopped) return;
    stopped = true;
    try {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
      setTimeout(() => {
        oscs.forEach((o) => {
          try {
            o.stop();
          } catch {
            // already stopped
          }
        });
      }, 300);
    } catch {
      // ignore
    }
  };
  musicStopper = stopper;
  return stopper;
}

export function stopWelcomeMusic() {
  if (musicStopper) {
    musicStopper();
    musicStopper = null;
  }
}

/**
 * Urgent warning alarm for overdue payments / unpaid app fees.
 */
export function playWarningSound() {
  const ctx = getAudioContext();
  if (!ctx) return;
  [0, 0.26, 0.52].forEach((offset) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(720, ctx.currentTime + offset);
    osc.frequency.linearRampToValueAtTime(520, ctx.currentTime + offset + 0.16);
    gain.gain.setValueAtTime(0.001, ctx.currentTime + offset);
    gain.gain.exponentialRampToValueAtTime(0.09, ctx.currentTime + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.2);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + offset);
    osc.stop(ctx.currentTime + offset + 0.22);
  });
}

/**
 * Friendly reminder chime for 48h merchant / 24h customer reminders.
 */
export function playFriendlyChime() {
  const ctx = getAudioContext();
  if (!ctx) return;
  [
    { f: 523.25, t: 0, d: 0.25 },
    { f: 659.25, t: 0.14, d: 0.28 },
    { f: 783.99, t: 0.28, d: 0.4 }
  ].forEach((n) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = n.f;
    gain.gain.setValueAtTime(0.001, ctx.currentTime + n.t);
    gain.gain.exponentialRampToValueAtTime(0.11, ctx.currentTime + n.t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + n.t + n.d);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + n.t);
    osc.stop(ctx.currentTime + n.t + n.d + 0.02);
  });
}
