import { Form, Input } from "antd";
import { useTranslation } from "react-i18next";
import type { VisitResponse } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { useLanguage } from "@/hooks/useLanguage";
import { saveWeight } from "@/store/visitsSlice";
import { decimalText, readDecimal } from "@/utils/numbers";

interface Props {
  visit: VisitResponse;
  onOutdated: () => void;
  onDone: () => void;
  onClose: () => void;
}

/** Up to 999.99 kg, as the API stores it. */
const WEIGHT = /^\s*\d{1,3}([.,]\d{1,2})?\s*$/;

export function WeightDialog({ visit: { id, weightKg, version }, ...outcome }: Props) {
  const { t } = useTranslation();
  const language = useLanguage();
  return (
    <ChangeDialog
      title={t(weightKg === null ? "visit.recordWeight" : "visit.correctWeight")}
      submitLabel={t("visit.save")}
      isRepeatable
      initialValues={{ weightKg: weightKg === null ? "" : decimalText(weightKg, language) }}
      change={saveWeight}
      toRequest={(values: { weightKg: string }) => ({
        id,
        weightKg: readDecimal(values.weightKg),
        version,
      })}
      {...outcome}
    >
      <Form.Item
        name="weightKg"
        label={t("visit.weightKg")}
        extra={t("visit.weightHint")}
        rules={[
          {
            validator: (_, typed: string) =>
              WEIGHT.test(typed) && readDecimal(typed) > 0
                ? Promise.resolve()
                : Promise.reject(new Error(t("visit.weightInvalid"))),
          },
        ]}
      >
        <Input autoFocus inputMode="decimal" autoComplete="off" suffix="kg" />
      </Form.Item>
    </ChangeDialog>
  );
}
