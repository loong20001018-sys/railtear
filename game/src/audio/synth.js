// Procedural WebAudio synth: locomotive chug, rail rip screech, iron lay clank, derail crash, vault hum.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let chugAccum = 0;

  function ensure() {
    if (muted || typeof window === 'undefined') return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freqA, freqB, duration, type = 'sawtooth', gain = 0.08) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const amp = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqB), now + duration);
    amp.gain.setValueAtTime(gain, now);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(amp).connect(c.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function noiseBurst(duration, cutoff = 900, gain = 0.08) {
    const c = ensure();
    if (!c) return;
    const len = Math.floor(c.sampleRate * duration);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = cutoff;
    const amp = c.createGain();
    amp.gain.value = gain;
    src.connect(flt).connect(amp).connect(c.destination);
    src.start();
  }

  return {
    isMuted: () => muted,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    tickChug(dt, speedFrac) {
      chugAccum += dt * (2.6 + speedFrac * 5.2);
      if (chugAccum >= 1) {
        chugAccum -= 1;
        noiseBurst(0.075, 420 + speedFrac * 240, 0.035);
      }
    },
    playRip() {
      tone(580, 170, 0.28, 'sawtooth', 0.09);
      noiseBurst(0.24, 1500, 0.09);
    },
    playLay() {
      tone(210, 95, 0.16, 'triangle', 0.12);
      tone(440, 310, 0.12, 'square', 0.05);
    },
    playDerail() {
      tone(150, 42, 0.45, 'sawtooth', 0.14);
      noiseBurst(0.42, 650, 0.16);
    },
    playVaultOnline() {
      tone(220, 440, 0.28, 'sine', 0.09);
      tone(330, 660, 0.42, 'triangle', 0.08);
    },
    playFlare() {
      tone(320, 740, 0.34, 'sine', 0.06);
      noiseBurst(0.22, 1800, 0.04);
    },
  };
}
