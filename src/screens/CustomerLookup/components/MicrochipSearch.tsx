import { Button, Form } from "antd";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Loaded } from "@/components/Loaded";
import { MicrochipNumberField } from "@/components/MicrochipNumberField";
import { PetTable } from "@/components/PetTable";
import { microchipNumberChanged, searchByMicrochip } from "@/store/petLookupSlice";
import { useAppDispatch, useAppSelector } from "@/store/store";

/** Finds a Pet that was brought in by the number a scanner reads, whoever its Customer is. */
export function MicrochipSearch() {
  const { t } = useTranslation();
  const titleId = useId();
  const dispatch = useAppDispatch();
  const { microchipNumber, pets } = useAppSelector((state) => state.petLookup);
  const search = () => void dispatch(searchByMicrochip(microchipNumber));
  return (
    <section aria-labelledby={titleId} className="mt-10 max-w-2xl border-t border-line pt-6">
      <h2 id={titleId} className="text-xl font-semibold">
        {t("microchip.searchTitle")}
      </h2>
      <Form
        name="microchip"
        layout="vertical"
        requiredMark={false}
        initialValues={{ number: microchipNumber }}
        onValuesChange={(_, { number }: { number: string }) =>
          dispatch(microchipNumberChanged(number))
        }
        onFinish={search}
        className="mt-4 mb-6 grid gap-x-3 sm:mb-0 sm:grid-cols-[minmax(0,1fr)_auto]"
      >
        <MicrochipNumberField label={t("microchip.number")} />
        <Button htmlType="submit" className="sm:mt-[1.9rem]" loading={pets.status === "loading"}>
          {t("microchip.search")}
        </Button>
      </Form>
      <div aria-live="polite">
        {pets.status !== "idle" && (
          <Loaded
            loaded={pets}
            loading={t("microchip.searching")}
            failed={t("microchip.searchFailed")}
            onRetry={search}
          >
            {(found) =>
              found.length === 0 ? <p>{t("microchip.notFound")}</p> : <PetTable pets={found} />
            }
          </Loaded>
        )}
      </div>
    </section>
  );
}
