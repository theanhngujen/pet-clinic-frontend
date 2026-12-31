import { Form } from "antd";
import { useTranslation } from "react-i18next";
import type { PetResponse } from "@/api/generatedTypes";
import { MAX_PHOTO_BYTES, PHOTO_TYPES } from "@/api/pets";
import { ChangeDialog } from "@/components/ChangeDialog";
import { savePhoto } from "@/store/petProfileSlice";

interface Props {
  pet: PetResponse;
  onOutdated: () => void;
  onDone: () => void;
  onClose: () => void;
}

/** Uploads a photo of the Pet. Each try starts a new upload, so a failed one can simply be sent again. */
export function PhotoDialog({ pet, ...outcome }: Props) {
  const { t } = useTranslation();
  return (
    <ChangeDialog
      title={t(pet.photoUrl === null ? "photo.add" : "photo.change")}
      submitLabel={t("photo.upload")}
      change={savePhoto}
      toRequest={({ file }: { file: File }) => ({ id: pet.id, version: pet.version, file })}
      isRepeatable
      {...outcome}
    >
      <Form.Item
        name="file"
        label={t("photo.file")}
        extra={t("photo.hint")}
        rules={[
          { required: true, message: t("photo.required") },
          {
            validator: (_, file?: File) => {
              if (file && !PHOTO_TYPES.includes(file.type)) {
                return Promise.reject(new Error(t("photo.typeInvalid")));
              }
              return file && file.size > MAX_PHOTO_BYTES
                ? Promise.reject(new Error(t("photo.tooLarge")))
                : Promise.resolve();
            },
          },
        ]}
      >
        <FileInput />
      </Form.Item>
    </ChangeDialog>
  );
}

interface FileInputProps {
  /** Given by the form item. */
  id?: string;
  onChange?: (file: File | undefined) => void;
  "aria-describedby"?: string;
  "aria-invalid"?: "true";
}

/** A browser lets nobody set the file of an input, so this one leaves out the value of the form. */
function FileInput({ id, onChange, ...aria }: FileInputProps) {
  return (
    <input
      type="file"
      id={id}
      aria-describedby={aria["aria-describedby"]}
      aria-invalid={aria["aria-invalid"]}
      accept={PHOTO_TYPES.join(",")}
      onChange={({ target }) => onChange?.(target.files?.[0])}
      className="w-full rounded-md border border-line p-2 file:mr-3 file:rounded file:border-0 file:bg-canvas file:px-3 file:py-1 file:font-medium"
    />
  );
}
