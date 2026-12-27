import { TeamOutlined } from "@ant-design/icons";
import type { ReactNode } from "react";
import type { StaffMemberResponse } from "../api/generatedApi";
import { CustomersPage } from "../customers/CustomersPage";

type Role = StaffMemberResponse["role"];

interface Feature {
  path: string;
  /** Names the feature in the menu, the header and the translations. */
  name: "customers";
  icon: ReactNode;
  roles: readonly Role[];
  page: ReactNode;
}

/** What the menu offers, in its order. A person starts on the first feature of their role. */
export const FEATURES: readonly Feature[] = [
  {
    path: "/customers",
    name: "customers",
    icon: <TeamOutlined />,
    roles: ["CUSTOMER_SERVICE_STAFF", "ADMIN"],
    page: <CustomersPage />,
  },
];

export function featuresOf(role: Role): readonly Feature[] {
  return FEATURES.filter((feature) => feature.roles.includes(role));
}
