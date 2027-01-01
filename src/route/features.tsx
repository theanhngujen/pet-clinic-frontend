import {
  CalendarOutlined,
  FileTextOutlined,
  MedicineBoxOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import type { ComponentType, ReactNode } from "react";
import type { RouteObject } from "react-router";
import type { StaffMemberResponse } from "@/api/generatedTypes";
import { CustomerLookupPage } from "@/screens/CustomerLookup/CustomerLookupPage";

type Role = StaffMemberResponse["role"];

interface Feature {
  path: string;
  /** Names the feature in the menu, the header and the translations. */
  name: "customers" | "appointments" | "visits" | "invoices";
  icon: ReactNode;
  roles: readonly Role[];
  /** The pages below the path. The one without an address of its own opens from the menu. */
  pages: RouteObject[];
  /** Its pages below other paths. */
  elsewhere?: Area[];
}

interface Area {
  path: string;
  pages: RouteObject[];
}

/** Downloads a page when it opens for the first time, so that the first page of the app does not wait for it. */
function lazily(load: () => Promise<ComponentType>): RouteObject["lazy"] {
  return async () => ({ Component: await load() });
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
      {
        path: ":id",
        lazy: lazily(
          async () =>
            (await import("@/screens/CustomerProfile/CustomerProfilePage")).CustomerProfilePage,
        ),
      },
    ],
    elsewhere: [
      {
        path: "/pets",
        pages: [
          {
            path: ":petId",
            lazy: lazily(
              async () => (await import("@/screens/PetProfile/PetProfilePage")).PetProfilePage,
            ),
          },
          {
            path: ":petId/visits/:visitId",
            lazy: lazily(async () => (await import("@/screens/Visit/VisitPage")).VisitPage),
          },
          {
            path: ":petId/visits/:visitId/invoice",
            lazy: lazily(async () => (await import("@/screens/Invoice/InvoicePage")).InvoicePage),
          },
        ],
      },
    ],
  },
  {
    path: "/appointments",
    name: "appointments",
    icon: <CalendarOutlined />,
    roles: ["CUSTOMER_SERVICE_STAFF"],
    pages: [
      {
        index: true,
        lazy: lazily(
          async () => (await import("@/screens/Appointments/AppointmentsPage")).AppointmentsPage,
        ),
      },
    ],
  },
  {
    path: "/visits",
    name: "visits",
    icon: <MedicineBoxOutlined />,
    roles: ["CUSTOMER_SERVICE_STAFF"],
    pages: [
      {
        index: true,
        lazy: lazily(async () => (await import("@/screens/Visits/VisitsPage")).VisitsPage),
      },
    ],
  },
  {
    path: "/invoices",
    name: "invoices",
    icon: <FileTextOutlined />,
    roles: ["CUSTOMER_SERVICE_STAFF"],
    pages: [
      {
        index: true,
        lazy: lazily(async () => (await import("@/screens/Invoices/InvoicesPage")).InvoicesPage),
      },
    ],
  },
];

export function areasOf({ path, pages, elsewhere = [] }: Feature): Area[] {
  return [{ path, pages }, ...elsewhere];
}

export function featuresOf(role: Role): readonly Feature[] {
  return FEATURES.filter((feature) => feature.roles.includes(role));
}

/** The feature that the page of this address belongs to, whoever may see it. */
export function featureAt(pathname: string): Feature | undefined {
  return FEATURES.find((feature) =>
    areasOf(feature).some(({ path }) => pathname === path || pathname.startsWith(`${path}/`)),
  );
}

export function maySee(role: Role, pathname: string): boolean {
  return featureAt(pathname)?.roles.includes(role) ?? false;
}
