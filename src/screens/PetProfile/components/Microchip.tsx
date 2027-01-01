import { Button, Form, Input, Table } from "antd";
import type { Dayjs } from "dayjs";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { PetResponse } from "@/api/generatedTypes";
import { ChangeDialog } from "@/components/ChangeDialog";
import { PastDateField } from "@/components/DateField";
import { Details } from "@/components/Details";
import { Loaded } from "@/components/Loaded";
import { MicrochipNumberField } from "@/components/MicrochipNumberField";
import { Panel } from "@/components/Panel";
import { useLoad } from "@/hooks/useLoad";
import { useIsAtFrontDesk } from "@/hooks/useStaffMember";
import {
  loadEarlierMicrochipNumbers,
  saveCorrectMicrochip,
  saveMicrochip,
} from "@/store/petProfileSlice";
import { displayDate, displayMoment, toIsoDate } from "@/utils/dates";

interface Props {
  pet: PetResponse;
  onOutdated: () => void;
}

/** The Microchip that the Pet carries, and the numbers that were recorded for it before. */
export function Microchip({ pet, onOutdated }: Props) {
  const { t } = useTranslation();
  const canChange = useIsAtFrontDesk() && pet.status === "ACTIVE";
  // What the dialog is for stays, although the Pet has a Microchip as soon as it is recorded.
  const [open, setOpen] = useState<"record" | "correct">();
  const { microchip } = pet;
  const close = () => {
    setOpen(undefined);
  };
  const outcome = { onOutdated, onDone: close, onClose: close };
  return (
    <Panel
      title={t("microchip.title")}
      actions={
        canChange && (
          <Button
            onClick={() => {
              setOpen(microchip ? "correct" : "record");
            }}
          >
            {t(microchip ? "microchip.correct" : "microchip.record")}
          </Button>
        )
      }
    >
      {microchip ? (
        <Details
          rows={[
            [t("microchip.number"), microchip.number],
            [
              t("microchip.implantedOn"),
              microchip.implantedOn && displayDate(microchip.implantedOn),
            ],
            [t("microchip.implantedAt"), microchip.clinicName],
          ]}
        />
      ) : (
        <p>{t("microchip.none")}</p>
      )}
      {/* A correction adds a number, and the version of the Pet changes with it. */}
      <EarlierNumbers key={pet.version} petId={pet.id} />
      {open === "correct" && <CorrectDialog pet={pet} {...outcome} />}
      {open === "record" && <RecordDialog petId={pet.id} {...outcome} />}
    </Panel>
  );
}

interface Outcome {
  onOutdated: () => void;
  onDone: () => void;
  onClose: () => void;
}

const FIELD_OF = {
  "invalid-microchip-number": "number",
  "duplicate-microchip": "number",
} as const;

function RecordDialog({ petId, ...outcome }: Outcome & { petId: string }) {
  const { t } = useTranslation();
  return (
    <ChangeDialog
      title={t("microchip.record")}
      submitLabel={t("microchip.save")}
      initialValues={{ number: "", implantedOn: null }}
      change={saveMicrochip}
      toRequest={({ number, implantedOn }: { number: string; implantedOn: Dayjs | null }) => ({
        id: petId,
        microchip: { number, implantedOn: implantedOn && toIsoDate(implantedOn) },
      })}
      fieldOf={{ ...FIELD_OF, "implantation-date-in-future": "implantedOn" }}
      {...outcome}
    >
      <MicrochipNumberField label={t("microchip.number")} autoFocus />
      <PastDateField name="implantedOn" label={t("microchip.implantedOn")} />
    </ChangeDialog>
  );
}

function CorrectDialog({ pet, ...outcome }: Outcome & { pet: PetResponse }) {
  const { t } = useTranslation();
  return (
    <ChangeDialog
      title={t("microchip.correct")}
      submitLabel={t("microchip.save")}
      initialValues={{ number: "", reason: "" }}
      change={saveCorrectMicrochip}
      toRequest={({ number, reason }: { number: string; reason: string }) => ({
        id: pet.id,
        correction: { number, reason: reason.trim(), version: pet.version },
      })}
      fieldOf={FIELD_OF}
      isRepeatable
      {...outcome}
    >
      <MicrochipNumberField label={t("microchip.correctNumber")} autoFocus />
      <Form.Item
        name="reason"
        label={t("microchip.reason")}
        rules={[{ required: true, whitespace: true, message: t("microchip.reasonRequired") }]}
      >
        <Input.TextArea maxLength={500} autoSize={{ minRows: 2, maxRows: 5 }} />
      </Form.Item>
    </ChangeDialog>
  );
}

/** Most Pets have none, so nothing is shown until there is one. */
function EarlierNumbers({ petId }: { petId: string }) {
  const { t } = useTranslation();
  const [numbers, reload] = useLoad(
    loadEarlierMicrochipNumbers,
    petId,
    (state) => state.petProfile.earlierMicrochipNumbers,
  );
  return (
    <Loaded loaded={numbers} loading="" failed={t("microchip.earlierFailed")} onRetry={reload}>
      {(earlier) =>
        earlier.length > 0 && (
          <section aria-label={t("microchip.earlier")} className="mt-6">
            <h3 className="mb-3 font-semibold">{t("microchip.earlier")}</h3>
            <Table
              rowKey="replacedAt"
              dataSource={earlier}
              pagination={false}
              size="middle"
              scroll={{ x: true }}
              columns={[
                { title: t("microchip.number"), dataIndex: "number" },
                {
                  title: t("microchip.replacedAt"),
                  render: (_, { replacedAt }) => displayMoment(replacedAt),
                },
                { title: t("microchip.replacedBy"), dataIndex: "replacedByUsername" },
                { title: t("microchip.reason"), dataIndex: "reason" },
              ]}
            />
          </section>
        )
      }
    </Loaded>
  );
}
