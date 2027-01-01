import { Form, Input } from "antd";
import { useTranslation } from "react-i18next";

interface Props {
  label: string;
  autoFocus?: boolean;
}

/** Asks for the 15 digits that a scanner shows, as `number`. */
export function MicrochipNumberField({ label, autoFocus = false }: Props) {
  const { t } = useTranslation();
  return (
    <Form.Item
      name="number"
      label={label}
      validateTrigger="onSubmit"
      // A scanner may put spaces around the number, and people group the digits.
      normalize={(typed: string) => typed.replace(/\s/g, "")}
      rules={[{ required: true, pattern: /^[0-9]{15}$/, message: t("microchip.numberInvalid") }]}
    >
      <Input inputMode="numeric" autoComplete="off" autoFocus={autoFocus} />
    </Form.Item>
  );
}
