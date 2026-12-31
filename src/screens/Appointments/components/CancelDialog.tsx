import { Form, Input } from "antd";
import { useTranslation } from "react-i18next";
import type { ClinicAppointmentResponse } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { saveCancellation } from "@/store/appointmentsSlice";
import { displayTimeOfDay } from "@/utils/dates";

interface Props {
  appointment: ClinicAppointmentResponse;
  onOutdated: () => void;
  onDone: () => void;
  onClose: () => void;
}

export function CancelDialog({ appointment: { id, petName, startsAt }, ...outcome }: Props) {
  const { t } = useTranslation();
  return (
    <ChangeDialog
      title={t("appointments.cancelOf", { pet: petName, time: displayTimeOfDay(startsAt) })}
      submitLabel={t("appointments.cancel")}
      isDangerous
      initialValues={{ reason: "" }}
      change={saveCancellation}
      toRequest={({ reason }: { reason: string }) => ({ id, reason: reason.trim() })}
      {...outcome}
    >
      <Form.Item
        name="reason"
        label={t("appointments.reason")}
        extra={t("appointments.reasonHint")}
        rules={[{ required: true, whitespace: true, message: t("appointments.reasonRequired") }]}
      >
        <Input.TextArea autoFocus maxLength={500} autoSize={{ minRows: 2, maxRows: 5 }} />
      </Form.Item>
    </ChangeDialog>
  );
}
