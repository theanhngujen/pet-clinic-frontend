import { Alert, Button, Form, Modal } from "antd";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ApiError } from "@/api/apiError";
import { useChange } from "@/hooks/useChange";
import { isExplained, type RefusalCode, useRefusal } from "@/hooks/useRefusal";
import type { StartRequest } from "@/store/loadable";
import { ApiErrorAlert } from "./ApiErrorAlert";

interface Props<Values extends object, Arg, Result> {
  title: string;
  submitLabel: string;
  /** Marks a change that cannot be undone. */
  isDangerous?: boolean;
  initialValues?: Partial<Values>;
  /** The request to the API, and what it takes from the fields. */
  change: StartRequest<Result, Arg>;
  toRequest: (values: Values) => Arg;
  /** The fields that a refusal is about. The others are explained above the buttons. */
  fieldOf?: Partial<Record<RefusalCode, keyof Values & string>>;
  /**
   * Whether sending the same change again is safe when nobody knows if the API applied it. It is when the request
   * carries the version of the record.
   */
  isRepeatable?: boolean;
  /** Loads again what the page shows, since it may have changed. */
  onOutdated: () => void;
  onDone: (result: Result) => void;
  onClose: () => void;
  /** The fields. */
  children?: ReactNode;
}

type Failure = "refused" | "outdated" | "unknown";

/** Asks for the details of one change, sends it, and leads out of it when it fails. */
export function ChangeDialog<Values extends object, Arg, Result>({
  title,
  submitLabel,
  isDangerous = false,
  initialValues,
  change,
  toRequest,
  fieldOf = {},
  isRepeatable = false,
  onOutdated,
  onDone,
  onClose,
  children,
}: Props<Values, Arg, Result>) {
  const { t } = useTranslation();
  const [form] = Form.useForm<Values>();
  const { send, isPending, error } = useChange(change);
  const [isOnField, setOnField] = useState(false);
  useFocusReturn();

  const failure = error && failureOf(error);
  const mustReload = failure === "outdated" || (failure === "unknown" && !isRepeatable);
  const close = () => {
    // A refusal that is about no field is about the record, which is then not what the page shows.
    if (failure && !isOnField) {
      onOutdated();
    }
    onClose();
  };

  async function submit(values: Values) {
    const answer = await send(toRequest(values));
    if (!answer) {
      return;
    }
    if (!answer.error) {
      onDone(answer.result);
      return;
    }
    const errors = fieldErrorsOf(answer.error);
    setOnField(errors.length > 0);
    form.setFields(errors as unknown as Parameters<typeof form.setFields>[0]);
  }

  function fieldErrorsOf({ code, invalidFields }: ApiError) {
    const field = isExplained(code) && fieldOf[code];
    if (field) {
      return [{ name: field, errors: [t(`refusal.${code}`)] }];
    }
    const shown = Object.keys(form.getFieldsValue(true) as object);
    return invalidFields
      .filter((name) => shown.includes(name))
      .map((name) => ({ name, errors: [t("change.fieldInvalid")] }));
  }

  return (
    <Modal
      open
      title={title}
      footer={null}
      closable={!isPending}
      keyboard={!isPending}
      mask={{ closable: false }}
      onCancel={close}
    >
      <Form
        form={form}
        name="change"
        layout="vertical"
        requiredMark={false}
        scrollToFirstError={{ focus: true }}
        initialValues={initialValues}
        onFinish={(values) => void submit(values)}
        className="mt-4"
      >
        {children}
        <div aria-live="polite" className="mb-5 empty:hidden">
          {error && failure && !isOnField && <Explanation error={error} failure={failure} />}
        </div>
        <div className="flex justify-end gap-3">
          {mustReload ? (
            <Button type="primary" autoFocus onClick={close}>
              {t("change.reload")}
            </Button>
          ) : (
            <>
              <Button disabled={isPending} onClick={close}>
                {t("change.cancel")}
              </Button>
              <Button type="primary" htmlType="submit" danger={isDangerous} loading={isPending}>
                {submitLabel}
              </Button>
            </>
          )}
        </div>
      </Form>
    </Modal>
  );
}

function Explanation({ error, failure }: { error: ApiError; failure: Failure }) {
  const { t } = useTranslation();
  const explain = useRefusal();
  switch (failure) {
    case "outdated":
      return <Alert type="warning" showIcon title={t("change.outdated")} />;
    case "unknown":
      return <ApiErrorAlert message={t("change.unknown")} error={error} />;
    case "refused":
      return isExplained(error.code) ? (
        <Alert type="error" showIcon title={explain(error)} />
      ) : (
        <ApiErrorAlert message={explain(error)} error={error} />
      );
  }
}

function failureOf({ status, code }: ApiError): Failure {
  if (code === "concurrent-modification") {
    return "outdated";
  }
  return isExplained(code) || (status !== null && status >= 400 && status < 500)
    ? "refused"
    : "unknown";
}

/** Gives the focus back to the control that opened the dialog, unless something else took it. */
function useFocusReturn(): void {
  const [opener] = useState(() => document.activeElement);
  useEffect(
    () => () => {
      if (document.activeElement === document.body && opener instanceof HTMLElement) {
        opener.focus();
      }
    },
    [opener],
  );
}
