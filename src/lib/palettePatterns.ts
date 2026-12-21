/** The # a hex color may start with. */
export const HEX_PREFIX = /^#/;

/** A short hex color without its #, such as "f80". */
export const SHORT_HEX = /^[0-9a-f]{3}$/;

/** A full hex color without its #, such as "ff8800". */
export const FULL_HEX = /^[0-9a-f]{6}$/;
