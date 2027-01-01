import { Alert, Button, Modal, QRCode } from "antd";
import { useTranslation } from "react-i18next";
import type { InvoiceResponse } from "@/api/generatedTypes";
import { ApiErrorAlert } from "@/components/ApiErrorAlert";
import { useFocusReturn } from "@/hooks/useFocusReturn";
import { useLanguage } from "@/hooks/useLanguage";
import { useLoad } from "@/hooks/useLoad";
import { isExplained, useRefusal } from "@/hooks/useRefusal";
import { loadPaymentLink } from "@/store/invoicesSlice";
import { displayVnd } from "@/utils/numbers";

interface Props {
  /** The Invoice as the API last answered it, which alone tells whether the transfer has arrived. */
  invoice: InvoiceResponse;
  /** Whether the API could not be asked for the state of the Invoice just now. */
  isUnreachable: boolean;
  onClose: () => void;
}

/** Shows what the Customer pays with, until the API says that the Invoice is paid. */
export function TransferDialog({ invoice, isUnreachable, onClose }: Props) {
  const { t } = useTranslation();
  useFocusReturn();
  return (
    <Modal
      open
      title={t("transfer.action")}
      mask={{ closable: false }}
      closable={false}
      onCancel={onClose}
      footer={<Button onClick={onClose}>{t("transfer.close")}</Button>}
    >
      <div aria-live="polite" className="grid gap-4 py-4">
        {invoice.paymentMethod ? (
          <Alert type="success" showIcon title={t(`transfer.paidBy${invoice.paymentMethod}`)} />
        ) : (
          <>
            <OpenPaymentLink invoice={invoice} />
            {isUnreachable && <Alert type="warning" showIcon title={t("transfer.unreachable")} />}
          </>
        )}
      </div>
    </Modal>
  );
}

function OpenPaymentLink({ invoice: { id, version } }: { invoice: InvoiceResponse }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const explain = useRefusal();
  const [link, reload] = useLoad(
    loadPaymentLink,
    { id, version },
    (state) => state.invoices.paymentLink,
  );
  if (link.status === "failed") {
    return (
      <ApiErrorAlert
        message={isExplained(link.error.code) ? explain(link.error) : t("transfer.failed")}
        error={link.error}
        onRetry={reload}
      />
    );
  }
  if (link.status !== "done") {
    return <p className="text-muted">{t("transfer.loading")}</p>;
  }
  const { amount, qrCode, checkoutUrl } = link.data;
  return (
    <div className="grid justify-items-center gap-4 text-center">
      <div>
        <p className="text-muted">{t("transfer.amount")}</p>
        <p className="text-3xl font-bold">{displayVnd(amount, language)}</p>
      </div>
      <div role="img" aria-label={t("transfer.qrCode")}>
        <QRCode type="svg" value={qrCode} size={260} color="#000000" bgColor="#ffffff" />
      </div>
      <a href={checkoutUrl} target="_blank" rel="noreferrer" className="font-medium text-primary">
        {t("transfer.checkout")}
      </a>
      <p className="text-muted">{t("transfer.waiting")}</p>
    </div>
  );
}
