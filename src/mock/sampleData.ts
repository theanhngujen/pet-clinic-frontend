import { today } from "@/utils/dates";
import type {
  ClinicAppointmentResponse,
  ClinicResponse,
  CustomerResponse,
  EarlierMicrochipNumberResponse,
  InvoiceLineResponse,
  InvoiceResponse,
  PetResponse,
  ServiceCategoryResponse,
  ServicePerformedResponse,
  ServiceResponse,
  StaffMemberResponse,
  VaccinationResponse,
  VisitResponse,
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
  microchip: {
    number: "900000000000001",
    implantedOn: "2023-07-01",
    visitId: null,
    clinicId: null,
    clinicName: null,
  },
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

const EMPTY_RECORD: VisitResponse["medicalRecord"] = {
  symptoms: null,
  diagnosis: null,
  treatmentPlan: null,
  internalNote: null,
  prescription: [],
  addenda: [],
};

export const rabies: VaccinationResponse = {
  id: "id-of-rabies",
  visitId: "id-of-past-visit",
  clinicId: clinic.id,
  clinicName: clinic.name,
  vaccineId: "id-of-rabies-vaccine",
  vaccineName: "Rabisin",
  // Already the next day in Vietnam.
  vaccinatedAt: "2026-03-09T18:30:00Z",
  nextDueDate: "2027-03-10",
  superseded: false,
};

export const pastVisit = visit("id-of-past-visit", mochi, {
  state: "COMPLETED",
  startedAt: "2026-03-09T18:00:00Z",
  completedAt: "2026-03-09T18:45:00Z",
  weightKg: 6.4,
  medicalRecord: { ...EMPTY_RECORD, diagnosis: "Khỏe mạnh" },
});

export function visit(
  id: string,
  { id: petId, name: petName, customerId }: PetResponse,
  details: Partial<VisitResponse> = {},
): VisitResponse {
  return {
    id,
    state: "OPEN",
    emergency: false,
    appointmentId: null,
    clinicId: clinic.id,
    clinicName: clinic.name,
    customerId,
    customerName: hoa.name,
    petId,
    petName,
    veterinarianId: veterinarian.id,
    veterinarianUsername: veterinarian.username,
    weightKg: null,
    startedAt: new Date().toISOString(),
    completedAt: null,
    medicalRecord: EMPTY_RECORD,
    surgeries: [],
    withoutAnesthesiaConsent: null,
    version: 0,
    ...details,
  };
}

export const examination = serviceCategory("id-of-examination", "Khám bệnh");
export const grooming = serviceCategory("id-of-grooming", "Grooming");
export const serviceCategories = [examination, grooming];

function serviceCategory(id: string, name: string): ServiceCategoryResponse {
  return { id, name, bookedByStaffOnly: false, active: true, version: 0 };
}

export const consultation = service("id-of-consultation", "Khám tổng quát", { price: 150_000 });
export const bath = service("id-of-bath", "Tắm sấy", {
  serviceCategoryId: grooming.id,
  weightTiers: [
    { minWeightKg: 0, maxWeightKg: 5, price: 200_000 },
    { minWeightKg: 5, maxWeightKg: null, price: 300_000 },
  ],
});
export const teethCleaning = service("id-of-teeth-cleaning", "Cạo vôi răng", {
  price: 800_000,
  requiresAnesthesia: true,
});
export const services = [consultation, bath, teethCleaning];

function service(
  id: string,
  name: string,
  details: Partial<ServiceResponse> = {},
): ServiceResponse {
  return {
    id,
    serviceCategoryId: examination.id,
    name,
    price: null,
    weightTiers: [],
    requiresAnesthesia: false,
    active: true,
    version: 0,
    ...details,
  };
}

/** What a Service costs for a Pet of this weight. */
export function priceOf({ price, weightTiers }: ServiceResponse, weightKg: number | null): number {
  const tier = weightTiers.find(
    ({ minWeightKg, maxWeightKg }) =>
      weightKg !== null &&
      weightKg >= minWeightKg &&
      (maxWeightKg === null || weightKg < maxWeightKg),
  );
  return price ?? tier?.price ?? 0;
}

export function servicePerformed(
  id: string,
  { id: serviceId, name: serviceName }: ServiceResponse,
  visitId: string,
  price: number,
  details: Partial<ServicePerformedResponse> = {},
): ServicePerformedResponse {
  return {
    id,
    visitId,
    serviceId,
    serviceName,
    listPrice: price,
    price,
    priceOverrideReason: null,
    addedByHand: true,
    addedAt: new Date().toISOString(),
    version: 0,
    ...details,
  };
}

/** What an Invoice charges for a Service. */
export function serviceLine(
  id: string,
  name: string,
  unitPrice: number,
  priceOverrideReason: string | null = null,
): InvoiceLineResponse {
  return {
    id,
    kind: "SERVICE",
    name,
    priceOverrideReason,
    quantity: 1,
    unitPrice,
    amount: unitPrice,
  };
}

export function medicineLine(
  id: string,
  name: string,
  unitPrice: number,
  quantity: number,
): InvoiceLineResponse {
  return {
    id,
    kind: "MEDICINE",
    name,
    priceOverrideReason: null,
    quantity,
    unitPrice,
    amount: unitPrice * quantity,
  };
}

export function invoice(
  id: string,
  { id: visitId, clinicId, clinicName, customerId, customerName, petId, petName }: VisitResponse,
  lines: InvoiceLineResponse[],
  details: Partial<InvoiceResponse> = {},
): InvoiceResponse {
  const subtotal = lines.reduce((sum, { amount }) => sum + amount, 0);
  return {
    id,
    visitId,
    clinicId,
    clinicName,
    customerId,
    customerName,
    petId,
    petName,
    state: "UNPAID",
    lines,
    subtotal,
    manualDiscount: null,
    total: subtotal - (details.manualDiscount?.amount ?? 0),
    issuedAt: new Date().toISOString(),
    paymentMethod: null,
    paidAt: null,
    refund: null,
    version: 0,
    ...details,
  };
}

/** @param startsAt a local time such as `2026-12-31T08:30` */
export function appointment(
  id: string,
  { id: petId, name: petName, customerId }: PetResponse,
  startsAt: string,
  details: Partial<ClinicAppointmentResponse> = {},
): ClinicAppointmentResponse {
  const { serviceCategoryId = examination.id } = details;
  return {
    id,
    state: "BOOKED",
    startsAt,
    customerId,
    customerName: hoa.name,
    petId,
    petName,
    serviceCategoryId,
    serviceCategoryName: serviceCategories.find((one) => one.id === serviceCategoryId)?.name ?? "",
    note: null,
    cancellationReason: null,
    ...details,
  };
}

/** What the API has stored. Its handlers change it in place. */
export interface FakeDb {
  /** Whose refresh token the browser holds. */
  signedInAs?: StaffMemberResponse | undefined;
  customers: CustomerResponse[];
  pets: PetResponse[];
  /** By the id of the Pet. */
  vaccinations: Record<string, VaccinationResponse[]>;
  /** By the id of the Pet, latest first. */
  earlierMicrochipNumbers: Record<string, EarlierMicrochipNumberResponse[]>;
  visits: VisitResponse[];
  servicesPerformed: ServicePerformedResponse[];
  appointments: ClinicAppointmentResponse[];
  invoices: InvoiceResponse[];
  /** When the open Payment Link of an Invoice was created, by the id of the Invoice. */
  paymentLinks: Record<string, string>;
}

export function sampleDb(): FakeDb {
  return structuredClone({
    customers: [hoa, withoutName, foreigner],
    pets: [mochi, miu],
    vaccinations: { [mochi.id]: [rabies] },
    earlierMicrochipNumbers: {},
    visits: [pastVisit],
    servicesPerformed: [
      servicePerformed("id-of-past-consultation", consultation, pastVisit.id, 150_000),
    ],
    appointments: [
      appointment("id-of-no-show", miu, `${today()}T08:00`, { state: "NO_SHOW" }),
      appointment("id-of-booked", mochi, `${today()}T09:30`, { note: "Bỏ ăn hai ngày" }),
    ],
    invoices: [
      invoice(
        "id-of-past-invoice",
        pastVisit,
        [serviceLine("id-of-past-line", consultation.name, 150_000)],
        {
          state: "PAID",
          issuedAt: "2026-03-09T18:45:00Z",
          paymentMethod: "CASH",
          paidAt: "2026-03-09T18:50:00Z",
          version: 1,
        },
      ),
    ],
    paymentLinks: {},
  });
}
