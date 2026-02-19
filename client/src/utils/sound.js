// ══════════════════════════════════════════
// PET PARADISE — 8-BIT SOUND ENGINE
// All sounds synthesized via Web Audio API
// No external audio files needed
// ══════════════════════════════════════════

let ctx = null;
let bgmNode = null;
let muted = false;
let bgmPlaying = false;

function getCtx() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function play(freq, dur = 0.1, type = 'square', vol = 0.15, delay = 0) {
  if (muted) return;
  try {
    const c = getCtx();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(c.currentTime + delay);
    o.stop(c.currentTime + delay + dur);
  } catch (e) { /* ignore audio errors */ }
}

// ═══ SOUND EFFECTS ═══

export function sfxClick() { play(800, 0.05, 'square', 0.1); }

export function sfxSelect() { play(600, 0.06, 'square', 0.08); play(900, 0.06, 'square', 0.08, 0.06); }

export function sfxClean() {
  // Bubbly water sounds
  for (let i = 0; i < 4; i++) {
    play(300 + Math.random() * 400, 0.08, 'sine', 0.06, i * 0.08);
  }
}

export function sfxFeed() {
  // Munching sounds
  play(200, 0.06, 'square', 0.1);
  play(250, 0.06, 'square', 0.08, 0.1);
  play(180, 0.06, 'square', 0.1, 0.2);
}

export function sfxWalk() {
  // Footstep
  play(150, 0.04, 'triangle', 0.08);
  play(160, 0.04, 'triangle', 0.06, 0.15);
}

export function sfxHeal() {
  // Sparkly ascending
  play(400, 0.1, 'sine', 0.08);
  play(600, 0.1, 'sine', 0.08, 0.1);
  play(800, 0.15, 'sine', 0.1, 0.2);
}

export function sfxTrain() {
  // Whistle-like
  play(500, 0.08, 'sawtooth', 0.06);
  play(700, 0.08, 'sawtooth', 0.06, 0.1);
  play(900, 0.12, 'sawtooth', 0.08, 0.2);
}

export function sfxPet() {
  // Soft purr
  play(200, 0.15, 'sine', 0.06);
  play(220, 0.15, 'sine', 0.05, 0.08);
}

export function sfxAdopt() {
  // Happy jingle!
  const notes = [523, 659, 784, 1047];
  notes.forEach((f, i) => play(f, 0.15, 'square', 0.1, i * 0.12));
}

export function sfxAchievement() {
  // Fanfare
  const notes = [392, 494, 587, 784, 784];
  notes.forEach((f, i) => play(f, 0.2, 'square', 0.08, i * 0.15));
}

export function sfxNextDay() {
  // Rooster-like
  play(300, 0.1, 'sawtooth', 0.06);
  play(500, 0.15, 'sawtooth', 0.08, 0.12);
  play(400, 0.2, 'sawtooth', 0.06, 0.3);
}

export function sfxError() {
  play(200, 0.15, 'square', 0.1);
  play(150, 0.2, 'square', 0.1, 0.15);
}

export function sfxCoin() {
  play(1200, 0.06, 'square', 0.08);
  play(1600, 0.08, 'square', 0.06, 0.06);
}

export function sfxDrop() {
  play(400, 0.08, 'triangle', 0.08);
  play(250, 0.1, 'triangle', 0.06, 0.08);
}

export function sfxPickup() {
  play(500, 0.06, 'square', 0.08);
  play(700, 0.06, 'square', 0.06, 0.05);
}

export function sfxSocial() {
  play(440, 0.08, 'sine', 0.05);
  play(550, 0.08, 'sine', 0.05, 0.1);
}

export function sfxFight() {
  play(100, 0.05, 'sawtooth', 0.1);
  play(80, 0.08, 'sawtooth', 0.08, 0.06);
}

// ═══ BGM — Simple ambient loop ═══
export function startBGM() {
  if (muted || bgmPlaying) return;
  try {
    const c = getCtx();
    // Simple calm melody loop
    const melody = [262, 294, 330, 294, 262, 247, 262, 294, 330, 392, 349, 330, 294, 262, 247, 220];
    const dur = 0.4;
    let noteIdx = 0;

    function playNote() {
      if (muted || !bgmPlaying) return;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = 'sine';
      o.frequency.value = melody[noteIdx % melody.length];
      g.gain.value = 0.03;
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur * 0.9);
      o.connect(g);
      g.connect(c.destination);
      o.start();
      o.stop(c.currentTime + dur);
      noteIdx++;
      setTimeout(playNote, dur * 1000);
    }
    bgmPlaying = true;
    playNote();
  } catch (e) { /* ignore */ }
}

export function stopBGM() { bgmPlaying = false; }

export function toggleMute() {
  muted = !muted;
  if (muted) stopBGM();
  return muted;
}

export function isMuted() { return muted; }

// Play action sound by type
export function sfxAction(type) {
  switch (type) {
    case 'clean': sfxClean(); break;
    case 'feed': sfxFeed(); break;
    case 'walk': sfxWalk(); break;
    case 'heal': sfxHeal(); break;
    case 'train': sfxTrain(); break;
    case 'pet': sfxPet(); break;
    default: sfxClick();
  }
}
