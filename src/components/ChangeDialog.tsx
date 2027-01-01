import { Alert, Button, Form, Modal } from "antd";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ApiError } from "@/api/apiError";
import { useChange } from "@/hooks/useChange";
import { useFocusReturn } from "@/hooks/useFocusReturn";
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
  /**
   * Finds out whether the API applied a change whose answer got lost, for one that must not be sent twice. Gives the
   * result, or null when it did not.
   */
  check?: StartRequest<Result | null, Arg>;
  /** Whether the change must not be sent now. The fields say why. */
  isBlocked?: boolean;
  /** The refusals after which the value of their field can no longer be chosen, so it is emptied. */
  emptiesField?: RefusalCode[];
  /** Called after a refusal, for fields that must offer other values then. */
  onRefused?: (error: ApiError) => void;
  /** Loads again what the page shows, since it may have changed. */
  onOutdated: () => void;
  onDone: (result: Result) => void;
  onClose: () => void;
  /** The fields. */
  children?: ReactNode;
}

/** Stands in for a check that a dialog does without. */
const noCheck = (): never => {
  throw new Error("This change has no check");
};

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
  check,
  isBlocked = false,
  emptiesField = [],
  onRefused,
  onOutdated,
  onDone,
  onClose,
  children,
}: Props<Values, Arg, Result>) {
  const { t } = useTranslation();
  const [form] = Form.useForm<Values>();
  const { send, isPending, error } = useChange(change);
  const checking = useChange(check ?? noCheck);
  /** What was sent when the answer got lost. */
  const [unanswered, setUnanswered] = useState<Arg>();
  const [isNotApplied, setNotApplied] = useState(false);
  const [isOnField, setOnField] = useState(false);
  useFocusReturn();

  const failure = error && !isNotApplied ? failureOf(error) : undefined;
  const mustCheck = failure === "unknown" && check !== undefined;
  const mustReload = failure === "outdated" || (failure === "unknown" && !isRepeatable && !check);
  const close = () => {
    // A refusal that is about no field is about the record, which is then not what the page shows.
    if (failure && !isOnField) {
      onOutdated();
    }
    onClose();
  };

  async function submit(values: Values) {
    // A form can be submitted without its button, such as with Enter in its only text field.
    if (isBlocked || mustCheck || mustReload) {
      return;
    }
    const request = toRequest(values);
    setNotApplied(false);
    const answer = await send(request);
    if (!answer) {
      return;
    }
    if (!answer.error) {
      onDone(answer.result);
      return;
    }
    const errors = fieldErrorsOf(answer.error);
    setOnField(errors.length > 0);
    setUnanswered(() => request);
    if (failureOf(answer.error) === "refused") {
      onRefused?.(answer.error);
    }
    form.setFields(errors as unknown as Parameters<typeof form.setFields>[0]);
  }

  async function checkAgain(request: Arg) {
    const answer = await checking.send(request);
    if (!answer || answer.error) {
      return;
    }
    if (answer.result === null) {
      setNotApplied(true);
    } else {
      onDone(answer.result);
    }
  }

  function fieldErrorsOf({ code, invalidFields }: ApiError) {
    const field = isExplained(code) && fieldOf[code];
    if (field) {
      const errors = [t(`refusal.${code}`)];
      return [
        emptiesField.includes(code)
          ? { name: field, errors, value: undefined }
          : { name: field, errors },
      ];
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
      closable={!isPending && !checking.isPending}
      keyboard={!isPending && !checking.isPending}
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
          {error && failure && !isOnField && (
            <Explanation error={checking.error ?? error} failure={failure} />
          )}
          {isNotApplied && <Alert type="info" showIcon title={t("change.notApplied")} />}
        </div>
        <div className="flex justify-end gap-3">
          {mustReload ? (
            <Button type="primary" autoFocus onClick={close}>
              {t("change.reload")}
            </Button>
          ) : (
            <>
              <Button disabled={isPending || checking.isPending} onClick={close}>
                {t("change.cancel")}
              </Button>
              {mustCheck ? (
                <Button
                  type="primary"
                  autoFocus
                  loading={checking.isPending}
                  onClick={() => void checkAgain(unanswered as Arg)}
                >
                  {t("change.check")}
                </Button>
              ) : (
                <Button
                  type="primary"
                  htmlType="submit"
                  danger={isDangerous}
                  disabled={isBlocked}
                  loading={isPending}
                >
                  {submitLabel}
                </Button>
              )}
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
