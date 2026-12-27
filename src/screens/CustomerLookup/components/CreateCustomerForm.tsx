import { Alert, Button, Form, Input } from "antd";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ApiErrorAlert } from "@/components/ApiErrorAlert";
import { recheck } from "@/store/customerLookupActions";
import {
  type CustomerDraft,
  draftCancelled,
  draftNameChanged,
  type DraftStep,
  numberChangeRequested,
} from "@/store/customerLookupSlice";
import { useAppDispatch } from "@/store/store";

const MAX_NAME_LENGTH = 200;

interface Props {
  draft: CustomerDraft;
  onSave: () => void;
  /** The form closed without a result, so the search field is where to go on. */
  onSearchAgain: () => void;
}

/** Creates a Customer for the number that was looked up last. */
export function CreateCustomerForm({ draft, onSave, onSearchAgain }: Props) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm<{ name: string; phoneNumber: string }>();
  const { step, invalidFields } = draft;
  const isPending = step.kind === "saving" || step.kind === "checking";

  useEffect(() => {
    form.setFields(
      invalidFields.map((name) => ({ name, errors: [t(`createCustomer.${name}Invalid`)] })),
    );
  }, [form, invalidFields, t]);

  return (
    <section
      aria-labelledby="create-customer"
      className="max-w-2xl rounded-lg border border-line bg-white p-5"
    >
      <h2 id="create-customer" className="mb-4 text-xl font-semibold">
        {t("createCustomer.title")}
      </h2>
      <Form
        form={form}
        name="create"
        layout="vertical"
        requiredMark={false}
        scrollToFirstError={{ focus: true }}
        initialValues={{ name: draft.name, phoneNumber: draft.phoneNumber }}
        onValuesChange={(_, values) => dispatch(draftNameChanged(values.name))}
        onFinish={onSave}
      >
        <div className="grid gap-x-3 sm:grid-cols-[minmax(0,1fr)_auto]">
          <Form.Item name="phoneNumber" label={t("customers.phoneNumber")}>
            <Input type="tel" readOnly variant="filled" />
          </Form.Item>
          <Button
            className="mb-6 sm:mt-[1.9rem] sm:mb-0"
            disabled={isPending}
            onClick={() => {
              dispatch(numberChangeRequested());
              onSearchAgain();
            }}
          >
            {t("createCustomer.changeNumber")}
          </Button>
        </div>
        <Form.Item
          name="name"
          label={t("customers.name")}
          validateTrigger="onSubmit"
          rules={[{ required: true, whitespace: true, message: t("createCustomer.nameRequired") }]}
        >
          <Input
            autoComplete="off"
            autoFocus
            maxLength={MAX_NAME_LENGTH}
            readOnly={step.kind !== "ready"}
            variant={step.kind === "ready" ? "outlined" : "filled"}
          />
        </Form.Item>
        <div aria-live="polite" className="mb-5 empty:hidden">
          <StepNotice step={step} />
        </div>
        <div className="flex justify-end gap-3">
          <Button
            disabled={isPending}
            onClick={() => {
              dispatch(draftCancelled());
              if (step.kind !== "ready") {
                onSearchAgain();
              }
            }}
          >
            {t("createCustomer.cancel")}
          </Button>
          {(step.kind === "ready" || step.kind === "saving") && (
            <Button
              type="primary"
              htmlType="submit"
              autoFocus={step.kind === "ready" && step.stillEmpty === true}
              loading={isPending}
              disabled={invalidFields.includes("phoneNumber")}
            >
              {t(step.kind === "saving" ? "createCustomer.saving" : "createCustomer.save")}
            </Button>
          )}
          {step.kind === "unchecked" && (
            <Button type="primary" autoFocus onClick={() => void dispatch(recheck(step.after))}>
              {t("createCustomer.recheck")}
            </Button>
          )}
        </div>
      </Form>
    </section>
  );
}

function StepNotice({ step }: { step: DraftStep }) {
  const { t } = useTranslation();
  switch (step.kind) {
    case "ready":
      if (step.refusal) {
        return <ApiErrorAlert message={t("createCustomer.refused")} error={step.refusal} />;
      }
      return step.stillEmpty ? (
        <Alert type="info" showIcon title={t("createCustomer.stillEmpty")} />
      ) : null;
    case "saving":
      return null;
    case "checking":
      return <p className="text-muted">{t("createCustomer.checking")}</p>;
    case "unchecked":
      return (
        <ApiErrorAlert
          message={t(step.checkFailed ? "createCustomer.checkFailed" : "createCustomer.unknown")}
          error={step.error}
        />
      );
  }
}
