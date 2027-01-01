import { Button } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { InvoiceResponse } from "@/api/generatedTypes";
import { Panel } from "@/components/Panel";
import { loadedFor } from "@/store/loadable";
import { useAppSelector } from "@/store/store";
import { useInvoicePolling } from "../useInvoicePolling";
import { CashDialog } from "./CashDialog";
import { RefundDialog } from "./RefundDialog";
import { TransferDialog } from "./TransferDialog";

interface Props {
  invoice: InvoiceResponse;
  onOutdated: () => void;
}

/** Takes the payment of an Unpaid Invoice, and refunds a paid one. */
export function Settlement({ invoice, onOutdated }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState<"cash" | "transfer" | "refund">();
  const { id, visitId, state, total, version } = invoice;
  // The money is on its way then, so the Customer would pay twice with cash.
  const isTransferring = useAppSelector(({ invoices }) => {
    const link = loadedFor(invoices.paymentLink, { id, version });
    return link.status === "failed" && link.error.code === "bank-transfer-in-progress";
  });
  const isUnreachable = useInvoicePolling(
    visitId,
    state === "UNPAID" && (open === "transfer" || isTransferring),
  );
  const close = () => {
    setOpen(undefined);
  };
  const outcome = { invoice, onOutdated, onDone: close, onClose: close };
  return (
    <>
      {state === "UNPAID" && (
        <Panel title={t("invoice.payment")}>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="primary"
              disabled={isTransferring}
              onClick={() => {
                setOpen("cash");
              }}
            >
              {t("cashPayment.action")}
            </Button>
            <Button
              disabled={total === 0}
              onClick={() => {
                setOpen("transfer");
              }}
            >
              {t("transfer.action")}
            </Button>
            {total === 0 && <p className="text-sm text-muted">{t("invoice.nothingToTransfer")}</p>}
            {isTransferring && (
              <p className="text-sm text-muted">{t("invoice.transferInProgress")}</p>
            )}
          </div>
        </Panel>
      )}
      {state === "PAID" && (
        <div>
          <Button
            danger
            onClick={() => {
              setOpen("refund");
            }}
          >
            {t("refund.action")}
          </Button>
        </div>
      )}
      {open === "cash" && <CashDialog {...outcome} />}
      {open === "transfer" && (
        <TransferDialog invoice={invoice} isUnreachable={isUnreachable} onClose={close} />
      )}
      {open === "refund" && <RefundDialog {...outcome} />}
    </>
  );
}
