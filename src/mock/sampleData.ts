import type {
  ClinicResponse,
  CustomerResponse,
  PetResponse,
  StaffMemberResponse,
} from "@/api/generatedTypes";

export const PASSWORD = "mat-khau-thu";

export const clinic: ClinicResponse = {
  id: "c1",
  name: "Pet Health Quận 1",
  address: "1 Lê Lợi",
  phone: "02838000000",
  active: true,
  version: 0,
};

export const lan = staffMember("lan", "CUSTOMER_SERVICE_STAFF", clinic.id);
export const minh = staffMember("minh", "CUSTOMER_SERVICE_STAFF", clinic.id);
export const admin = staffMember("admin", "ADMIN", null);
export const veterinarian = staffMember("bacsi", "VETERINARIAN", clinic.id);
export const staff = [lan, minh, admin, veterinarian];

function staffMember(
  username: string,
  role: StaffMemberResponse["role"],
  clinicId: string | null,
): StaffMemberResponse {
  return { id: `id-of-${username}`, username, role, clinicId, active: true, version: 0 };
}

export const hoa = customer("id-of-hoa", {
  name: "Nguyễn Thị Hoa",
  phoneNumber: "+84912345678",
  email: "hoa@example.com",
  address: "12 Nguyễn Huệ",
});
export const withoutName = customer("id-of-khong-ten", {
  name: null,
  phoneNumber: "+84987654321",
  hasCustomerAccount: true,
});
export const foreigner = customer("id-of-foreigner", { name: "Ann", phoneNumber: "+14155552671" });

export function customer(
  id: string,
  details: Pick<CustomerResponse, "name" | "phoneNumber"> & Partial<CustomerResponse>,
): CustomerResponse {
  return { id, email: null, address: null, hasCustomerAccount: false, version: 0, ...details };
}

export const mochi = pet("id-of-mochi", {
  customerId: hoa.id,
  name: "Mochi",
  species: "DOG",
  breed: "Poodle",
  sex: "MALE",
  dateOfBirth: "2023-04-12",
});
export const miu = pet("id-of-miu", { customerId: hoa.id, name: "Miu", species: "CAT" });

export function pet(
  id: string,
  details: Pick<PetResponse, "customerId" | "name" | "species"> & Partial<PetResponse>,
): PetResponse {
  return {
    id,
    breed: null,
    sex: null,
    dateOfBirth: null,
    status: "ACTIVE",
    photoUrl: null,
    microchip: null,
    version: 0,
    ...details,
  };
}

/** What the API has stored. Its handlers change it in place. */
export interface FakeDb {
  /** Whose refresh token the browser holds. */
  signedInAs?: StaffMemberResponse | undefined;
  customers: CustomerResponse[];
  pets: PetResponse[];
}

export function sampleDb(): FakeDb {
  return structuredClone({
    customers: [hoa, withoutName, foreigner],
    pets: [mochi, miu],
  });
}
