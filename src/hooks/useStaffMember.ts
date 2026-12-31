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
