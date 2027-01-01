import { Alert } from "antd";
import { useTranslation } from "react-i18next";
import type { InvoiceResponse } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { useLanguage } from "@/hooks/useLanguage";
import { checkCashPayment, saveCashPayment } from "@/store/invoicesSlice";
import { displayVnd } from "@/utils/numbers";

interface Props {
  invoice: InvoiceResponse;
  onOutdated: () => void;
  onDone: () => void;
  onClose: () => void;
}

export function CashDialog({ invoice: { id, visitId, total }, ...outcome }: Props) {
  const { t } = useTranslation();
  const amount = displayVnd(total, useLanguage());
  return (
    <ChangeDialog
      title={t("cashPayment.action")}
      submitLabel={t("cashPayment.received", { amount })}
      change={saveCashPayment}
      check={checkCashPayment}
      toRequest={() => ({ id, visitId, amount: total })}
      {...outcome}
    >
      <p className="text-muted">{t("cashPayment.amount")}</p>
      <p className="mb-4 text-3xl font-bold">{amount}</p>
      <Alert type="warning" showIcon title={t("cashPayment.warning")} className="mb-5!" />
    </ChangeDialog>
  );
}
