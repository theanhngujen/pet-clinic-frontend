import { LeftOutlined, ReloadOutlined, RightOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useSearchParams } from "react-router";
import { DayPicker } from "@/components/DateField";
import { Loaded } from "@/components/Loaded";
import { useLoad } from "@/hooks/useLoad";
import { useOwnClinicId } from "@/hooks/useStaffMember";
import { loadAppointments } from "@/store/appointmentsSlice";
import { daysAfter, fromIsoDate, isIsoDate, toIsoDate, today } from "@/utils/dates";
import { AppointmentTable } from "./components/AppointmentTable";
import { CancelDialog } from "./components/CancelDialog";
import { CheckInDialog } from "./components/CheckInDialog";
import type { Action } from "./components/AppointmentTable";

/** The Appointments of the Clinic on one day, which stands in the address. */
export function AppointmentsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const clinicId = useOwnClinicId();
  const [params, setParams] = useSearchParams();
  const asked = params.get("date") ?? "";
  const date = isIsoDate(asked) ? asked : today();
  const [day, reload] = useLoad(
    loadAppointments,
    { clinicId, date },
    (state) => state.appointments.day,
  );
  const [action, setAction] = useState<Action>();
  const open = (next: string) => {
    setParams({ date: next });
  };
  const close = () => {
    setAction(undefined);
  };
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-3xl font-bold tracking-tight">{t("appointments.title")}</h1>
        <Link to="/customers">{t("appointments.findCustomer")}</Link>
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Button
          icon={<LeftOutlined />}
          aria-label={t("appointments.previousDay")}
          onClick={() => {
            open(daysAfter(date, -1));
          }}
        />
        <DayPicker
          aria-label={t("appointments.day")}
          allowClear={false}
          // There is a button for today beside it.
          showNow={false}
          value={fromIsoDate(date)}
          onChange={(chosen) => {
            if (chosen) {
              open(toIsoDate(chosen as ReturnType<typeof fromIsoDate>));
            }
          }}
        />
        <Button
          icon={<RightOutlined />}
          aria-label={t("appointments.nextDay")}
          onClick={() => {
            open(daysAfter(date, 1));
          }}
        />
        <Button
          disabled={date === today()}
          onClick={() => {
            open(today());
          }}
        >
          {t("appointments.today")}
        </Button>
        <Button icon={<ReloadOutlined aria-hidden />} onClick={reload}>
          {t("appointments.reload")}
        </Button>
      </div>
      <div aria-live="polite" className="rounded-lg border border-line bg-white p-5">
        <Loaded
          loaded={day}
          loading={t("appointments.loading")}
          failed={t("appointments.failed")}
          onRetry={reload}
        >
          {(appointments) =>
            appointments.length === 0 ? (
              <p>{t("appointments.none")}</p>
            ) : (
              <AppointmentTable appointments={appointments} onAction={setAction} />
            )
          }
        </Loaded>
      </div>
      {action?.kind === "cancel" && (
        <CancelDialog
          appointment={action.appointment}
          onOutdated={reload}
          onDone={close}
          onClose={close}
        />
      )}
      {action?.kind === "check-in" && (
        <CheckInDialog
          appointment={action.appointment}
          onOutdated={reload}
          onDone={() => void navigate(`/pets/${action.appointment.petId}`)}
          onClose={close}
        />
      )}
    </>
  );
}
