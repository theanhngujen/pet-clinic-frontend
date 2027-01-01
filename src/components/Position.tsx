import { Button } from "antd";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import type { StaffMemberResponse } from "@/api/generatedTypes";
import { loadOwnClinic } from "@/store/clinicSlice";
import { useAppDispatch, useAppSelector } from "@/store/store";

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
  const dispatch = useAppDispatch();
  const clinic = useAppSelector((state) => state.clinic.own);
  const isMissing = clinic.status === "idle";
  useEffect(() => {
    if (isMissing) {
      void dispatch(loadOwnClinic(id));
    }
  }, [dispatch, id, isMissing]);

  if (clinic.status === "done") {
    return clinic.data.name;
  }
  return clinic.status === "failed" ? (
    <>
      {t("shell.clinicFailed")}{" "}
      <Button
        type="link"
        size="small"
        className="p-0"
        onClick={() => void dispatch(loadOwnClinic(id))}
      >
        {t("app.retry")}
      </Button>
    </>
  ) : (
    "…"
  );
}
