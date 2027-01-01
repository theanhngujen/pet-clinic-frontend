import { Tag } from "antd";
import { useTranslation } from "react-i18next";
import type { InvoiceResponse } from "@/api/generatedTypes";

const COLOR = { UNPAID: "orange", PAID: "green", REFUNDED: "default" } as const;

export function InvoiceState({ state }: Pick<InvoiceResponse, "state">) {
  const { t } = useTranslation();
  return <Tag color={COLOR[state]}>{t(`invoice.${state}`)}</Tag>;
}
