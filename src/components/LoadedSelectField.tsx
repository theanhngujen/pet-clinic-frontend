import { Form, Select } from "antd";
import type { Loadable } from "@/store/loadable";
import { ApiErrorAlert } from "./ApiErrorAlert";

interface Option {
  value: string;
  label: string;
  disabled?: boolean;
}

interface Props<T> {
  name: string;
  label: string;
  required: string;
  loaded: Loadable<T[]>;
  failed: string;
  /** Said when there is nothing to choose from. */
  none?: string;
  onRetry: () => void;
  toOption: (record: T) => Option;
  /** The heading that a record stands below. Searching for it finds all its records. */
  groupOf?: (record: T) => string;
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
  groupOf,
  onChange,
}: Props<T>) {
  if (loaded.status === "failed") {
    return (
      <div className="mb-6">
        <ApiErrorAlert message={failed} error={loaded.error} onRetry={onRetry} />
      </div>
    );
  }
  const records = loaded.status === "done" ? loaded.data : [];
  const options = groupOf
    ? [...new Set(records.map(groupOf))].map((label) => ({
        label,
        options: records.filter((record) => groupOf(record) === label).map(toOption),
      }))
    : records.map(toOption);
  return (
    <Form.Item name={name} label={label} rules={[{ required: true, message: required }]}>
      <Select<string, Partial<Option> & { options?: Option[] }>
        showSearch={{ optionFilterProp: "label" }}
        loading={loaded.status !== "done"}
        options={options}
        notFoundContent={loaded.status === "done" ? none : null}
        onChange={onChange}
      />
    </Form.Item>
  );
}
