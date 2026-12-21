const FEEDBACK_MS = 1500;

/** What a button says and shows after a copy: its words, and a mark for a button that's only an icon. */
export const copyFeedback = (copied: boolean): { said: string; mark: string } =>
  copied ? { said: 'Copied!', mark: '\u2713' } : { said: 'Copy failed', mark: '\u2717' };

/** What hovering shows: the text it copies, after the name of a button that's only an icon. */
export const copyTitle = (name: string | null, text: string): string =>
  name === null ? text : `${name}: ${text}`;

/**
 * Makes a button copy a text, and say for a moment whether it worked. Hovering shows what it copies.
 * A button that's only an icon, named by its aria-label, shows a mark and says it in that name.
 */
export const wireCopyButton = (button: HTMLButtonElement, textOf: () => string): void => {
  const content = [...button.childNodes];
  const name = button.getAttribute('aria-label');
  button.addEventListener('mouseenter', () => (button.title = copyTitle(name, textOf())));
  button.addEventListener('click', async () => {
    const { said, mark } = copyFeedback(
      await navigator.clipboard.writeText(textOf()).then(
        () => true,
        () => false
      )
    );
    button.replaceChildren(name === null ? said : mark);
    if (name !== null) button.setAttribute('aria-label', said);
    setTimeout(() => {
      button.replaceChildren(...content);
      if (name !== null) button.setAttribute('aria-label', name);
    }, FEEDBACK_MS);
  });
};
