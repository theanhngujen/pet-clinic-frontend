import { Button, Form, Input, type InputRef } from "antd";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { save, search } from "@/store/customerLookupActions";
import { phoneNumberChanged } from "@/store/customerLookupSlice";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { MAX_PHONE_NUMBER_LENGTH } from "@/utils/phoneNumber";
import { CreateCustomerForm } from "./components/CreateCustomerForm";
import { LookupResult } from "./components/LookupResult";

/** Finds a Customer of any Clinic by phone number, and creates one when nobody has the number yet. */
export function CustomerLookupPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isShown = useIsShown();
  const { phoneNumber, outcome, draft } = useAppSelector((state) => state.customerLookup);
  const [form] = Form.useForm<{ phoneNumber: string }>();
  const phoneInput = useRef<InputRef>(null);
  // The form that closes takes the focus with it, so the action of the result in its place gets the focus.
  const [cameFromForm, setCameFromForm] = useState(false);
  if (draft && !cameFromForm) {
    setCameFromForm(true);
  }
  const isInvalid = outcome.kind === "invalid";

  useEffect(() => {
    if (isInvalid) {
      form.setFields([{ name: "phoneNumber", errors: [t("lookup.phoneNumberInvalid")] }]);
    }
  }, [form, isInvalid, t]);

  useEffect(() => {
    if (isInvalid) {
      phoneInput.current?.focus();
    }
  }, [isInvalid]);

  async function create() {
    const customer = await dispatch(save());
    if (customer && isShown()) {
      void navigate(`/customers/${customer.id}`);
    }
  }

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{t("customers.title")}</h1>
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        scrollToFirstError={{ focus: true }}
        initialValues={{ phoneNumber }}
        onValuesChange={(_, values) => dispatch(phoneNumberChanged(values.phoneNumber))}
        onFinish={() => {
          setCameFromForm(false);
          void dispatch(search());
        }}
        className="mt-6 mb-6 grid max-w-2xl gap-x-3 sm:mb-0 sm:grid-cols-[minmax(0,1fr)_auto]"
      >
        <Form.Item
          name="phoneNumber"
          label={t("customers.phoneNumber")}
          validateTrigger="onSubmit"
          rules={[{ required: true, whitespace: true, message: t("lookup.phoneNumberRequired") }]}
        >
          <Input
            ref={phoneInput}
            type="tel"
            autoComplete="off"
            autoFocus={!draft}
            maxLength={MAX_PHONE_NUMBER_LENGTH}
            readOnly={draft !== null}
            variant={draft ? "filled" : "outlined"}
          />
        </Form.Item>
        <Button
          type="primary"
          htmlType="submit"
          className="sm:mt-[1.9rem]"
          loading={outcome.kind === "searching"}
          disabled={draft !== null}
        >
          {t("lookup.search")}
        </Button>
      </Form>
      {draft && (
        <CreateCustomerForm
          draft={draft}
          onSave={() => void create()}
          onSearchAgain={() => phoneInput.current?.focus()}
        />
      )}
      <div aria-live="polite" className="max-w-2xl">
        {!draft && (
          <LookupResult
            outcome={outcome}
            focusAction={cameFromForm}
            onRetry={() => {
              phoneInput.current?.focus();
              void dispatch(search());
            }}
          />
        )}
      </div>
    </>
  );
}

/** Tells whether the page is still on screen, for after an answer of the API. */
function useIsShown(): () => boolean {
  const shown = useRef(false);
  useEffect(() => {
    shown.current = true;
    return () => {
      shown.current = false;
    };
  }, []);
  return () => shown.current;
}
