import { tracks } from './story.js';

let context;
let output;
let rain;
let interval;
let requestNumber = 0;
const voices = new Set();

export function stopMusic() {
  requestNumber++;
  clearInterval(interval);
  for (const voice of voices) voice.stop();
  voices.clear();
  if (rain) {
    rain.stop();
    rain = undefined;
  }
}

export function setVolume(muted) {
  if (output) output.gain.setTargetAtTime(muted ? 0 : 0.32, context.currentTime, 0.04);
}

function startRain() {
  const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 820;
  const gain = context.createGain();
  gain.gain.value = 0.095;
  source.connect(filter).connect(gain).connect(output);
  source.start();
  source.onended = () => {
    source.disconnect();
    filter.disconnect();
    gain.disconnect();
  };
  return source;
}

export async function playMusic(track, muted) {
  stopMusic();
  const request = requestNumber;
  if (!context) {
    context = new AudioContext();
    output = context.createGain();
    output.gain.value = 0;
    output.connect(context.destination);
  }
  await context.resume();
  if (request !== requestNumber) return false;
  setVolume(muted);
  if (track === 0) rain = startRain();
  let beat = 0;
  const { notes } = tracks[track];
  function tick() {
    const now = context.currentTime;
    const pitches = beat % 4 === 0 ? [notes[beat % 8], notes[beat % 8] - 12] : [notes[beat % 8]];
    for (const pitch of pitches) {
      const wave = context.createOscillator();
      const envelope = context.createGain();
      wave.type = pitch < 57 ? 'sine' : 'triangle';
      wave.frequency.value = 440 * 2 ** ((pitch - 69) / 12);
      envelope.gain.setValueAtTime(0.001, now);
      envelope.gain.exponentialRampToValueAtTime(0.18, now + 0.045);
      envelope.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
      wave.connect(envelope).connect(output);
      wave.start(now);
      wave.stop(now + 1.16);
      voices.add(wave);
      wave.onended = () => {
        voices.delete(wave);
        wave.disconnect();
        envelope.disconnect();
      };
    }
    beat++;
  }
  tick();
  interval = setInterval(tick, 540);
  return true;
}
