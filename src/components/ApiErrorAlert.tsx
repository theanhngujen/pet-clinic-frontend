import { Alert, Button } from "antd";
import { useTranslation } from "react-i18next";
import type { ApiError } from "@/api/apiError";

interface Props {
  message: string;
  error: ApiError;
  onRetry?: () => void;
}

/** Tells what did not work, with the code that finds the failed request in the logs of the backend. */
export function ApiErrorAlert({ message, error, onRetry }: Props) {
  const { t } = useTranslation();
  const { correlationId } = error;
  return (
    <Alert
      type="error"
      showIcon
      title={message}
      description={correlationId && t("app.supportCode", { correlationId })}
      action={onRetry && <Button onClick={onRetry}>{t("app.retry")}</Button>}
    />
  );
}
