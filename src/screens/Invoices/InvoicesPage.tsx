import { useTranslation } from "react-i18next";
import { DayNavigation } from "@/components/DayNavigation";
import { Loaded } from "@/components/Loaded";
import { Panel } from "@/components/Panel";
import { useDay } from "@/hooks/useDay";
import { useLoad } from "@/hooks/useLoad";
import { useOwnClinicId } from "@/hooks/useStaffMember";
import { loadInvoicesOfDay } from "@/store/invoicesSlice";
import { InvoiceTable } from "./components/InvoiceTable";
import { Revenue } from "./components/Revenue";

/** The Invoices of the Clinic that were paid or refunded on the day in the address, with its Revenue. */
export function InvoicesPage() {
  const { t } = useTranslation();
  const clinicId = useOwnClinicId();
  const [date, openDay] = useDay();
  const [invoices, reload] = useLoad(
    loadInvoicesOfDay,
    { clinicId, date },
    (state) => state.invoices.day,
  );
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{t("invoices.title")}</h1>
      <p className="mt-2 mb-6 text-muted">{t("invoices.hint")}</p>
      <DayNavigation date={date} onOpen={openDay} onReload={reload} />
      <div aria-live="polite" className="grid gap-5">
        <Loaded
          loaded={invoices}
          loading={t("invoices.loading")}
          failed={t("invoices.failed")}
          onRetry={reload}
        >
          {(found) => (
            <>
              <Revenue date={date} invoices={found} />
              <Panel title={t("invoices.list")}>
                {found.length === 0 ? (
                  <p>{t("invoices.none")}</p>
                ) : (
                  <InvoiceTable date={date} invoices={found} />
                )}
              </Panel>
            </>
          )}
        </Loaded>
      </div>
    </>
  );
}
