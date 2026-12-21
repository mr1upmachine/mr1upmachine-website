import { MENTION } from './twitchPatterns';

export type Part = { type: 'text' | 'mention'; value: string };

export const twitchUrl = (username: string) => `https://www.twitch.tv/${username.toLowerCase()}`;

/** Such as "Jan 5 2025 14:05", in the given time zone or else the viewer's. */
export const formatDateTime = (iso: string, timeZone?: string) =>
  new Date(iso)
    .toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone,
    })
    .replaceAll(',', '');

/** A chat text split into plain text and the users it mentions. */
export const parseText = (text: string): Part[] =>
  text
    .split(MENTION)
    .filter((segment) => segment !== '')
    .map((segment) =>
      MENTION.test(segment)
        ? { type: 'mention', value: segment.slice(1) }
        : { type: 'text', value: segment }
    );
