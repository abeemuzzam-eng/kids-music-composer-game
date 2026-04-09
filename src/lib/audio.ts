import * as Tone from 'tone';

// Setup synths
const kick = new Tone.MembraneSynth().toDestination();
const snare = new Tone.NoiseSynth({
  noise: { type: 'white' },
  envelope: { attack: 0.001, decay: 0.2, sustain: 0 }
}).toDestination();
const hihat = new Tone.MetalSynth({
  envelope: { attack: 0.001, decay: 0.1, release: 0.01 },
  harmonicity: 5.1,
  modulationIndex: 32,
  resonance: 4000,
  octaves: 1.5
}).toDestination();

// Melody synths
const pianoSynth = new Tone.PolySynth(Tone.Synth, {
  oscillator: { type: 'triangle' },
  envelope: { attack: 0.01, decay: 0.1, sustain: 0.5, release: 1 }
}).toDestination();

const guitarSynth = new Tone.PolySynth(Tone.Synth, {
  oscillator: { type: 'pwm', modulationFrequency: 0.2 },
  envelope: { attack: 0.005, decay: 0.5, sustain: 0, release: 0.5 }
}).toDestination();

const synthLead = new Tone.PolySynth(Tone.Synth, {
  oscillator: { type: 'square' },
  envelope: { attack: 0.01, decay: 0.2, sustain: 0.2, release: 0.5 }
}).toDestination();

export const playSound = (instrument: string, note: string = 'C4') => {
  if (Tone.context.state !== 'running') {
    Tone.start();
  }
  
  const now = Tone.now();
  switch (instrument) {
    case 'kick':
      kick.triggerAttackRelease('C1', '8n', now);
      break;
    case 'snare':
      snare.triggerAttackRelease('16n', now);
      break;
    case 'hihat':
      hihat.triggerAttackRelease('32n', now, 0.5); // reduced volume
      break;
    case 'piano':
      pianoSynth.triggerAttackRelease(note, '8n', now);
      break;
    case 'guitar':
      guitarSynth.triggerAttackRelease(note, '8n', now);
      break;
    case 'synth':
      synthLead.triggerAttackRelease(note, '8n', now);
      break;
  }
};

export const initAudio = async () => {
  await Tone.start();
  Tone.Transport.bpm.value = 120;
};

export const startTransport = () => {
  Tone.Transport.start();
};

export const stopTransport = () => {
  Tone.Transport.stop();
};

export const setBpm = (bpm: number) => {
  Tone.Transport.bpm.value = bpm;
};
