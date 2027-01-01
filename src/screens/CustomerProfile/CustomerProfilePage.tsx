import { Alert } from "antd";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";
import { Loaded } from "@/components/Loaded";
import { useLoad } from "@/hooks/useLoad";
import { loadCustomer } from "@/store/customerProfileSlice";
import { useAppSelector } from "@/store/store";
import { ContactDetails } from "./components/ContactDetails";
import { PetsOfCustomer } from "./components/PetsOfCustomer";

/** What is known of the Customer in the address, and their Pets. */
export function CustomerProfilePage() {
  const { t } = useTranslation();
  const { id = "" } = useParams();
  const isNew = useAppSelector(
    ({ customerLookup: { outcome } }) =>
      outcome.kind === "match" && outcome.reason === "created" && outcome.customer.id === id,
  );
  const [customer, reload] = useLoad(loadCustomer, id, (state) => state.customerProfile.customer);
  return (
    <>
      <Link to="/customers">← {t("profile.back")}</Link>
      <h1 className="mt-3 mb-6 text-3xl font-bold tracking-tight">{t("profile.title")}</h1>
      <div aria-live="polite" className="grid max-w-4xl gap-5">
        {isNew && <Alert type="success" showIcon title={t("createCustomer.created")} />}
        <Loaded
          loaded={customer}
          loading={t("profile.loading")}
          failed={t("profile.failed")}
          missing={<p>{t("profile.missing")}</p>}
          onRetry={reload}
        >
          {(found) => (
            <>
              <ContactDetails customer={found} onOutdated={reload} />
              <PetsOfCustomer customerId={found.id} />
            </>
          )}
        </Loaded>
      </div>
    </>
  );
}
