import { Button, Table, Tag } from "antd";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import type { ClinicAppointmentResponse } from "@/api/generatedTypes";
import { StartVisitButton } from "@/components/StartVisitButton";
import { displayTimeOfDay } from "@/utils/dates";

export interface Action {
  kind: "cancel" | "check-in";
  appointment: ClinicAppointmentResponse;
}

interface Props {
  /** Earliest first. */
  appointments: ClinicAppointmentResponse[];
  onAction: (action: Action) => void;
  onOutdated: () => void;
}

const COLOR = {
  BOOKED: "blue",
  CHECKED_IN: "green",
  COMPLETED: "default",
  CANCELLED: "default",
  NO_SHOW: "orange",
} as const;

/** The Appointments of one day by Time Slot. */
export function AppointmentTable({ appointments, onAction, onOutdated }: Props) {
  const { t } = useTranslation();
  /** The time stands once for all Appointments of its Time Slot. */
  const rowsOfTimeSlot = (index: number) => {
    const startsAt = appointments[index]?.startsAt;
    return appointments[index - 1]?.startsAt === startsAt
      ? 0
      : appointments.filter((one) => one.startsAt === startsAt).length;
  };
  return (
    <Table
      rowKey="id"
      dataSource={appointments}
      pagination={false}
      size="middle"
      scroll={{ x: true }}
      columns={[
        {
          title: t("appointments.time"),
          className: "align-top font-semibold",
          onCell: (_, index = 0) => ({ rowSpan: rowsOfTimeSlot(index) }),
          render: (_, { startsAt }) => displayTimeOfDay(startsAt),
        },
        {
          title: t("appointments.pet"),
          render: (_, { petId, petName }) => <Link to={`/pets/${petId}`}>{petName}</Link>,
        },
        {
          title: t("appointments.customer"),
          render: (_, { customerId, customerName }) => (
            <Link to={`/customers/${customerId}`}>{customerName ?? t("customers.noName")}</Link>
          ),
        },
        { title: t("appointments.serviceCategory"), dataIndex: "serviceCategoryName" },
        { title: t("appointments.note"), dataIndex: "note", className: "max-w-60 break-words" },
        {
          title: t("appointments.state"),
          render: (_, { state, cancellationReason }) => (
            <>
              <Tag color={COLOR[state]}>{t(`appointments.${state}`)}</Tag>
              {cancellationReason !== null && (
                <p className="mt-1 max-w-60 text-sm break-words text-muted">
                  {t("appointments.cancelledBecause", { reason: cancellationReason })}
                </p>
              )}
            </>
          ),
        },
        {
          key: "actions",
          render: (_, appointment) => {
            const named = {
              pet: appointment.petName,
              time: displayTimeOfDay(appointment.startsAt),
            };
            if (appointment.state === "NO_SHOW") {
              // The Pet may still come, which is then a Visit without an Appointment.
              return (
                <div className="flex justify-end">
                  <StartVisitButton
                    pet={{ id: appointment.petId, name: appointment.petName }}
                    namesPet
                    onOutdated={onOutdated}
                  />
                </div>
              );
            }
            return (
              appointment.state === "BOOKED" && (
                <div className="flex justify-end gap-2">
                  <Button
                    type="primary"
                    aria-label={t("appointments.checkInOf", named)}
                    onClick={() => {
                      onAction({ kind: "check-in", appointment });
                    }}
                  >
                    {t("appointments.checkIn")}
                  </Button>
                  <Button
                    aria-label={t("appointments.cancelOf", named)}
                    onClick={() => {
                      onAction({ kind: "cancel", appointment });
                    }}
                  >
                    {t("appointments.cancel")}
                  </Button>
                </div>
              )
            );
          },
        },
      ]}
    />
  );
}
