import { Alert } from "antd";
import { useTranslation } from "react-i18next";
import { useRefusal } from "@/hooks/useRefusal";
import type { TransferCheck } from "../useTransfer";

/** Says what a transfer means for the change that the dialog is for. */
export function TransferNotice({ check }: { check: TransferCheck }) {
  const { t } = useTranslation();
  const explain = useRefusal();
  return (
    <div aria-live="polite" className="mb-5 empty:hidden">
      {check.status === "checking" && <p className="text-muted">{t("transferCheck.checking")}</p>}
      {check.status === "unknown" && (
        <Alert type="warning" showIcon title={t("transferCheck.unknown")} />
      )}
      {(check.status === "warning" || check.status === "blocked") && (
        <Alert
          type="warning"
          showIcon
          title={
            check.error.code === "concurrent-modification"
              ? t("change.outdated")
              : explain(check.error)
          }
        />
      )}
    </div>
  );
}
