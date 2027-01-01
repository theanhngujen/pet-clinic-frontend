import { useTranslation } from "react-i18next";
import type { StaffMemberResponse } from "@/api/generatedTypes";
import { Position } from "@/components/Position";

/** The first page of a role that has no features yet. */
export function HomeWithoutFeatures({ staffMember }: { staffMember: StaffMemberResponse }) {
  const { t } = useTranslation();
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">
        {t("home.greeting", { username: staffMember.username })}
      </h1>
      <p className="mt-2 text-muted">
        <Position staffMember={staffMember} />
      </p>
      <p className="mt-8">{t("home.noFeatures")}</p>
    </>
  );
}
