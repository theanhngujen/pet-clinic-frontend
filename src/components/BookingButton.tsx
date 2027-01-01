import { Button, Form, Input, Radio } from "antd";
import type { Dayjs } from "dayjs";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import type { PetResponse } from "@/api/generatedTypes";
import { useLoad } from "@/hooks/useLoad";
import { useOwnClinicId } from "@/hooks/useStaffMember";
import { checkBooking, loadTimeSlots, saveBooking } from "@/store/appointmentsSlice";
import { loadServiceCategories } from "@/store/clinicSlice";
import { daysAfter, displayTimeOfDay, fromIsoDate, toIsoDate, today } from "@/utils/dates";
import { ChangeDialog } from "./ChangeDialog";
import { DateField } from "./DateField";
import { Loaded } from "./Loaded";
import { LoadedSelectField } from "./LoadedSelectField";

const MAX_DAYS_AHEAD = 60;

interface Props {
  pet: PetResponse;
  /** Loads again what the page shows of the Pet. */
  onOutdated: () => void;
  /** Whether the button names the Pet, for a list of several. */
  namesPet?: boolean;
}

interface Values {
  serviceCategoryId: string;
  date: Dayjs;
  startsAt: string;
  note: string;
}

/** Books an Appointment for a Pet at the Clinic of the person, and then opens the day it is on. */
export function BookingButton({ pet, onOutdated, namesPet = false }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const clinicId = useOwnClinicId();
  const [isOpen, setOpen] = useState(false);
  // Each refusal of a Time Slot loads them again.
  const [refusals, setRefusals] = useState(0);
  return (
    <>
      <Button
        aria-label={namesPet ? t("booking.actionFor", { pet: pet.name }) : undefined}
        onClick={() => {
          setOpen(true);
        }}
      >
        {t("booking.action")}
      </Button>
      {isOpen && (
        <ChangeDialog
          title={t("booking.actionFor", { pet: pet.name })}
          submitLabel={t("booking.save")}
          initialValues={{ date: fromIsoDate(today()), note: "" }}
          change={saveBooking}
          check={checkBooking}
          toRequest={({ serviceCategoryId, startsAt, note }: Values) => ({
            clinicId,
            appointment: { petId: pet.id, serviceCategoryId, startsAt, note: note.trim() || null },
          })}
          fieldOf={{ "slot-full": "startsAt", "time-slot-not-offered": "startsAt" }}
          emptiesField={["slot-full", "time-slot-not-offered"]}
          onRefused={() => {
            setRefusals((count) => count + 1);
          }}
          onOutdated={onOutdated}
          onDone={({ startsAt }) => void navigate(`/appointments?date=${startsAt.slice(0, 10)}`)}
          onClose={() => {
            setOpen(false);
          }}
        >
          <BookingFields refusals={refusals} />
        </ChangeDialog>
      )}
    </>
  );
}

function BookingFields({ refusals }: { refusals: number }) {
  const { t } = useTranslation();
  const form = Form.useFormInstance<Values>();
  const serviceCategoryId = Form.useWatch("serviceCategoryId", form) as string | undefined;
  const date = Form.useWatch("date", form) as Dayjs | null | undefined;
  const [categories, reload] = useLoad(
    loadServiceCategories,
    null,
    (state) => state.clinic.serviceCategories,
  );
  // A Time Slot belongs to one day and one Service Category.
  const emptyTimeSlot = () => {
    form.setFields([{ name: "startsAt", value: undefined, errors: [] }]);
  };
  return (
    <>
      <LoadedSelectField
        name="serviceCategoryId"
        label={t("appointments.serviceCategory")}
        required={t("booking.serviceCategoryRequired")}
        loaded={categories}
        failed={t("booking.serviceCategoriesFailed")}
        onRetry={reload}
        toOption={({ id, name }) => ({ value: id, label: name })}
        onChange={emptyTimeSlot}
      />
      <DateField
        name="date"
        label={t("booking.date")}
        rules={[{ required: true, message: t("booking.dateRequired") }]}
        disabledDate={(day) =>
          toIsoDate(day) < today() || toIsoDate(day) > daysAfter(today(), MAX_DAYS_AHEAD)
        }
        onChange={emptyTimeSlot}
      />
      <Form.Item
        name="startsAt"
        label={t("booking.timeSlot")}
        rules={[{ required: true, message: t("booking.timeSlotRequired") }]}
      >
        <TimeSlots
          key={refusals}
          serviceCategoryId={serviceCategoryId}
          date={date ? toIsoDate(date) : undefined}
        />
      </Form.Item>
      <Form.Item name="note" label={t("booking.note")}>
        <Input.TextArea maxLength={500} autoSize={{ minRows: 2, maxRows: 5 }} />
      </Form.Item>
    </>
  );
}

interface TimeSlotsProps {
  serviceCategoryId: string | undefined;
  date: string | undefined;
  /** Given by the form item. */
  id?: string;
  value?: string;
  onChange?: (startsAt: string) => void;
}

function TimeSlots({ serviceCategoryId, date, ...field }: TimeSlotsProps) {
  const { t } = useTranslation();
  return serviceCategoryId && date ? (
    <OfferedTimeSlots serviceCategoryId={serviceCategoryId} date={date} {...field} />
  ) : (
    <p className="text-muted">{t("booking.timeSlotsFirst")}</p>
  );
}

function OfferedTimeSlots({
  serviceCategoryId,
  date,
  id,
  value,
  onChange,
}: TimeSlotsProps & { serviceCategoryId: string; date: string }) {
  const { t } = useTranslation();
  const clinicId = useOwnClinicId();
  const [timeSlots, reload] = useLoad(
    loadTimeSlots,
    { clinicId, date, serviceCategoryId },
    (state) => state.appointments.timeSlots,
  );
  return (
    <Loaded
      loaded={timeSlots}
      loading={t("booking.timeSlotsLoading")}
      failed={t("booking.timeSlotsFailed")}
      onRetry={reload}
    >
      {(offered) =>
        offered.length === 0 ? (
          <p>{t("booking.timeSlotsNone")}</p>
        ) : (
          <Radio.Group
            id={id}
            value={value}
            onChange={({ target }) => onChange?.(target.value as string)}
            className="grid! max-h-60 grid-cols-2 gap-x-4 gap-y-2 overflow-y-auto"
          >
            {offered.map(({ startsAt, remainingCapacity }) => (
              <Radio key={startsAt} value={startsAt} disabled={remainingCapacity === 0}>
                {displayTimeOfDay(startsAt)}{" "}
                <span className="text-sm text-muted">
                  {remainingCapacity === 0
                    ? t("booking.full")
                    : t("booking.left", { count: remainingCapacity })}
                </span>
              </Radio>
            ))}
          </Radio.Group>
        )
      }
    </Loaded>
  );
}
