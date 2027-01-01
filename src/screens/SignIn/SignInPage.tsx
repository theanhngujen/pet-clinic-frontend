import { Alert, Button, Form, Input } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { ApiError } from "@/api/apiError";
import type { StaffSignInRequest } from "@/api/generatedTypes";
import { ApiErrorAlert } from "@/components/ApiErrorAlert";
import { Brand } from "@/components/Brand";
import { LanguageButton } from "@/components/LanguageButton";
import { signIn } from "@/store/signInActions";
import { useAppDispatch } from "@/store/store";

/** @param ended whether the Sign-In that this person was using is over. */
export function SignInPage({ ended }: { ended: boolean }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const [form] = Form.useForm<StaffSignInRequest>();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<ApiError>();

  async function submit(credentials: StaffSignInRequest) {
    if (pending) {
      return;
    }
    setPending(true);
    setError(undefined);
    const refusal = await dispatch(signIn(credentials));
    setPending(false);
    setError(refusal);
    if (refusal?.code === "invalid-credentials") {
      form.setFieldValue("password", "");
      form.focusField("password");
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-6 py-4">
        <Brand />
        <LanguageButton />
      </header>
      <main className="mx-auto w-full max-w-sm px-6 pt-[12vh] pb-12">
        <h1 className="mb-6 text-3xl font-bold tracking-tight">{t("signIn.title")}</h1>
        <div className="mb-5 empty:hidden">
          <SignInNotice ended={ended && !pending} error={error} />
        </div>
        <Form
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={(credentials) => void submit(credentials)}
        >
          <Form.Item
            name="username"
            label={t("signIn.username")}
            rules={[{ required: true, whitespace: true, message: t("signIn.usernameRequired") }]}
          >
            <Input autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus />
          </Form.Item>
          <Form.Item
            name="password"
            label={t("signIn.password")}
            rules={[{ required: true, whitespace: true, message: t("signIn.passwordRequired") }]}
          >
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={pending} className="mt-2">
            {pending ? t("signIn.pending") : t("signIn.submit")}
          </Button>
        </Form>
      </main>
    </div>
  );
}

function SignInNotice({ ended, error }: { ended: boolean; error: ApiError | undefined }) {
  const { t } = useTranslation();
  if (error?.code === "invalid-credentials") {
    return <Alert type="error" showIcon title={t("signIn.invalidCredentials")} />;
  }
  if (error) {
    return <ApiErrorAlert message={t("signIn.failed")} error={error} />;
  }
  return ended ? <Alert type="info" showIcon title={t("signIn.ended")} /> : null;
}
