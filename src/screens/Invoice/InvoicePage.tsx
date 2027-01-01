import { ReloadOutlined } from "@ant-design/icons";
import { Alert, Button } from "antd";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";
import { Loaded } from "@/components/Loaded";
import { useIsAtFrontDesk } from "@/hooks/useStaffMember";
import { InvoiceDetails } from "./components/InvoiceDetails";
import { InvoiceLines } from "./components/InvoiceLines";
import { Settlement } from "./components/Settlement";
import { useAwaitedInvoice } from "./useAwaitedInvoice";

/** The Invoice of the Visit in the address, which the front desk checks and settles. */
export function InvoicePage() {
  const { t } = useTranslation();
  return useIsAtFrontDesk() ? (
    <InvoiceOfVisit />
  ) : (
    <Alert type="warning" showIcon title={t("shell.denied", { page: t("invoice.title") })} />
  );
}

function InvoiceOfVisit() {
  const { t } = useTranslation();
  const { petId = "", visitId = "" } = useParams();
  const [invoice, isAwaited, reload] = useAwaitedInvoice(visitId);
  return (
    <>
      <Link to={`/pets/${petId}/visits/${visitId}`}>← {t("invoice.back")}</Link>
      <div className="mt-3 mb-6 flex max-w-4xl flex-wrap items-center gap-3">
        <h1 className="mr-auto text-3xl font-bold tracking-tight">{t("invoice.title")}</h1>
        <Button icon={<ReloadOutlined aria-hidden />} onClick={reload}>
          {t("day.reload")}
        </Button>
      </div>
      <div aria-live="polite" className="grid max-w-4xl gap-5">
        <Loaded
          loaded={invoice}
          loading={t(isAwaited ? "invoice.waiting" : "invoices.loading")}
          failed={t("invoices.failed")}
          missing={
            <Alert
              type="info"
              showIcon
              title={t("invoice.missing")}
              action={<Button onClick={reload}>{t("app.retry")}</Button>}
            />
          }
          onRetry={reload}
        >
          {(found) => (
            <>
              <InvoiceDetails invoice={found} />
              <InvoiceLines invoice={found} onOutdated={reload} />
              <Settlement invoice={found} onOutdated={reload} />
            </>
          )}
        </Loaded>
      </div>
    </>
  );
}
