/* Background music: which track is playing and which notes it plays on every sixteenth. */
import { MUSIC } from './data/music.ts';
import { floor, max, random } from './util.ts';
import type { Foe, PlaceId, Track, Voice } from './types.ts';

/* A track runs for at least this many seconds, after that the next one follows at the end of its melody.
   That makes around a minute and a half per track, so all five fit into one workday once */
export const TRACK_TIME = 80;
/* The music runs a fifth faster during a boss */
const BOSS = 5 / 6;
/* Sixteenths of silence between two tracks */
const GAP = 4;

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACCIDENTALS: Record<string, number> = { '#': 1, b: -1 };

/* "C#4" → number of the note, 69 is A4 at 440 Hz */
export function pitch(name: string) {
  const [, letter, accidental, octave] = name.match(/^([A-G])([#b]?)(\d)$/) as string[];
  return 12 * (+octave! + 1) + SEMITONES[letter!]! + (ACCIDENTALS[accidental!] || 0);
}
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);

/* "C5:4 -:2" → notes with start and length in sixteenths */
export function readBar(text: string) {
  let at = 0;
  return text.split(' ').map((part) => {
    const [name, length] = part.split(':') as [string, string];
    const note = { at, length: +length, n: name === '-' ? null : pitch(name) };
    at += note.length;
    return note;
  });
}

interface Prepared {
  chords: number[][];
  lines: (NonNullable<Track['lines']>[number] & { bars: ReturnType<typeof readBar>[] })[];
}
const prepared = new Map<Track, Prepared>();
function prepare(track: Track) {
  if (!prepared.has(track))
    prepared.set(track, {
      chords: track.chords.map((c) => c.split(' ').map(pitch)),
      lines: (track.lines || []).map((line) => ({ ...line, bars: line.notes.map(readBar) })),
    });
  return prepared.get(track)!;
}

const barLength = (track: Track) => track.bar || 16;
/* Sixteenths until all voices start over */
export const trackLength = (track: Track) =>
  barLength(track) *
  max(track.chords.length, ...(track.lines || []).map((line) => line.notes.length));

type Drum = 'kick' | 'snare' | 'hat' | 'bell';
const DRUMS: Record<Drum, Sound> = {
  kick: { f: 130, to: 45, v: 0.2, d: 0.13, type: 'sine' },
  snare: { v: 0.06, d: 0.1, type: 'noise', above: 1500 },
  hat: { v: 0.035, d: 0.04, type: 'noise', above: 7000 },
  bell: { f: 830, v: 0.012, d: 0.07, type: 'square' },
};

/* A tone or a noise. f, to: frequency at the start and end, above: only for noises, what is let through */
export interface Sound extends Omit<Voice, 'type'> {
  f?: number;
  to?: number;
  type?: OscillatorType | 'noise';
  above?: number;
}

/* All notes that start on the sixteenth `beat` */
export function notesAt(track: Track, beat: number) {
  const { chords, lines } = prepare(track);
  const { bass, hits, arp, drums } = track;
  const b = beat % barLength(track),
    bar = floor(beat / barLength(track)),
    [root, ...chord] = chords[bar % chords.length] as [number, ...number[]],
    notes: Sound[] = [],
    volume = track.volume || 1;
  const add = (n: number, { v, d, type = 'triangle', soft = 0 }: Voice) =>
    notes.push({ f: hz(n), v: v * volume, d, type, soft });
  if (bass && b in bass.at) add(root + bass.at[b]!, bass);
  if (hits?.at.includes(b)) for (const n of chord) add(n, hits);
  if (arp?.at.includes(b) && (!arp.odd || bar % 2))
    add(chord[beat % chord.length]! + (arp.up || 0), arp);
  for (const line of lines) {
    const note = line.bars[bar % line.bars.length]!.find((x) => x.at === b);
    if (note?.n) add(note.n, { ...line, d: note.length * track.step });
  }
  for (const k in DRUMS)
    if (drums?.[k as Drum]?.includes(b))
      notes.push({ ...DRUMS[k as Drum], v: DRUMS[k as Drum].v * drums.v * volume });
  return notes;
}

/* All tracks in random order. The one played last does not come first again. */
export function shuffle(tracks: Track[], last?: Track) {
  const order = [...tracks];
  for (let i = order.length - 1; i > 0; i--) {
    const k = floor(random() * (i + 1));
    [order[i], order[k]] = [order[k]!, order[i]!];
  }
  if (order[0] === last) order.push(order.shift()!);
  return order;
}

/* Music of a run: all tracks of the floor shuffled, then reshuffled from the start.
   next() returns the notes of the next sixteenth, how much later they come (swing) and how long it lasts. */
export function playlist(place: PlaceId, first?: Track | false) {
  let queue = first ? [first] : shuffle(MUSIC[place]),
    beat = 0,
    time = 0;
  return {
    get track() {
      return queue[0]!;
    },
    next(boss: Foe | null) {
      const [track] = queue as [Track];
      const notes = notesAt(track, beat);
      const pace = track.step * (boss ? BOSS : 1);
      const late = beat % 4 === 2 ? (track.swing || 0) * pace : 0;
      let wait = pace;
      time += pace;
      beat++;
      if (time >= TRACK_TIME && beat % trackLength(track) === 0) {
        queue.shift();
        if (!queue.length) queue = shuffle(MUSIC[place], track);
        beat = time = 0;
        wait += GAP * pace;
      }
      return { notes, late, wait };
    },
  };
}

const noises = new WeakMap<AudioContext, AudioBuffer>();
function noise(context: AudioContext) {
  if (!noises.has(context)) {
    const buffer = context.createBuffer(1, context.sampleRate / 4, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
    noises.set(context, buffer);
  }
  return noises.get(context)!;
}

/* Plays a note or a noise, also for the sound effects in src/sound.ts */
export function playNote(
  context: AudioContext,
  out: AudioNode,
  t: number,
  { f, to = f, v, d, type = 'triangle', soft = 0, above }: Sound,
) {
  const a = context.createGain();
  /* Without this, the first moment would sometimes be at full volume and crackle */
  a.gain.value = 0;
  let source: AudioScheduledSourceNode;
  if (type === 'noise') {
    const player = context.createBufferSource();
    player.buffer = noise(context);
    source = player;
    const filter = context.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = above!;
    source.connect(filter).connect(a);
  } else {
    const oscillator = context.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(f!, t);
    if (to !== f) oscillator.frequency.exponentialRampToValueAtTime(to!, t + d);
    source = oscillator;
    source.connect(a);
  }
  if (soft) {
    a.gain.setValueAtTime(0.0008, t);
    a.gain.exponentialRampToValueAtTime(v, t + soft);
  } else a.gain.setValueAtTime(v, t);
  a.gain.exponentialRampToValueAtTime(0.0008, t + d);
  a.connect(out);
  source.start(t);
  source.stop(t + d);
}
