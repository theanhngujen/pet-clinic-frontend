import { DatePicker, type DatePickerProps, Form } from "antd";
import type { Rule } from "antd/es/form";
import { DATE_FORMAT, isInFuture } from "@/utils/dates";

/** Lets a person type a day as `12/04/2023` or pick it. The value is a Day.js date or null. */
export function DayPicker(props: DatePickerProps) {
  return (
    <DatePicker
      format={[DATE_FORMAT, "D/M/YYYY", "DDMMYYYY"]}
      placeholder={DATE_FORMAT.toLowerCase()}
      // The day under the mouse would stand in the field instead of the one that was typed.
      previewValue={false}
      // Enter confirms the day. It must not send the form along with it.
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
        }
      }}
      {...props}
    />
  );
}

interface FieldProps extends Pick<DatePickerProps, "disabledDate" | "onChange"> {
  name: string;
  label: string;
  rules?: Rule[];
}

export function DateField({ name, label, rules = [], ...picker }: FieldProps) {
  return (
    <Form.Item name={name} label={label} rules={rules}>
      <DayPicker className="w-full" {...picker} />
    </Form.Item>
  );
}

/** Asks for a day in the past or today. */
export function PastDateField({ name, label }: { name: string; label: string }) {
  return <DateField name={name} label={label} disabledDate={isInFuture} />;
}
