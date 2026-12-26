import { useTranslation } from "react-i18next";

/** The place of Customer lookup, which docs/ui/customer-lookup.md describes. */
export function CustomersPage() {
  const { t } = useTranslation();
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{t("customers.title")}</h1>
      <p className="mt-4 text-muted">{t("customers.comingSoon")}</p>
    </>
  );
}
