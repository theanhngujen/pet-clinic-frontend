import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";
import { DayNavigation } from "@/components/DayNavigation";
import { Loaded } from "@/components/Loaded";
import { useDay } from "@/hooks/useDay";
import { useLoad } from "@/hooks/useLoad";
import { useOwnClinicId } from "@/hooks/useStaffMember";
import { loadAppointments } from "@/store/appointmentsSlice";
import { type Action, AppointmentTable } from "./components/AppointmentTable";
import { CancelDialog } from "./components/CancelDialog";
import { CheckInDialog } from "./components/CheckInDialog";

/** The Appointments of the Clinic on one day, which stands in the address. */
export function AppointmentsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const clinicId = useOwnClinicId();
  const [date, openDay] = useDay();
  const [day, reload] = useLoad(
    loadAppointments,
    { clinicId, date },
    (state) => state.appointments.day,
  );
  const [action, setAction] = useState<Action>();
  const close = () => {
    setAction(undefined);
  };
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="mr-auto text-3xl font-bold tracking-tight">{t("appointments.title")}</h1>
        <Link to="/customers">{t("appointments.findCustomer")}</Link>
      </div>
      <DayNavigation date={date} onOpen={openDay} onReload={reload} />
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
              <AppointmentTable
                appointments={appointments}
                onAction={setAction}
                onOutdated={reload}
              />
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
          onDone={({ visitId, appointment: { petId } }) =>
            void navigate(`/pets/${petId}/visits/${visitId}`)
          }
          onClose={close}
        />
      )}
    </>
  );
}
