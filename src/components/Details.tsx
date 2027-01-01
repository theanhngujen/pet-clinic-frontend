import { Fragment, type ReactNode } from "react";

/** The details of a record, each with its label. One without a value is left out. */
export function Details({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return (
    <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
      {rows
        .filter(([, value]) => value !== null && value !== "")
        .map(([label, value]) => (
          <Fragment key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className="font-medium break-words">{value}</dd>
          </Fragment>
        ))}
    </dl>
  );
}
