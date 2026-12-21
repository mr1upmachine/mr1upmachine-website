const FEEDBACK_MS = 1500;

/** Makes a button copy a text, and say for a moment whether it worked. Hovering shows what it copies. */
export const wireCopyButton = (button: HTMLButtonElement, textOf: () => string): void => {
  const label = button.textContent;
  button.addEventListener('mouseenter', () => (button.title = textOf()));
  button.addEventListener('click', async () => {
    const copied = await navigator.clipboard.writeText(textOf()).then(
      () => true,
      () => false
    );
    button.textContent = copied ? 'Copied!' : 'Copy failed';
    setTimeout(() => (button.textContent = label), FEEDBACK_MS);
  });
};
