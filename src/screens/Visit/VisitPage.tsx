import { ReloadOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";
import { Loaded } from "@/components/Loaded";
import { useLoad } from "@/hooks/useLoad";
import { useIsAtFrontDesk, useStaffMember } from "@/hooks/useStaffMember";
import { loadVisitsOfPet } from "@/store/petProfileSlice";
import { MedicalRecord } from "./components/MedicalRecord";
import { ServicesPerformed } from "./components/ServicesPerformed";
import { VisitDetails } from "./components/VisitDetails";

/** One Visit of the Pet in the address. The API gives a Visit only among all those of its Pet. */
export function VisitPage() {
  const { t } = useTranslation();
  const { petId = "", visitId = "" } = useParams();
  const isAtFrontDesk = useIsAtFrontDesk();
  const { clinicId } = useStaffMember();
  const [visits, reload] = useLoad(loadVisitsOfPet, petId, (state) => state.petProfile.visits);
  const missing = <p>{t("visit.missing")}</p>;
  return (
    <>
      <Link to={`/pets/${petId}`}>← {t("visit.back")}</Link>
      <div className="mt-3 mb-6 flex max-w-4xl flex-wrap items-center gap-3">
        <h1 className="mr-auto text-3xl font-bold tracking-tight">{t("visit.title")}</h1>
        <Button icon={<ReloadOutlined aria-hidden />} onClick={reload}>
          {t("day.reload")}
        </Button>
      </div>
      <div aria-live="polite" className="grid max-w-4xl gap-5">
        <Loaded
          loaded={visits}
          loading={t("visit.loading")}
          failed={t("visit.failed")}
          missing={missing}
          onRetry={reload}
        >
          {(found) => {
            const visit = found.find(({ id }) => id === visitId);
            if (!visit) {
              return missing;
            }
            // Other Clinics only read what happened. The API keeps the Services and prices from them.
            const isOwn = isAtFrontDesk && visit.clinicId === clinicId;
            const isChangeable = isOwn && visit.state === "OPEN";
            return (
              <>
                <VisitDetails
                  visit={visit}
                  isChangeable={isChangeable}
                  hasInvoice={isOwn && visit.state === "COMPLETED"}
                  onOutdated={reload}
                />
                {isOwn && (
                  <ServicesPerformed
                    visit={visit}
                    isChangeable={isChangeable}
                    onOutdated={reload}
                  />
                )}
                <MedicalRecord record={visit.medicalRecord} />
              </>
            );
          }}
        </Loaded>
      </div>
    </>
  );
}
