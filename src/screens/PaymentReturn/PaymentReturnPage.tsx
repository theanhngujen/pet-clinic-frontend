import { useTranslation } from "react-i18next";
import { LanguageButton } from "@/components/LanguageButton";
import { StatusPage } from "@/layout/StatusPage";

/**
 * Where PayOS leads everyone who paid or gave up, for every Payment Link. What PayOS adds to the address proves
 * nothing, so the page neither reads nor shows it (ADR 0002).
 */
export function PaymentReturnPage() {
  const { t } = useTranslation();
  return (
    <StatusPage>
      <h1 className="text-3xl font-bold tracking-tight">{t("paymentReturn.title")}</h1>
      <p className="mt-4">{t("paymentReturn.app")}</p>
      <p className="mt-3">{t("paymentReturn.counter")}</p>
      <p className="mt-3 mb-6">{t("paymentReturn.close")}</p>
      <LanguageButton />
    </StatusPage>
  );
}
