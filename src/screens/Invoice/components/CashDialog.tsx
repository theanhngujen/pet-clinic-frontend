import { Alert, Button, Modal } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { InvoiceResponse } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { useLanguage } from "@/hooks/useLanguage";
import { checkCashPayment, saveCashPayment } from "@/store/invoicesSlice";
import { displayVnd } from "@/utils/numbers";
import { isBlocking, useTransferCheck } from "../useTransfer";
import { TransferNotice } from "./TransferNotice";

interface Props {
  invoice: InvoiceResponse;
  onOutdated: () => void;
  onDone: () => void;
  onClose: () => void;
}

export function CashDialog({ invoice, onOutdated, onDone, onClose }: Props) {
  const { t } = useTranslation();
  const { id, visitId, total } = invoice;
  const amount = displayVnd(total, useLanguage());
  const transfer = useTransferCheck(invoice);
  const [isPaidByTransfer, setPaidByTransfer] = useState(false);
  if (isPaidByTransfer) {
    return (
      <Modal
        open
        title={t("cashPayment.action")}
        mask={{ closable: false }}
        closable={false}
        onCancel={onDone}
        footer={<Button onClick={onDone}>{t("transfer.close")}</Button>}
      >
        <Alert
          type="warning"
          showIcon
          role="alert"
          title={t("cashPayment.paidByTransfer")}
          className="my-4!"
        />
      </Modal>
    );
  }
  return (
    <ChangeDialog
      title={t("cashPayment.action")}
      submitLabel={t("cashPayment.received", { amount })}
      change={saveCashPayment}
      check={checkCashPayment}
      toRequest={() => ({ id, visitId, amount: total })}
      isBlocked={isBlocking(transfer)}
      onOutdated={onOutdated}
      onDone={({ paymentMethod }) => {
        // After a lost answer the Invoice may turn out to be paid, but not with this cash.
        if (paymentMethod === "BANK_TRANSFER") {
          setPaidByTransfer(true);
        } else {
          onDone();
        }
      }}
      onClose={() => {
        if (transfer.status === "blocked" && transfer.isOutdated) {
          onOutdated();
        }
        onClose();
      }}
    >
      <p className="text-muted">{t("cashPayment.amount")}</p>
      <p className="mb-4 text-3xl font-bold">{amount}</p>
      <Alert type="warning" showIcon title={t("cashPayment.warning")} className="mb-5!" />
      <TransferNotice check={transfer} />
    </ChangeDialog>
  );
}
