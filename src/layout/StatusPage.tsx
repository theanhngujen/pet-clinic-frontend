import { Spin } from "antd";
import type { ReactNode } from "react";
import { Brand } from "@/components/Brand";

interface Props {
  /** What the app is waiting for. */
  loading?: string;
  children?: ReactNode;
}

/** The whole window while nobody's pages are shown. */
export function StatusPage({ loading, children }: Props) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="px-6 py-4">
        <Brand />
      </header>
      <main className="mx-auto w-full max-w-xl px-6 pt-[12vh]">
        {loading && (
          <div role="status" className="flex items-center gap-3 text-muted">
            <Spin size="small" />
            {loading}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
