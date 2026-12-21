export type SortKey = 'newest' | 'oldest' | 'text' | 'user';

export interface Sortable {
  /** When it was added, in milliseconds. */
  time: number;
  username: string;
  text: string;
}

type Compare = (a: Sortable, b: Sortable) => number;

// Case-insensitive, ignores leading punctuation like quote marks, sorts "2" before "10"
const collator = new Intl.Collator(undefined, {
  sensitivity: 'base',
  ignorePunctuation: true,
  numeric: true,
});

const newest: Compare = (a, b) => b.time - a.time;

const byField =
  (field: 'text' | 'username'): Compare =>
  (a, b) =>
    collator.compare(a[field], b[field]) || newest(a, b);

const COMPARE: Record<SortKey, Compare> = {
  newest,
  oldest: (a, b) => a.time - b.time,
  text: byField('text'),
  user: byField('username'),
};

const isSortKey = (key: string): key is SortKey => Object.hasOwn(COMPARE, key);

/** Sorted copy; an unknown key sorts newest first. */
export const sortEntries = <T extends Sortable>(entries: readonly T[], key: string): T[] =>
  entries.toSorted(COMPARE[isSortKey(key) ? key : 'newest']);

const counted = (count: number) => `${count} ${count === 1 ? 'entry' : 'entries'}`;

/** Such as "12 entries", or "3 of 12 entries" when a search hides some. */
export const countText = (visible: number, total: number, searching: boolean): string =>
  searching ? `${visible} of ${counted(total)}` : counted(total);
