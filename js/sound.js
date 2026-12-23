// Short sounds made in the browser, so there are no audio files to load.
let audio;

function note(freq, at, length, type = 'triangle', volume = 0.18) {
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  const start = audio.currentTime + at;
  osc.type = type;
  osc.frequency.value = freq;
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(volume, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.001, start + length);
  osc.connect(amp).connect(audio.destination);
  osc.start(start);
  osc.stop(start + length);
}

const TUNES = {
  right: [[659, 0, 0.14], [988, 0.09, 0.26]],
  wrong: [[220, 0, 0.2, 'square', 0.07], [165, 0.14, 0.34, 'square', 0.07]],
  level: [[523, 0, 0.16], [659, 0.12, 0.16], [784, 0.24, 0.16], [1047, 0.36, 0.5]],
  over: [[392, 0, 0.2], [330, 0.17, 0.2], [262, 0.34, 0.5]],
};

export function play(name, muted) {
  if (muted) return;
  try {
    audio ??= new AudioContext();
    audio.resume();
    TUNES[name].forEach((n) => note(...n));
  } catch { /* no audio on this device */ }
}
