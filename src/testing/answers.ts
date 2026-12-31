import { act } from "@testing-library/react";

/** An answer of the fake API that waits until the test lets it go. */
export function holdAnswers() {
  let release = (): void => undefined;
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  return { released, release };
}

/** Waits until the app has dealt with an answer that was let go and that leaves no trace on the screen. */
export async function arrived(): Promise<void> {
  await act(() => new Promise((resolve) => setTimeout(resolve, 100)));
}
