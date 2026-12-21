import { describe, expect, it } from 'vitest';
import { LIGHTROOT_SUFFIX, PRISTINE_SUFFIX } from './totkPatterns';

describe('PRISTINE_SUFFIX', () => {
  it.each([
    ["Traveler's Sword (Pristine)", "Traveler's Sword"],
    ['Royal Bow (pristine)', 'Royal Bow'],
    ['Royal Bow(Pristine)', 'Royal Bow'],
    ['Royal Bow', 'Royal Bow'],
    ['(Pristine) Royal Bow', '(Pristine) Royal Bow'],
    ['Royal Bow (Decayed)', 'Royal Bow (Decayed)'],
  ])('%j without it is %j', (text, without) => {
    expect(text.replace(PRISTINE_SUFFIX, '')).toBe(without);
  });
});

describe('LIGHTROOT_SUFFIX', () => {
  it.each([
    ['Gadohsi Lightroot', 'Gadohsi'],
    ['Gadohsi lightroot', 'Gadohsi'],
    ['Gadohsi', 'Gadohsi'],
    ['Lightroot', 'Lightroot'],
    ['Lightroot Cave', 'Lightroot Cave'],
  ])('%j without it is %j', (text, without) => {
    expect(text.replace(LIGHTROOT_SUFFIX, '')).toBe(without);
  });
});
