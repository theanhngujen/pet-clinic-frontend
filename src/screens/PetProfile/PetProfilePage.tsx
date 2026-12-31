import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";
import { Loaded } from "@/components/Loaded";
import { useLoad } from "@/hooks/useLoad";
import { loadPet } from "@/store/petProfileSlice";
import { Microchip } from "./components/Microchip";
import { PetDetails } from "./components/PetDetails";
import { Vaccinations } from "./components/Vaccinations";
import { VisitsOfPet } from "./components/VisitsOfPet";

/** What is known of the Pet in the address, from every Clinic. */
export function PetProfilePage() {
  const { t } = useTranslation();
  const { petId = "" } = useParams();
  const [pet, reload] = useLoad(loadPet, petId, (state) => state.petProfile.pet);
  return (
    <>
      {pet.status === "done" ? (
        <Link to={`/customers/${pet.data.customerId}`}>← {t("petProfile.back")}</Link>
      ) : (
        <Link to="/customers">← {t("petProfile.backToLookup")}</Link>
      )}
      <h1 className="mt-3 mb-6 text-3xl font-bold tracking-tight">{t("petProfile.title")}</h1>
      <div aria-live="polite" className="grid max-w-4xl gap-5">
        <Loaded
          loaded={pet}
          loading={t("petProfile.loading")}
          failed={t("petProfile.failed")}
          missing={<p>{t("petProfile.missing")}</p>}
          onRetry={reload}
        >
          {(found) => (
            <>
              <PetDetails pet={found} onOutdated={reload} />
              <Microchip pet={found} onOutdated={reload} />
              <Vaccinations petId={found.id} />
              <VisitsOfPet petId={found.id} />
            </>
          )}
        </Loaded>
      </div>
    </>
  );
}
