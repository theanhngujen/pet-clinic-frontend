import { Button } from "antd";
import { useTranslation } from "react-i18next";
import { type StaffMemberResponse, useClinicGetQuery } from "../api/generatedApi";

/** The role of a staff member and the Clinic they belong to. An Admin belongs to none. */
export function Position({ staffMember }: { staffMember: StaffMemberResponse }) {
  const { t } = useTranslation();
  const { role, clinicId } = staffMember;
  return (
    <>
      {t(`role.${role}`)}
      {clinicId !== null && (
        <>
          {" · "}
          <ClinicName id={clinicId} />
        </>
      )}
    </>
  );
}

function ClinicName({ id }: { id: string }) {
  const { t } = useTranslation();
  const { data: clinic, isError, refetch } = useClinicGetQuery({ id });
  if (clinic) {
    return clinic.name;
  }
  return isError ? (
    <>
      {t("shell.clinicFailed")}{" "}
      <Button type="link" size="small" className="p-0" onClick={() => void refetch()}>
        {t("app.retry")}
      </Button>
    </>
  ) : (
    "…"
  );
}
