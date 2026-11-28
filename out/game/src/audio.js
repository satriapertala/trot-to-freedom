// WebAudio synthesis: every sound is generated, no audio files, no network. Short envelopes for
// the flap, pickup, hit and stage-change, and two little jingles for escaping and getting caught.
export function createAudio() {
  let ac = null;
  function context() {
    if (ac === null) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) ac = new Ctor();
    }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }

  function tone(freq, dur, type, gain, slideTo) {
    const c = context();
    if (!c) return;
    const osc = c.createOscillator();
    const vol = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo !== undefined) osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    vol.gain.setValueAtTime(gain, c.currentTime);
    vol.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    osc.connect(vol).connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + dur);
  }

  function jingle(notes, step, type, gain) {
    notes.forEach((n, i) => setTimeout(() => tone(n, step * 1.6, type, gain), i * step * 1000));
  }

  return {
    flap() { tone(420, 0.12, 'triangle', 0.15, 640); },
    pickup() { tone(720, 0.1, 'square', 0.08, 1080); },
    hit() { tone(180, 0.25, 'sawtooth', 0.18, 70); },
    stage() { jingle([523, 659, 784], 0.09, 'triangle', 0.12); },
    escaped() { jingle([523, 659, 784, 1047, 784, 1047], 0.12, 'triangle', 0.14); },
    caught() { jingle([392, 330, 262, 196], 0.14, 'sawtooth', 0.14); },
  };
}
