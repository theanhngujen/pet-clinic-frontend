import { Button, Table } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { InvoiceResponse } from "@/api/generatedTypes";
import { Panel } from "@/components/Panel";
import { useLanguage } from "@/hooks/useLanguage";
import { displayVnd } from "@/utils/numbers";
import { useIsTransferring } from "../useTransfer";
import { EditDialog } from "./EditDialog";
import { Totals } from "./Totals";

interface Props {
  invoice: InvoiceResponse;
  onOutdated: () => void;
}

/** What the Invoice charges. It can be changed until it is paid. */
export function InvoiceLines({ invoice, onOutdated }: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  const [isEditing, setEditing] = useState(false);
  const isTransferring = useIsTransferring(invoice);
  const close = () => {
    setEditing(false);
  };
  const { lines, subtotal, manualDiscount, total } = invoice;
  return (
    <Panel
      title={t("invoice.lines")}
      actions={
        invoice.state === "UNPAID" &&
        lines.length > 0 && (
          <Button
            disabled={isTransferring}
            onClick={() => {
              setEditing(true);
            }}
          >
            {t("invoiceEdit.action")}
          </Button>
        )
      }
    >
      {lines.length === 0 ? (
        <p>{t("invoice.noLines")}</p>
      ) : (
        <Table
          rowKey="id"
          dataSource={lines}
          pagination={false}
          size="middle"
          scroll={{ x: true }}
          columns={[
            {
              title: t("invoice.name"),
              render: (_, { name, priceOverrideReason }) => (
                <>
                  {name}
                  {priceOverrideReason !== null && (
                    <p className="text-sm text-muted">
                      {t("invoice.overridden", { reason: priceOverrideReason })}
                    </p>
                  )}
                </>
              ),
            },
            {
              title: t("invoice.unitPrice"),
              align: "end",
              render: (_, { unitPrice }) => displayVnd(unitPrice, language),
            },
            { title: t("invoice.quantity"), align: "end", dataIndex: "quantity" },
            {
              title: t("invoice.amount"),
              align: "end",
              render: (_, { quantity, amount }) =>
                quantity === 0 ? (
                  <span className="text-muted">{t("invoice.leftOut")}</span>
                ) : (
                  displayVnd(amount, language)
                ),
            },
          ]}
        />
      )}
      <div className="mt-4 ml-auto max-w-sm">
        <Totals
          subtotal={subtotal}
          discount={manualDiscount?.amount ?? 0}
          discountReason={manualDiscount?.reason}
          total={total}
        />
      </div>
      {isEditing && (
        <EditDialog invoice={invoice} onOutdated={onOutdated} onDone={close} onClose={close} />
      )}
    </Panel>
  );
}
