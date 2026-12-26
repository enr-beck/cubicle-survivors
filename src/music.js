/* Hintergrundmusik: welches Stück läuft und welche Töne es zu jedem Sechzehntel spielt. */
import { MUSIC } from './data/music.js';
import { floor, max, random } from './util.js';

/* So viele Sekunden läuft ein Stück mindestens, danach kommt am Ende seiner Melodie das nächste.
   Das ergibt rund anderthalb Minuten je Stück, alle fünf passen also einmal in einen Arbeitstag */
export const TRACK_TIME = 80;
/* Beim Boss läuft die Musik um ein Fünftel schneller */
const BOSS = 5 / 6;
/* Sechzehntel Pause zwischen zwei Stücken */
const GAP = 4;

const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACCIDENTALS = { '#': 1, b: -1 };

/* „C#4“ → Nummer des Tons, 69 ist das eingestrichene A mit 440 Hz */
export function pitch(name) {
  const [, letter, accidental, octave] = name.match(/^([A-G])([#b]?)(\d)$/);
  return 12 * (+octave + 1) + SEMITONES[letter] + (ACCIDENTALS[accidental] || 0);
}
const hz = (n) => 440 * 2 ** ((n - 69) / 12);

/* „C5:4 -:2“ → Töne mit Beginn und Länge in Sechzehnteln */
export function readBar(text) {
  let at = 0;
  return text.split(' ').map((part) => {
    const [name, length] = part.split(':');
    const note = { at, length: +length, n: name === '-' ? null : pitch(name) };
    at += note.length;
    return note;
  });
}

const prepared = new Map();
function prepare(track) {
  if (!prepared.has(track))
    prepared.set(track, {
      chords: track.chords.map((c) => c.split(' ').map(pitch)),
      lines: (track.lines || []).map((line) => ({ ...line, bars: line.notes.map(readBar) })),
    });
  return prepared.get(track);
}

const barLength = (track) => track.bar || 16;
/* Sechzehntel, bis alle Stimmen wieder von vorn beginnen */
export const trackLength = (track) =>
  barLength(track) *
  max(track.chords.length, ...(track.lines || []).map((line) => line.notes.length));

const DRUMS = {
  kick: { f: 130, to: 45, v: 0.2, d: 0.13, type: 'sine' },
  snare: { v: 0.06, d: 0.1, type: 'noise', above: 1500 },
  hat: { v: 0.035, d: 0.04, type: 'noise', above: 7000 },
  bell: { f: 830, v: 0.012, d: 0.07, type: 'square' },
};

/* Alle Töne, die beim Sechzehntel `beat` beginnen */
export function notesAt(track, beat) {
  const { chords, lines } = prepare(track);
  const { bass, hits, arp, drums } = track;
  const b = beat % barLength(track),
    bar = floor(beat / barLength(track)),
    [root, ...chord] = chords[bar % chords.length],
    notes = [],
    volume = track.volume || 1;
  const add = (n, { v, d, type = 'triangle', soft = 0 }) =>
    notes.push({ f: hz(n), v: v * volume, d, type, soft });
  if (bass && b in bass.at) add(root + bass.at[b], bass);
  if (hits?.at.includes(b)) for (const n of chord) add(n, hits);
  if (arp?.at.includes(b) && (!arp.odd || bar % 2))
    add(chord[beat % chord.length] + (arp.up || 0), arp);
  for (const line of lines) {
    const note = line.bars[bar % line.bars.length].find((x) => x.at === b);
    if (note?.n) add(note.n, { ...line, d: note.length * track.step });
  }
  for (const k in DRUMS)
    if (drums?.[k]?.includes(b)) notes.push({ ...DRUMS[k], v: DRUMS[k].v * drums.v * volume });
  return notes;
}

/* Alle Stücke in zufälliger Reihenfolge. Das zuletzt gespielte kommt nicht noch einmal an den Anfang. */
export function shuffle(tracks, last) {
  const order = [...tracks];
  for (let i = order.length - 1; i > 0; i--) {
    const k = floor(random() * (i + 1));
    [order[i], order[k]] = [order[k], order[i]];
  }
  if (order[0] === last) order.push(order.shift());
  return order;
}

/* Musik einer Runde: alle Stücke des Stockwerks gemischt, danach neu gemischt von vorn.
   next() liefert die Töne des nächsten Sechzehntels, wie viel später sie kommen (swing) und wie lange es dauert. */
export function playlist(place, first) {
  let queue = first ? [first] : shuffle(MUSIC[place]),
    beat = 0,
    time = 0;
  return {
    get track() {
      return queue[0];
    },
    next(boss) {
      const [track] = queue;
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

const noises = new WeakMap();
function noise(context) {
  if (!noises.has(context)) {
    const buffer = context.createBuffer(1, context.sampleRate / 4, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = random() * 2 - 1;
    noises.set(context, buffer);
  }
  return noises.get(context);
}

/* Spielt einen Ton oder ein Rauschen, auch für die Geräusche in src/sound.js */
export function playNote(context, out, t, { f, to = f, v, d, type = 'triangle', soft = 0, above }) {
  const a = context.createGain();
  /* Ohne das wäre der erste Moment manchmal voll aufgedreht und knackt */
  a.gain.value = 0;
  let source;
  if (type === 'noise') {
    source = context.createBufferSource();
    source.buffer = noise(context);
    const filter = context.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = above;
    source.connect(filter).connect(a);
  } else {
    source = context.createOscillator();
    source.type = type;
    source.frequency.setValueAtTime(f, t);
    if (to !== f) source.frequency.exponentialRampToValueAtTime(to, t + d);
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
