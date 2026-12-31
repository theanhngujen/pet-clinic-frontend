import { TeamOutlined } from "@ant-design/icons";
import type { ReactNode } from "react";
import type { RouteObject } from "react-router";
import type { StaffMemberResponse } from "@/api/generatedTypes";
import { CustomerLookupPage } from "@/screens/CustomerLookup/CustomerLookupPage";
import { CustomerProfilePage } from "@/screens/CustomerProfile/CustomerProfilePage";

type Role = StaffMemberResponse["role"];

interface Feature {
  path: string;
  /** Names the feature in the menu, the header and the translations. */
  name: "customers";
  icon: ReactNode;
  roles: readonly Role[];
  /** The pages below the path. The one without an address of its own opens from the menu. */
  pages: RouteObject[];
}

/** What the menu offers, in its order. A person starts on the first feature of their role. */
export const FEATURES: readonly Feature[] = [
  {
    path: "/customers",
    name: "customers",
    icon: <TeamOutlined />,
    roles: ["CUSTOMER_SERVICE_STAFF", "ADMIN"],
    pages: [
      { index: true, element: <CustomerLookupPage /> },
      { path: ":id", element: <CustomerProfilePage /> },
    ],
  },
];

export function featuresOf(role: Role): readonly Feature[] {
  return FEATURES.filter((feature) => feature.roles.includes(role));
}

/** The feature that the page of this address belongs to, whoever may see it. */
export function featureAt(pathname: string): Feature | undefined {
  return FEATURES.find(({ path }) => pathname === path || pathname.startsWith(`${path}/`));
}

export function maySee(role: Role, pathname: string): boolean {
  return featureAt(pathname)?.roles.includes(role) ?? false;
}
