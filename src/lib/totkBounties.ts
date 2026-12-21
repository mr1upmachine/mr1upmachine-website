import {
  faCamera,
  faVihara,
  faSeedling,
  faMountain,
  faBucket,
  faShieldHalved,
  faUtensils,
  faCircle,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import { LIGHTROOT_SUFFIX, PRISTINE_SUFFIX } from './totkPatterns';

export type BountyTicket = {
  id: number;
  type: string;
  text: string;
  user: string;
  source: 'chat' | 'roll';
  postedAt: string;
};

export type BountyItem = { id: number; type: string; text: string; done: boolean };

export type BountySnapshot = {
  updatedAt: string;
  types: { type: string; label: string; plural: string }[];
  board: BountyTicket[];
  queue: BountyTicket[];
  items: BountyItem[];
};

// Display style per bounty type. Unknown types fall back to DEFAULT_STYLE.
// image: file in public/totk-icons (invert: flip white icons to dark for the white cards);
// icon: FontAwesome fallback when there's no image.
type TypeStyle = { icon: IconDefinition; color: string; image?: string; invert?: boolean };

const TYPE_STYLES: Record<string, TypeStyle> = {
  photo: { icon: faCamera, color: '#65a30d', image: '/totk-icons/photo.png' },
  shrine: { icon: faVihara, color: '#0284c7', image: '/totk-icons/shrine.png' },
  lightroot: { icon: faSeedling, color: '#ca8a04', image: '/totk-icons/lightroot.png' },
  cave: { icon: faMountain, color: '#92400e', image: '/totk-icons/cave.png' },
  well: { icon: faBucket, color: '#475569', image: '/totk-icons/well.png' },
  armor: { icon: faShieldHalved, color: '#7e22ce', image: '/totk-icons/armor.png', invert: true },
  recipe: { icon: faUtensils, color: '#ea580c', image: '/totk-icons/recipe.png', invert: true },
};

const DEFAULT_STYLE: TypeStyle = {
  icon: faCircle,
  color: '#0f766e',
};

export const typeStyle = (type: string): TypeStyle =>
  Object.hasOwn(TYPE_STYLES, type) ? TYPE_STYLES[type] : DEFAULT_STYLE;

// Object map layer to search for each type. Types left out have nothing placed on the map
// (armor sits in chests, recipes are cooked), so they only get a wiki link.
const MAP_LAYERS: Record<string, 'Surface' | 'Depths'> = {
  photo: 'Surface',
  shrine: 'Surface',
  lightroot: 'Depths',
  cave: 'Surface',
  well: 'Surface',
};

// "Traveler's Sword (Pristine)" -> "Traveler's Sword"
const baseName = (text: string) => text.replace(PRISTINE_SUFFIX, '');

export const wikiUrl = (text: string) =>
  `https://www.zeldadungeon.net/wiki/Special:Search?search=${encodeURIComponent(baseName(text))}&go=Go`;

export const mapUrl = (type: string, text: string) => {
  if (!Object.hasOwn(MAP_LAYERS, type)) return undefined;
  const layer = MAP_LAYERS[type];
  // Lightroots are found by their name alone ("Gadohsi"), everything else by the full name
  const query = type === 'lightroot' ? text.replace(LIGHTROOT_SUFFIX, '') : baseName(text);
  return `https://objmap-totk.zeldamods.org/#/map/z3,0,0,${layer}?q=${encodeURIComponent(query)}`;
};

export interface BountyFilter {
  /** Lowercase text to look for. */
  query: string;
  type: string;
  /** "open", "done", or anything else for both. */
  status: string;
}

const STATUS_WORDS: Record<string, string> = { open: 'remaining', done: 'completed' };

/** Whether a bounty passes the filters. An empty filter lets everything through. */
export const matchesFilter = (
  item: { type: string; done: boolean; searchText: string },
  { query, type, status }: BountyFilter
): boolean =>
  (!type || item.type === type) &&
  (!Object.hasOwn(STATUS_WORDS, status) || (status === 'done') === item.done) &&
  item.searchText.includes(query);

/** Such as "12 remaining". */
export const countText = (count: number, status: string): string =>
  `${count} ${Object.hasOwn(STATUS_WORDS, status) ? STATUS_WORDS[status] : 'total'}`;

/** Whole percent, and 0 of nothing. */
export const percent = (done: number, total: number): number =>
  total === 0 ? 0 : Math.round((done / total) * 100);
