import { useTranslation } from "react-i18next";
import type { InvoiceResponse } from "@/api/generatedTypes";
import { Panel } from "@/components/Panel";
import { useLanguage } from "@/hooks/useLanguage";
import { displayVnd } from "@/utils/numbers";
import { revenueOn } from "@/utils/revenue";

/** What the Clinic received on this day less what it refunded. */
export function Revenue({ date, invoices }: { date: string; invoices: InvoiceResponse[] }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const { CASH, BANK_TRANSFER } = revenueOn(date, invoices);
  const rows: [string, number][] = [
    [t("paymentMethod.CASH"), CASH],
    [t("paymentMethod.BANK_TRANSFER"), BANK_TRANSFER],
    [t("invoices.total"), CASH + BANK_TRANSFER],
  ];
  return (
    <Panel title={t("invoices.revenue")}>
      <dl className="flex flex-wrap gap-x-12 gap-y-4">
        {rows.map(([label, amount]) => (
          <div key={label}>
            <dt className="text-muted">{label}</dt>
            <dd className="text-2xl font-bold">{displayVnd(amount, language)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-muted">{t("invoices.revenueHint")}</p>
    </Panel>
  );
}
