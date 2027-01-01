import { useTranslation } from "react-i18next";
import { useLanguage } from "@/hooks/useLanguage";
import { displayVnd } from "@/utils/numbers";

interface Props {
  subtotal: number;
  /** None when it is 0. */
  discount: number;
  discountReason?: string | undefined;
  total: number;
}

export function Totals({ subtotal, discount, discountReason, total }: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  return (
    <dl className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-2">
      {discount > 0 && (
        <>
          <dt className="text-muted">{t("invoice.subtotal")}</dt>
          <dd className="text-end">{displayVnd(subtotal, language)}</dd>
          <dt className="break-words text-muted">
            {discountReason
              ? t("invoice.discountFor", { reason: discountReason })
              : t("invoice.discount")}
          </dt>
          <dd className="text-end">{displayVnd(-discount, language)}</dd>
        </>
      )}
      <dt className="font-semibold">{t("invoice.total")}</dt>
      <dd className="text-end text-lg font-bold">{displayVnd(total, language)}</dd>
    </dl>
  );
}
