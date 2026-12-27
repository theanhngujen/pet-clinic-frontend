import { useTranslation } from "react-i18next";
import { ApiErrorAlert } from "@/components/ApiErrorAlert";
import { Shell } from "@/layout/Shell";
import { StatusPage } from "@/layout/StatusPage";
import { SignInPage } from "@/screens/SignIn/SignInPage";
import { start, switchUser } from "@/store/signInActions";
import { useAppDispatch, useAppSelector } from "@/store/store";

/**
 * Shows the pages to a signed-in person only. The address stays as it is meanwhile, so the page that was asked for
 * opens once the person has signed in.
 */
export function SignInGate() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const signIn = useAppSelector((state) => state.signIn);
  switch (signIn.status) {
    case "starting":
      return <StatusPage loading={t("app.loading")} />;
    case "unreachable":
      return (
        <StatusPage>
          <ApiErrorAlert
            message={t("app.unreachable")}
            error={signIn.error}
            onRetry={() => void dispatch(start())}
          />
        </StatusPage>
      );
    case "signed-out":
      return <SignInPage ended={signIn.ended} />;
    case "signed-in":
      // Another person gets new pages, without the drafts of the one before.
      return <Shell key={signIn.staffMember.id} staffMember={signIn.staffMember} />;
    case "signing-out":
      return <StatusPage loading={t("switchUser.pending")} />;
    case "sign-out-failed":
      return (
        <StatusPage>
          <ApiErrorAlert
            message={t("switchUser.failed")}
            error={signIn.error}
            onRetry={() => void dispatch(switchUser())}
          />
        </StatusPage>
      );
  }
}
