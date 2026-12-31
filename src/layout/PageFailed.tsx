import { Alert, Button } from "antd";
import { useTranslation } from "react-i18next";

/**
 * Stands in for a page that broke or could not be downloaded, which happens to a tab that was open while a new version
 * of the app replaced the files.
 */
export function PageFailed() {
  const { t } = useTranslation();
  return (
    <main className="mx-auto max-w-2xl p-8">
      <Alert
        type="error"
        showIcon
        title={t("pageFailed.message")}
        action={
          <Button
            onClick={() => {
              window.location.reload();
            }}
          >
            {t("pageFailed.reload")}
          </Button>
        }
      />
    </main>
  );
}
