import { Alert, Form, Input, Radio } from "antd";
import { useTranslation } from "react-i18next";
import type { InvoiceResponse, RefundRequest } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { useLanguage } from "@/hooks/useLanguage";
import { checkRefund, saveRefund } from "@/store/invoicesSlice";
import { displayVnd } from "@/utils/numbers";

interface Props {
  invoice: InvoiceResponse;
  onOutdated: () => void;
  onDone: () => void;
  onClose: () => void;
}

export function RefundDialog({ invoice: { id, visitId, total }, ...outcome }: Props) {
  const { t } = useTranslation();
  const amount = displayVnd(total, useLanguage());
  return (
    <ChangeDialog
      title={t("refund.action")}
      submitLabel={t("refund.action")}
      isDangerous
      initialValues={{ reason: "" }}
      change={saveRefund}
      check={checkRefund}
      toRequest={({ reason, method }: RefundRequest) => ({
        id,
        visitId,
        reason: reason.trim(),
        method,
      })}
      {...outcome}
    >
      <Alert
        type="warning"
        showIcon
        title={t("refund.warning", { amount })}
        description={t("refund.hint")}
        className="mb-5!"
      />
      <Form.Item
        name="reason"
        label={t("refund.reason")}
        rules={[{ required: true, whitespace: true, message: t("refund.reasonRequired") }]}
      >
        <Input.TextArea autoFocus maxLength={500} autoSize={{ minRows: 2, maxRows: 5 }} />
      </Form.Item>
      <Form.Item
        name="method"
        label={t("refund.method")}
        rules={[{ required: true, message: t("refund.methodRequired") }]}
      >
        <Radio.Group
          options={[
            { value: "CASH", label: t("paymentMethod.CASH") },
            { value: "BANK_TRANSFER", label: t("paymentMethod.BANK_TRANSFER") },
          ]}
        />
      </Form.Item>
    </ChangeDialog>
  );
}
