import { Button, Checkbox, Form } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import type { PetResponse } from "@/api/generatedTypes";
import { useOwnClinicId } from "@/hooks/useStaffMember";
import { checkVisitStart, saveVisitStart } from "@/store/visitsSlice";
import { ChangeDialog } from "./ChangeDialog";
import { VeterinarianField } from "./VeterinarianField";

interface Props {
  pet: Pick<PetResponse, "id" | "name">;
  /** Loads again what the page shows of the Pet. */
  onOutdated: () => void;
  /** Whether the button names the Pet, for a list of several. */
  namesPet?: boolean;
}

interface Values {
  veterinarianId: string;
  emergency: boolean;
}

/** Starts a Visit without an Appointment at the Clinic of the person, and then opens it. */
export function StartVisitButton({ pet, onOutdated, namesPet = false }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const clinicId = useOwnClinicId();
  const [isOpen, setOpen] = useState(false);
  const title = t("visitStart.actionFor", { pet: pet.name });
  return (
    <>
      <Button
        aria-label={namesPet ? title : undefined}
        onClick={() => {
          setOpen(true);
        }}
      >
        {t("visitStart.action")}
      </Button>
      {isOpen && (
        <ChangeDialog
          title={title}
          submitLabel={t("visitStart.save")}
          initialValues={{ emergency: false }}
          change={saveVisitStart}
          check={checkVisitStart}
          toRequest={(values: Values) => ({ clinicId, visit: { petId: pet.id, ...values } })}
          fieldOf={{ "veterinarian-not-found": "veterinarianId" }}
          onOutdated={onOutdated}
          onDone={({ id }) => void navigate(`/pets/${pet.id}/visits/${id}`)}
          onClose={() => {
            setOpen(false);
          }}
        >
          <VeterinarianField />
          <Form.Item name="emergency" valuePropName="checked" extra={t("visitStart.emergencyHint")}>
            <Checkbox>{t("visits.emergency")}</Checkbox>
          </Form.Item>
        </ChangeDialog>
      )}
    </>
  );
}
