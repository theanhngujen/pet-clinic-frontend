import { Button } from "antd";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import type { CustomerResponse } from "@/api/generatedTypes";
import { ApiErrorAlert } from "@/components/ApiErrorAlert";
import { useStaffMember } from "@/hooks/useStaffMember";
import { draftOpened, type LookupOutcome, type MatchReason } from "@/store/customerLookupSlice";
import { useAppDispatch } from "@/store/store";
import { displayPhoneNumber } from "@/utils/phoneNumber";

interface Props {
  outcome: LookupOutcome;
  /** Whether the action of the result gets the focus. */
  focusAction: boolean;
  onRetry: () => void;
}

export function LookupResult({ outcome, focusAction, onRetry }: Props) {
  const { t } = useTranslation();
  switch (outcome.kind) {
    case "none":
    case "invalid":
      return null;
    case "searching":
      return <p className="text-muted">{t("lookup.searching")}</p>;
    case "failed":
      return <ApiErrorAlert message={t("lookup.failed")} error={outcome.error} onRetry={onRetry} />;
    case "empty":
      return <EmptyResult focusAction={focusAction} />;
    case "match":
      return (
        <Match customer={outcome.customer} reason={outcome.reason} focusAction={focusAction} />
      );
  }
}

const RESULT =
  "flex flex-wrap items-center gap-x-6 gap-y-3 rounded-lg border border-line bg-white p-5";

function EmptyResult({ focusAction }: { focusAction: boolean }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { role } = useStaffMember();
  return (
    <section aria-label={t("lookup.result")} className={RESULT}>
      <p className="mr-auto">{t("lookup.empty")}</p>
      {role === "CUSTOMER_SERVICE_STAFF" && (
        <Button autoFocus={focusAction} onClick={() => dispatch(draftOpened())}>
          {t("createCustomer.title")}
        </Button>
      )}
    </section>
  );
}

interface MatchProps {
  customer: CustomerResponse;
  reason: MatchReason;
  focusAction: boolean;
}

function Match({ customer, reason, focusAction }: MatchProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  return (
    <section aria-label={t("lookup.result")}>
      {(reason === "duplicate" || reason === "recovered") && (
        <p className="mb-3">{t(`lookup.${reason}`)}</p>
      )}
      <div className={RESULT}>
        <p className="mr-auto min-w-0">
          <strong className="block break-words">{customer.name ?? t("customers.noName")}</strong>
          <span className="text-muted">{displayPhoneNumber(customer.phoneNumber)}</span>
        </p>
        <Button autoFocus={focusAction} onClick={() => void navigate(`/customers/${customer.id}`)}>
          {t("lookup.openProfile")}
        </Button>
      </div>
    </section>
  );
}
