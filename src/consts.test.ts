import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ALL_COMMANDS,
  HEADER_LINKS,
  MOD_COMMANDS,
  SUB_COMMANDS,
  TTS_VOICES,
  ttsVoiceSrc,
  VIP_COMMANDS,
} from './consts';

const COMMANDS = [...ALL_COMMANDS, ...SUB_COMMANDS, ...VIP_COMMANDS, ...MOD_COMMANDS];
const names = COMMANDS.flatMap(({ command }) => command);
const pageExists = (path: string) => existsSync(`src/pages${path === '/' ? '' : path}/index.astro`);

describe('commands', () => {
  it('are each listed once', () => {
    expect(names).toEqual([...new Set(names)]);
  });

  it.each(names)('!%s is written without its "!"', (name) => {
    expect(name).not.toMatch(/^!|\s/);
  });

  it.each([...new Set(COMMANDS.flatMap(({ url }) => url ?? []))])('%s is a page', (url) => {
    expect(pageExists(url)).toBe(true);
  });
});

describe('header links', () => {
  it.each(HEADER_LINKS)('$label goes to a page', ({ href }) => {
    expect(pageExists(href)).toBe(true);
  });
});

describe('text to speech voices', () => {
  it.each(TTS_VOICES)('$name has a sample', ({ name }) => {
    expect(existsSync(`public${ttsVoiceSrc(name)}`)).toBe(true);
  });
});
