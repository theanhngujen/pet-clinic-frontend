import { Form, Select } from "antd";
import type { Loadable } from "@/store/loadable";
import { ApiErrorAlert } from "./ApiErrorAlert";

interface Props<T> {
  name: string;
  label: string;
  required: string;
  loaded: Loadable<T[]>;
  failed: string;
  /** Said when there is nothing to choose from. */
  none?: string;
  onRetry: () => void;
  toOption: (record: T) => { value: string; label: string };
  onChange?: () => void;
}

/** Asks for one of the records that the API offers. */
export function LoadedSelectField<T>({
  name,
  label,
  required,
  loaded,
  failed,
  none,
  onRetry,
  toOption,
  onChange,
}: Props<T>) {
  if (loaded.status === "failed") {
    return (
      <div className="mb-6">
        <ApiErrorAlert message={failed} error={loaded.error} onRetry={onRetry} />
      </div>
    );
  }
  return (
    <Form.Item name={name} label={label} rules={[{ required: true, message: required }]}>
      <Select
        showSearch={{ optionFilterProp: "label" }}
        loading={loaded.status !== "done"}
        options={loaded.status === "done" ? loaded.data.map(toOption) : []}
        notFoundContent={loaded.status === "done" ? none : null}
        onChange={onChange}
      />
    </Form.Item>
  );
}
