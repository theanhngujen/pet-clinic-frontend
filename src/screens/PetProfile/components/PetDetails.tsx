import { Alert, Button, Tag } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { PetResponse } from "@/api/generatedTypes";
import { BookingButton } from "@/components/BookingButton";
import { ChangeDialog } from "@/components/ChangeDialog";
import { Details } from "@/components/Details";
import { Panel } from "@/components/Panel";
import { PetFields, type PetValues, toPetRequest, valuesOf } from "@/components/PetFields";
import { StartVisitButton } from "@/components/StartVisitButton";
import { useIsAtFrontDesk } from "@/hooks/useStaffMember";
import { saveDeceased, saveNoLongerOwned, savePetDetails } from "@/store/petProfileSlice";
import { displayDate } from "@/utils/dates";
import { PhotoDialog } from "./PhotoDialog";

interface Props {
  pet: PetResponse;
  /** Loads the Pet again, which someone else changed. */
  onOutdated: () => void;
}

type Dialog = "details" | "photo" | "deceased" | "noLongerOwned";

/** The details and the photo of the Pet, with what the front desk can change. */
export function PetDetails({ pet, onOutdated }: Props) {
  const { t } = useTranslation();
  const isAtFrontDesk = useIsAtFrontDesk();
  const [open, setOpen] = useState<Dialog>();
  const { id, name, species, breed, sex, dateOfBirth, status, photoUrl } = pet;
  const close = () => {
    setOpen(undefined);
  };
  const outcome = { onOutdated, onDone: close, onClose: close };
  const opens = (dialog: Dialog) => () => {
    setOpen(dialog);
  };
  return (
    <Panel
      title={name}
      actions={
        <>
          {status !== "ACTIVE" && <Tag>{t(`petProfile.${status}`)}</Tag>}
          {isAtFrontDesk && status === "ACTIVE" && (
            <>
              <StartVisitButton pet={pet} onOutdated={onOutdated} />
              <BookingButton pet={pet} onOutdated={onOutdated} />
            </>
          )}
          {isAtFrontDesk && <Button onClick={opens("details")}>{t("petProfile.edit")}</Button>}
        </>
      }
    >
      <div className="flex flex-wrap gap-6">
        <div className="grid w-40 content-start gap-3">
          {photoUrl === null ? (
            <div className="grid aspect-square place-items-center rounded-lg bg-canvas text-sm text-muted">
              {t("photo.none")}
            </div>
          ) : (
            <img
              src={photoUrl}
              alt={t("photo.alt", { name })}
              className="aspect-square w-full rounded-lg bg-canvas object-cover"
            />
          )}
          {isAtFrontDesk && (
            <Button onClick={opens("photo")}>
              {t(photoUrl === null ? "photo.add" : "photo.change")}
            </Button>
          )}
        </div>
        <div className="min-w-0 flex-1 basis-64">
          <Details
            rows={[
              [t("pets.species"), t(`pets.${species}`)],
              [t("pets.breed"), breed ?? t("pets.unknown")],
              [t("pets.sex"), sex ? t(`pets.${sex}`) : t("pets.unknown")],
              [
                t("pets.dateOfBirth"),
                dateOfBirth === null ? t("pets.unknown") : displayDate(dateOfBirth),
              ],
            ]}
          />
        </div>
      </div>
      {isAtFrontDesk && status === "ACTIVE" && (
        <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-4">
          <Button danger onClick={opens("deceased")}>
            {t("petProfile.markDeceased")}
          </Button>
          <Button danger onClick={opens("noLongerOwned")}>
            {t("petProfile.markNoLongerOwned")}
          </Button>
        </div>
      )}
      {open === "details" && (
        <ChangeDialog
          title={t("petProfile.editTitle")}
          submitLabel={t("petProfile.save")}
          initialValues={valuesOf(pet)}
          change={savePetDetails}
          toRequest={(values: PetValues) => ({
            id,
            details: { ...toPetRequest(values), version: pet.version },
          })}
          isRepeatable
          {...outcome}
        >
          <PetFields />
        </ChangeDialog>
      )}
      {open === "photo" && <PhotoDialog pet={pet} {...outcome} />}
      {open === "deceased" && (
        <ChangeDialog
          title={t("petProfile.markDeceased")}
          submitLabel={t("petProfile.markDeceased")}
          isDangerous
          change={saveDeceased}
          toRequest={() => id}
          {...outcome}
        >
          <Warning text={t("petProfile.deceasedWarning", { name })} />
        </ChangeDialog>
      )}
      {open === "noLongerOwned" && (
        <ChangeDialog
          title={t("petProfile.markNoLongerOwned")}
          submitLabel={t("petProfile.markNoLongerOwned")}
          isDangerous
          change={saveNoLongerOwned}
          toRequest={() => id}
          {...outcome}
        >
          <Warning text={t("petProfile.noLongerOwnedWarning", { name })} />
        </ChangeDialog>
      )}
    </Panel>
  );
}

function Warning({ text }: { text: string }) {
  return <Alert type="warning" showIcon title={text} className="mb-5!" />;
}
