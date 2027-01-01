import { ReloadOutlined } from "@ant-design/icons";
import { Button, Segmented } from "antd";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router";
import type { VisitResponse } from "@/api/generatedTypes";
import { DayNavigation } from "@/components/DayNavigation";
import { Loaded } from "@/components/Loaded";
import { useDay } from "@/hooks/useDay";
import { useLoad } from "@/hooks/useLoad";
import { useOwnClinicId } from "@/hooks/useStaffMember";
import type { Loadable } from "@/store/loadable";
import { loadOpenVisits, loadVisitsOfDay } from "@/store/visitsSlice";
import { today } from "@/utils/dates";
import { VisitTable } from "./components/VisitTable";

/** The Visits of the Clinic: the open ones, or those that started on the day in the address. */
export function VisitsPage() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const view = params.has("date") ? "day" : "open";
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-3xl font-bold tracking-tight">{t("visits.title")}</h1>
        <Link to="/customers">{t("visits.findCustomer")}</Link>
      </div>
      <Segmented
        aria-label={t("visits.view")}
        className="mb-5!"
        value={view}
        options={[
          { value: "open", label: t("visits.atClinic") },
          { value: "day", label: t("visits.byDay") },
        ]}
        onChange={(chosen) => {
          setParams(chosen === "day" ? { date: today() } : {});
        }}
      />
      {view === "day" ? <VisitsOfDay /> : <OpenVisits />}
    </>
  );
}

function OpenVisits() {
  const { t } = useTranslation();
  const [visits, reload] = useLoad(loadOpenVisits, useOwnClinicId(), (state) => state.visits.open);
  return (
    <>
      <div className="mb-5">
        <Button icon={<ReloadOutlined aria-hidden />} onClick={reload}>
          {t("day.reload")}
        </Button>
      </div>
      <VisitList visits={visits} none={t("visits.noneOpen")} onRetry={reload} />
    </>
  );
}

function VisitsOfDay() {
  const { t } = useTranslation();
  const clinicId = useOwnClinicId();
  const [date, openDay] = useDay();
  const [visits, reload] = useLoad(
    loadVisitsOfDay,
    { clinicId, date },
    (state) => state.visits.day,
  );
  return (
    <>
      <DayNavigation date={date} onOpen={openDay} onReload={reload} />
      <VisitList visits={visits} none={t("visits.noneOnDay")} onRetry={reload} />
    </>
  );
}

interface ListProps {
  visits: Loadable<VisitResponse[]>;
  none: string;
  onRetry: () => void;
}

function VisitList({ visits, none, onRetry }: ListProps) {
  const { t } = useTranslation();
  return (
    <div aria-live="polite" className="rounded-lg border border-line bg-white p-5">
      <Loaded
        loaded={visits}
        loading={t("visits.loading")}
        failed={t("visits.failed")}
        onRetry={onRetry}
      >
        {(found) => (found.length === 0 ? <p>{none}</p> : <VisitTable visits={found} />)}
      </Loaded>
    </div>
  );
}
