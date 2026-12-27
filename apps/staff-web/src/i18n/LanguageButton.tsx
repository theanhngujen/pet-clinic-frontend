import { Button } from "antd";
import { useTranslation } from "react-i18next";
import { changeLanguage } from "./i18n";
import { useLanguage } from "./useLanguage";

export function LanguageButton() {
  const { t } = useTranslation();
  const other = useLanguage() === "vi" ? "en" : "vi";
  return (
    <Button
      type="text"
      lang={other}
      aria-label={t("language.switchLabel")}
      onClick={() => void changeLanguage(other)}
    >
      {t("language.switch")}
    </Button>
  );
}
