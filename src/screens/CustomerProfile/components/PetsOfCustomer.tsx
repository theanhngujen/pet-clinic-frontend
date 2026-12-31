import { Button } from "antd";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ChangeDialog } from "@/components/ChangeDialog";
import { Loaded } from "@/components/Loaded";
import { Panel } from "@/components/Panel";
import { NEW_PET, PetFields, type PetValues, toPetRequest } from "@/components/PetFields";
import { PetTable } from "@/components/PetTable";
import { useLoad } from "@/hooks/useLoad";
import { useIsAtFrontDesk } from "@/hooks/useStaffMember";
import { loadPetsOfCustomer } from "@/store/customerProfileSlice";
import { saveNewPet } from "@/store/petProfileSlice";

/** The active Pets of a Customer. Customer Service Staff add one here. */
export function PetsOfCustomer({ customerId }: { customerId: string }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isAtFrontDesk = useIsAtFrontDesk();
  const [isAdding, setAdding] = useState(false);
  const [pets, reload] = useLoad(
    loadPetsOfCustomer,
    customerId,
    (state) => state.customerProfile.pets,
  );
  return (
    <Panel
      title={t("pets.title")}
      actions={
        isAtFrontDesk && (
          <Button
            onClick={() => {
              setAdding(true);
            }}
          >
            {t("pets.add")}
          </Button>
        )
      }
    >
      <Loaded loaded={pets} loading={t("pets.loading")} failed={t("pets.failed")} onRetry={reload}>
        {(found) => (found.length === 0 ? <p>{t("pets.none")}</p> : <PetTable pets={found} />)}
      </Loaded>
      {isAdding && (
        <ChangeDialog
          title={t("pets.add")}
          submitLabel={t("petProfile.save")}
          initialValues={NEW_PET}
          change={saveNewPet}
          toRequest={(values: PetValues) => ({ customerId, pet: toPetRequest(values) })}
          onOutdated={reload}
          onDone={({ id }) => void navigate(`/pets/${id}`)}
          onClose={() => {
            setAdding(false);
          }}
        >
          <PetFields />
        </ChangeDialog>
      )}
    </Panel>
  );
}
