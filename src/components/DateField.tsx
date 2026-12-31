import { DatePicker, Form } from "antd";
import { DATE_FORMAT, isInFuture } from "@/utils/dates";

/** Asks for a day in the past or today, typed as `12/04/2023` or picked. The value is a Day.js date or null. */
export function PastDateField({ name, label }: { name: string; label: string }) {
  return (
    <Form.Item name={name} label={label}>
      <DatePicker
        format={[DATE_FORMAT, "D/M/YYYY", "DDMMYYYY"]}
        placeholder={DATE_FORMAT.toLowerCase()}
        disabledDate={isInFuture}
        // The day under the mouse would stand in the field instead of the one that was typed.
        previewValue={false}
        // Enter confirms the day. It must not send the form along with it.
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
          }
        }}
        className="w-full"
      />
    </Form.Item>
  );
}
