import { type ReactNode, useId } from "react";

interface Props {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}

/** A titled part of a page, with what can be done there. */
export function Panel({ title, actions, children }: Props) {
  const id = useId();
  return (
    // In a grid, a wide table would otherwise stretch the page instead of scrolling.
    <section aria-labelledby={id} className="min-w-0 rounded-lg border border-line bg-white p-5">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h2 id={id} className="mr-auto text-xl font-semibold">
          {title}
        </h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
