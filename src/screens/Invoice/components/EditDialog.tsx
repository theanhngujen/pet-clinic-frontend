import { Checkbox, Form, Input } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { InvoiceLineResponse, InvoiceResponse } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { useLanguage } from "@/hooks/useLanguage";
import { saveInvoice } from "@/store/invoicesSlice";
import { displayVnd, readVnd } from "@/utils/numbers";
import { isBlocking, useTransferCheck } from "../useTransfer";
import { Totals } from "./Totals";
import { TransferNotice } from "./TransferNotice";

interface Props {
  invoice: InvoiceResponse;
  onOutdated: () => void;
  onDone: () => void;
  onClose: () => void;
}

interface Values {
  /** By the id of the line. */
  lines: Record<string, { isCharged: boolean; quantity: string }>;
  discount: string;
  discountReason: string;
}

const MAX_QUANTITY = 10_000;

/** Leaves lines out or brings them back, changes how much of a Medicine is charged, and gives a Manual Discount. */
export function EditDialog({ invoice, onOutdated, onDone, onClose }: Props) {
  const { t } = useTranslation();
  // The page may read the Invoice again meanwhile. With the version of then, an edit would undo one by a colleague.
  const [{ id, lines, manualDiscount, version }] = useState(invoice);
  // An edit cancels the Payment Link, and a transfer that is on its way would no longer pay the Invoice.
  const transfer = useTransferCheck(invoice);
  return (
    <ChangeDialog
      title={t("invoiceEdit.action")}
      submitLabel={t("invoiceEdit.save")}
      isRepeatable
      initialValues={{
        lines: Object.fromEntries(
          lines.map(({ id: lineId, quantity }) => [
            lineId,
            // The API does not keep how much a Medicine that is left out was charged before.
            { isCharged: quantity > 0, quantity: quantity > 0 ? String(quantity) : "" },
          ]),
        ),
        discount: manualDiscount ? String(manualDiscount.amount) : "",
        discountReason: manualDiscount?.reason ?? "",
      }}
      change={saveInvoice}
      toRequest={(values: Values) => ({
        id,
        lines: lines
          .map((line) => ({ id: line.id, quantity: quantityOf(line, values) }))
          .filter(({ quantity }) => quantity > 0),
        manualDiscount:
          values.discount.trim() === ""
            ? null
            : { amount: readVnd(values.discount), reason: values.discountReason.trim() },
        version,
      })}
      fieldOf={{ "discount-exceeds-subtotal": "discount" }}
      isBlocked={isBlocking(transfer)}
      onOutdated={onOutdated}
      onDone={onDone}
      onClose={() => {
        if (transfer.status === "blocked" && transfer.isOutdated) {
          onOutdated();
        }
        onClose();
      }}
    >
      <p className="mb-4 text-muted">{t("invoiceEdit.hint")}</p>
      {lines.map((line) => (
        <LineFields key={line.id} line={line} />
      ))}
      <Form.Item
        name="discount"
        label={t("invoiceEdit.discount")}
        extra={t("invoiceEdit.discountHint")}
        rules={[
          ({ getFieldsValue }) => ({
            validator: (_, typed: string) => {
              if (typed.trim() === "") {
                return Promise.resolve();
              }
              const amount = readVnd(typed);
              if (!(amount > 0)) {
                return Promise.reject(new Error(t("invoiceEdit.discountInvalid")));
              }
              return amount > subtotalOf(lines, getFieldsValue() as Values)
                ? Promise.reject(new Error(t("invoiceEdit.discountTooHigh")))
                : Promise.resolve();
            },
          }),
        ]}
      >
        <Input inputMode="numeric" autoComplete="off" suffix="₫" />
      </Form.Item>
      <Form.Item
        name="discountReason"
        label={t("invoiceEdit.reason")}
        dependencies={["discount"]}
        rules={[
          ({ getFieldValue }) => ({
            required: (getFieldValue("discount") as string).trim() !== "",
            whitespace: true,
            message: t("invoiceEdit.reasonRequired"),
          }),
        ]}
      >
        <Input.TextArea maxLength={500} autoSize={{ minRows: 2, maxRows: 5 }} />
      </Form.Item>
      <TotalsSoFar lines={lines} />
      <TransferNotice check={transfer} />
    </ChangeDialog>
  );
}

function LineFields({ line: { id, kind, name, unitPrice } }: { line: InvoiceLineResponse }) {
  const { t } = useTranslation();
  const language = useLanguage();
  const isCharged = Form.useWatch(["lines", id, "isCharged"], Form.useFormInstance()) as boolean;
  return (
    <div className="mb-3 flex flex-wrap items-start justify-between gap-x-4 border-b border-line pb-3">
      <Form.Item name={["lines", id, "isCharged"]} valuePropName="checked" className="mb-0!">
        <Checkbox>
          {name} · {displayVnd(unitPrice, language)}
        </Checkbox>
      </Form.Item>
      {kind === "MEDICINE" && (
        <Form.Item
          name={["lines", id, "quantity"]}
          className="mb-0! w-40"
          dependencies={[["lines", id, "isCharged"]]}
          rules={[
            {
              validator: (_, typed: string) =>
                isCharged && !isQuantity(typed)
                  ? Promise.reject(new Error(t("invoiceEdit.quantityInvalid")))
                  : Promise.resolve(),
            },
          ]}
        >
          <Input
            aria-label={t("invoiceEdit.quantityOf", { name })}
            inputMode="numeric"
            autoComplete="off"
            prefix="×"
            disabled={!isCharged}
          />
        </Form.Item>
      )}
    </div>
  );
}

/** What the Invoice would come to. A field that cannot be read yet counts as nothing. */
function TotalsSoFar({ lines }: { lines: InvoiceLineResponse[] }) {
  const values = Form.useWatch([], Form.useFormInstance<Values>()) as Values | undefined;
  if (!values) {
    return null;
  }
  const subtotal = subtotalOf(lines, values);
  const typed = readVnd(values.discount);
  const discount = typed <= subtotal ? typed : 0;
  return (
    <div className="mb-5 rounded-lg bg-canvas p-4">
      <Totals subtotal={subtotal} discount={discount} total={subtotal - discount} />
    </div>
  );
}

function isQuantity(typed: string): boolean {
  return /^\s*\d{1,5}\s*$/.test(typed) && Number(typed) >= 1 && Number(typed) <= MAX_QUANTITY;
}

/** How often the line is charged: 0 when it is left out, and once for a Service. */
function quantityOf({ id, kind }: InvoiceLineResponse, { lines }: Values): number {
  const { isCharged = false, quantity = "" } = lines[id] ?? {};
  if (!isCharged) {
    return 0;
  }
  if (kind === "SERVICE") {
    return 1;
  }
  return isQuantity(quantity) ? Number(quantity) : 0;
}

function subtotalOf(lines: InvoiceLineResponse[], values: Values): number {
  return lines.reduce((sum, line) => sum + quantityOf(line, values) * line.unitPrice, 0);
}
