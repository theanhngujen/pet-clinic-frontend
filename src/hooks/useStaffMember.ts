import type { StaffMemberResponse } from "@/api/generatedTypes";
import { useAppSelector } from "@/store/store";

/** The signed-in person, on the pages that only a signed-in person sees. */
export function useStaffMember(): StaffMemberResponse {
  return useAppSelector(({ signIn }) => {
    if (signIn.status !== "signed-in") {
      throw new Error("This page is shown to a signed-in person only");
    }
    return signIn.staffMember;
  });
}

/** The Clinic of the signed-in person, on the pages of those who belong to one. An Admin does not. */
export function useOwnClinicId(): string {
  const { clinicId } = useStaffMember();
  if (clinicId === null) {
    throw new Error("This page is shown to the staff of a Clinic only");
  }
  return clinicId;
}

/** Whether the person works at the front desk. Others only read what is there. */
export function useIsAtFrontDesk(): boolean {
  return useStaffMember().role === "CUSTOMER_SERVICE_STAFF";
}
