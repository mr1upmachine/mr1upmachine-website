/** Where a "## Heading" starts, so splitting on it keeps each heading with what's under it. */
export const SECTION_START = /^(?=##\s)/m;

/** The same for a "### Heading". */
export const GROUP_START = /^(?=###\s)/m;

/** A "## Heading" or "### Heading" opening a text: captures its words. */
export const LEADING_HEADING = /^#{2,3}\s+(.+)/;

/** The blank lines between blocks of Markdown. */
export const BLANK_LINES = /\n\s*\n/;

/** A line of a "- ", "* ", "+ " or "1. " list: captures what's after the marker. */
export const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s+(.+)/;

/** A line break inside a list item, rather than before the next one. */
export const WRAPPED_LINE = /\n(?!\s*(?:[-*+]|\d+[.)])\s)\s*/g;

/** A Markdown link: captures its text. */
export const LINK = /\[([^\]]+)\]\([^)\s]+\)/g;

/** Text in *italics*, **bold** or ***both***: captures the asterisks, then the text. */
export const EMPHASIS = /(\*{1,3})(?=\S)(.+?)(?<=\S)\1/g;

/** A backslash that keeps punctuation from being read as Markdown: captures the punctuation. */
export const ESCAPED = /\\([\p{P}\p{S}])/gu;

/** Filler that stands in for a description nobody has written yet. */
export const PLACEHOLDER = /^\s*lorem ipsum\b/i;
