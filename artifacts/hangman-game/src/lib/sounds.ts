let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  return ctx;
}

function resume() {
  const c = getCtx();
  if (c.state === "suspended") c.resume();
  return c;
}

function playTone(
  frequency: number,
  type: OscillatorType,
  startTime: number,
  duration: number,
  gainStart: number,
  gainEnd: number,
  c: AudioContext
) {
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(gainStart, startTime);
  gain.gain.exponentialRampToValueAtTime(gainEnd, startTime + duration);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

export function playCorrect() {
  const c = resume();
  const now = c.currentTime;
  playTone(523.25, "sine", now, 0.12, 0.3, 0.001, c);       // C5
  playTone(659.25, "sine", now + 0.1, 0.12, 0.3, 0.001, c); // E5
  playTone(783.99, "sine", now + 0.2, 0.18, 0.35, 0.001, c);// G5
}

export function playWrong() {
  const c = resume();
  const now = c.currentTime;
  playTone(220, "sawtooth", now, 0.08, 0.25, 0.001, c);
  playTone(180, "sawtooth", now + 0.07, 0.12, 0.2, 0.001, c);
  playTone(140, "square", now + 0.16, 0.18, 0.15, 0.001, c);
}

export function playWin() {
  const c = resume();
  const now = c.currentTime;
  const melody = [523.25, 659.25, 783.99, 1046.5];
  melody.forEach((freq, i) => {
    playTone(freq, "sine", now + i * 0.12, 0.2, 0.35, 0.001, c);
  });
  playTone(1318.5, "sine", now + 0.5, 0.4, 0.4, 0.001, c);
}

export function playLose() {
  const c = resume();
  const now = c.currentTime;
  const melody = [392, 349.23, 329.63, 261.63];
  melody.forEach((freq, i) => {
    playTone(freq, "sawtooth", now + i * 0.15, 0.22, 0.25, 0.001, c);
  });
}

export function playKeyClick() {
  const c = resume();
  const now = c.currentTime;
  playTone(1200, "sine", now, 0.04, 0.06, 0.001, c);
}
