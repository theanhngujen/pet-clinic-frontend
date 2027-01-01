import { Form, Input, Radio } from "antd";
import type { Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";
import type { PetRequest, PetResponse } from "@/api/generatedTypes";
import { fromIsoDate, toIsoDate } from "@/utils/dates";
import { PastDateField } from "./DateField";

export interface PetValues {
  name: string;
  species?: PetResponse["species"];
  breed: string;
  sex: "MALE" | "FEMALE" | "";
  dateOfBirth: Dayjs | null;
}

export const NEW_PET: PetValues = { name: "", breed: "", sex: "", dateOfBirth: null };

export function valuesOf({ name, species, breed, sex, dateOfBirth }: PetResponse): PetValues {
  return {
    name,
    species,
    breed: breed ?? "",
    sex: sex ?? "",
    dateOfBirth: dateOfBirth === null ? null : fromIsoDate(dateOfBirth),
  };
}

export function toPetRequest({ name, species, breed, sex, dateOfBirth }: PetValues): PetRequest {
  return {
    name: name.trim(),
    // The form requires a species before it sends anything.
    species: species ?? "",
    breed: breed.trim() || null,
    sex: sex || null,
    dateOfBirth: dateOfBirth && toIsoDate(dateOfBirth),
  };
}

/** The fields of a Pet, new or known. */
export function PetFields() {
  const { t } = useTranslation();
  return (
    <>
      <Form.Item
        name="name"
        label={t("pets.name")}
        rules={[{ required: true, whitespace: true, message: t("pets.nameRequired") }]}
      >
        <Input autoFocus autoComplete="off" maxLength={100} />
      </Form.Item>
      <Form.Item
        name="species"
        label={t("pets.species")}
        rules={[{ required: true, message: t("pets.speciesRequired") }]}
      >
        <Radio.Group
          options={[
            { value: "DOG", label: t("pets.DOG") },
            { value: "CAT", label: t("pets.CAT") },
          ]}
        />
      </Form.Item>
      <Form.Item name="breed" label={t("pets.breed")}>
        <Input autoComplete="off" maxLength={100} />
      </Form.Item>
      <Form.Item name="sex" label={t("pets.sex")}>
        <Radio.Group
          options={[
            { value: "MALE", label: t("pets.MALE") },
            { value: "FEMALE", label: t("pets.FEMALE") },
            { value: "", label: t("pets.unknown") },
          ]}
        />
      </Form.Item>
      <PastDateField name="dateOfBirth" label={t("pets.dateOfBirth")} />
    </>
  );
}
