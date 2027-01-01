import { LeftOutlined, ReloadOutlined, RightOutlined } from "@ant-design/icons";
import { Button } from "antd";
import { useTranslation } from "react-i18next";
import { daysAfter, fromIsoDate, toIsoDate, today } from "@/utils/dates";
import { DayPicker } from "./DateField";

interface Props {
  date: string;
  onOpen: (date: string) => void;
  onReload: () => void;
}

/** Leads from one day to another, and loads the one on screen again. */
export function DayNavigation({ date, onOpen, onReload }: Props) {
  const { t } = useTranslation();
  return (
    <div className="mb-5 flex flex-wrap items-center gap-2">
      <Button
        icon={<LeftOutlined />}
        aria-label={t("day.previous")}
        onClick={() => {
          onOpen(daysAfter(date, -1));
        }}
      />
      <DayPicker
        aria-label={t("day.label")}
        allowClear={false}
        // There is a button for today beside it.
        showNow={false}
        value={fromIsoDate(date)}
        onChange={(chosen) => {
          if (chosen) {
            onOpen(toIsoDate(chosen as ReturnType<typeof fromIsoDate>));
          }
        }}
      />
      <Button
        icon={<RightOutlined />}
        aria-label={t("day.next")}
        onClick={() => {
          onOpen(daysAfter(date, 1));
        }}
      />
      <Button
        disabled={date === today()}
        onClick={() => {
          onOpen(today());
        }}
      >
        {t("day.today")}
      </Button>
      <Button icon={<ReloadOutlined aria-hidden />} onClick={onReload}>
        {t("day.reload")}
      </Button>
    </div>
  );
}
