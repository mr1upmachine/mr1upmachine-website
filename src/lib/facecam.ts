// What the facecam overlay editor copies, and how its preview breaks lines. STYLES and fitLines are the
// same as the overlay's (stream-engine: examples/facecam/scripts/lib/facecam.ts): change both together.
import { BROAD, SEPARATORS, WIDE } from './facecamPatterns';

export interface Slot {
  key: string;
  label: string;
  /** The most characters it takes. */
  max: number;
  required?: boolean;
  maxLines: number;
  /** How many letters fit across its box on one line as tall as the box, on a 16:9 camera. */
  shape: number;
  /** What the editor starts with. */
  example: string;
}

export interface Style {
  key: string;
  label: string;
  slots: readonly Slot[];
}

export interface Fitted {
  text: string;
  lines: number;
  /** The longest line, in letters. */
  width: number;
}

export type Texts = Readonly<Record<string, string>>;

export const STYLES: readonly Style[] = [
  {
    key: 'meme',
    label: 'Meme text',
    slots: [
      {
        key: 'top',
        label: 'Top text',
        max: 60,
        maxLines: 3,
        shape: 10,
        example: 'One more try',
      },
      {
        key: 'bottom',
        label: 'Bottom text',
        max: 60,
        maxLines: 3,
        shape: 10,
        example: 'Three hours later',
      },
    ],
  },
  {
    key: 'wanted',
    label: 'Wanted poster',
    slots: [
      {
        key: 'crime',
        label: 'Crime',
        max: 60,
        required: true,
        maxLines: 2,
        shape: 24,
        example: 'Crimes against Koroks',
      },
      {
        key: 'reward',
        label: 'Reward',
        max: 20,
        maxLines: 1,
        shape: 29,
        example: '$5,000 reward',
      },
    ],
  },
];

/** Characters as they're seen: an emoji made of several counts as one. */
const characters = (text: string): string[] =>
  Array.from(new Intl.Segmenter().segment(text), (s) => s.segment);

const widthOf = (character: string): number =>
  WIDE.test(character) ? 2 : BROAD.test(character) ? 1.5 : 1;

/** How wide a text is, in letters. */
const letters = (text: string): number => characters(text).reduce((sum, c) => sum + widthOf(c), 0);

/** Broken at spaces into lines of up to `width` letters. */
const wrap = (text: string, width: number): string[] =>
  text.split(' ').reduce<string[]>((lines, word) => {
    const last = lines.at(-1);
    return last !== undefined && letters(`${last} ${word}`) <= width
      ? [...lines.slice(0, -1), `${last} ${word}`]
      : [...lines, word];
  }, []);

const measured = (lines: readonly string[]): Fitted => ({
  text: lines.join('\n'),
  lines: lines.length,
  width: Math.max(1, ...lines.map(letters)),
});

/** How big it can be drawn: held back by its longest line, or by how many there are. */
const sizeIn = (fitted: Fitted, shape: number): number =>
  Math.min(shape / fitted.width, 1 / fitted.lines);

/** The line breaks that show a text biggest; of those the same size, the most even. */
export const fitLines = (text: string, { maxLines, shape }: Slot): Fitted =>
  Array.from({ length: Math.ceil(letters(text)) }, (_, i) => measured(wrap(text, i + 1)))
    .filter((fitted) => fitted.lines <= maxLines)
    .reduce(
      (best, next) => (sizeIn(next, shape) > sizeIn(best, shape) ? next : best),
      measured([text])
    );

/** What can be typed in a slot: one line without |, which goes between the texts, up to its most characters. */
export const cleanText = (text: string, { max }: Slot): string =>
  characters(text.replace(SEPARATORS, ' ').trim()).slice(0, max).join('').trim();

/** The redeem's text, such as "wanted tax fraud | $5". The command is the same after !setfacecam. */
export const argsText = (style: Style, texts: Texts): string => {
  const typed = style.slots.map((slot) => texts[slot.key] ?? '');
  const used = typed.slice(0, typed.findLastIndex((text) => text !== '') + 1);
  return `${style.key} ${used.join(' | ')}`;
};

/** Why it can't be copied yet, or "" when it can. */
export const problemWith = (style: Style, texts: Texts): string => {
  const missing = style.slots.find((slot) => slot.required && !texts[slot.key]);
  if (missing) return `${missing.label} is missing`;
  return style.slots.some((slot) => texts[slot.key]) ? '' : 'Type some text first';
};
