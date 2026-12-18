/** A character about twice as wide as a letter: an emoji, a flag, or Chinese, Japanese or Korean. */
export const WIDE =
  /[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

/** What a text can't have in it: |, which goes between texts, and runs of spaces. */
export const SEPARATORS = /[\s|]+/g;

/** A letter about half as wide again as the rest. */
export const BROAD = /^[MW@%]$/i;
