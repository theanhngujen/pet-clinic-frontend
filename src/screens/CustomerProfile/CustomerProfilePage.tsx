import { Alert } from "antd";
import { useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";
import type { CustomerResponse } from "@/api/generatedTypes";
import { ApiErrorAlert } from "@/components/ApiErrorAlert";
import { loadCustomer } from "@/store/customerProfileSlice";
import { loadedFor } from "@/store/loadable";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { displayPhoneNumber } from "@/utils/phoneNumber";

/** What is known of the Customer in the address, to read only. */
export function CustomerProfilePage() {
  const { t } = useTranslation();
  const { id = "" } = useParams();
  const isNew = useAppSelector(
    ({ customerLookup: { outcome } }) =>
      outcome.kind === "match" && outcome.reason === "created" && outcome.customer.id === id,
  );
  return (
    <>
      <Link to="/customers">← {t("profile.back")}</Link>
      <h1 className="mt-3 mb-6 text-3xl font-bold tracking-tight">{t("profile.title")}</h1>
      <div aria-live="polite" className="grid max-w-2xl gap-5">
        {isNew && <Alert type="success" showIcon title={t("createCustomer.created")} />}
        <Profile id={id} />
      </div>
    </>
  );
}

function Profile({ id }: { id: string }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const customer = useAppSelector((state) => loadedFor(state.customerProfile.customer, id));
  const load = useCallback(() => void dispatch(loadCustomer(id)), [dispatch, id]);
  useEffect(load, [load]);

  if (customer.status === "done") {
    return <Details customer={customer.data} />;
  }
  if (customer.status !== "failed") {
    return <p className="text-muted">{t("profile.loading")}</p>;
  }
  const { error } = customer;
  // An address with something else than an id has no Customer either.
  if (error.status === 404 || error.status === 400) {
    return <p>{t("profile.missing")}</p>;
  }
  return <ApiErrorAlert message={t("profile.failed")} error={error} onRetry={load} />;
}

function Details({ customer }: { customer: CustomerResponse }) {
  const { t } = useTranslation();
  const { name, phoneNumber, email, address } = customer;
  return (
    <dl className="grid gap-x-6 gap-y-4 rounded-lg border border-line bg-white p-5 sm:grid-cols-[9rem_minmax(0,1fr)]">
      <Detail label={t("customers.name")} value={name ?? t("customers.noName")} />
      <Detail label={t("customers.phoneNumber")} value={displayPhoneNumber(phoneNumber)} />
      {email && <Detail label={t("customers.email")} value={email} />}
      {address && <Detail label={t("customers.address")} value={address} />}
    </dl>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium break-words">{value}</dd>
    </>
  );
}
