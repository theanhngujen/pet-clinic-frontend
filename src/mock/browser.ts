import { delay, http, HttpResponse } from "msw";
import { setupWorker } from "msw/browser";
import type {
  CreateCustomerRequest,
  CustomerResponse,
  StaffMemberResponse,
} from "@/api/generatedTypes";
import { FakeApi, type FakeData, foreigner, hoa, normalize, refuse, withoutName } from "./fakeApi";

const STORAGE_KEY = "pet-health.mock-data";
/** Long enough to see what a screen shows while it waits. */
const ANSWER_AFTER_MS = 500;

/** Phone numbers that lead to the states a working API hardly ever shows. The README lists them. */
const LOOKUP_FAILS = "+84900000001";
const COLLEAGUE_IS_FASTER = "+84900000002";
const SAVED_WITHOUT_ANSWER = "+84900000003";
const NOT_SAVED_WITHOUT_ANSWER = "+84900000004";

interface Stored {
  signedInAs?: StaffMemberResponse | undefined;
  customers: CustomerResponse[];
}

/** Keeps the data in the browser, so that it outlives a reload and every tab sees the same. */
const storedData: FakeData = {
  get signedInAs() {
    return read().signedInAs;
  },
  set signedInAs(signedInAs) {
    write({ ...read(), signedInAs });
  },
  get customers() {
    return read().customers;
  },
  set customers(customers) {
    write({ ...read(), customers });
  },
  newKey: () => crypto.randomUUID(),
};

function read(): Stored {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? (JSON.parse(stored) as Stored) : { customers: [hoa, withoutName, foreigner] };
}

function write(data: Stored): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/** Answers the requests to the API in the browser, so that the app runs without a backend. */
export async function startMockApi(): Promise<void> {
  if (new URLSearchParams(window.location.search).has("reset")) {
    localStorage.removeItem(STORAGE_KEY);
  }
  const api = new FakeApi(storedData);
  const worker = setupWorker(
    // Answers nothing itself, so the next handler that matches does.
    http.all("*/api/*", () => delay(ANSWER_AFTER_MS)),
    ...troubles(api),
    ...api.handlers,
  );
  await worker.start({ quiet: true });
}

/** Each trouble happens once after a page load, so that trying again shows the way out of it. */
function troubles(api: FakeApi) {
  const happened = new Set<string>();
  const happensNow = (trouble: string, phoneNumber: string | null) => {
    if (normalize(phoneNumber ?? "") !== trouble || happened.has(trouble)) {
      return false;
    }
    happened.add(trouble);
    return true;
  };

  return [
    http.get("*/api/v1/customers", ({ request }) =>
      happensNow(LOOKUP_FAILS, new URL(request.url).searchParams.get("phoneNumber"))
        ? refuse(503, "service-unavailable")
        : undefined,
    ),
    http.post("*/api/v1/customers", async ({ request }) => {
      const save = (await request.clone().json()) as CreateCustomerRequest;
      if (happensNow(COLLEAGUE_IS_FASTER, save.phoneNumber)) {
        api.create({ ...save, name: "Trần Văn An" });
        return undefined;
      }
      if (happensNow(SAVED_WITHOUT_ANSWER, save.phoneNumber)) {
        api.create(save);
        return HttpResponse.error();
      }
      return happensNow(NOT_SAVED_WITHOUT_ANSWER, save.phoneNumber)
        ? HttpResponse.error()
        : undefined;
    }),
  ];
}
