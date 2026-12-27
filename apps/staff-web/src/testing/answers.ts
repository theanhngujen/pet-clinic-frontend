/** An answer of the fake API that waits until the test lets it go. */
export function holdAnswers() {
  let release = (): void => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { released, release };
}
