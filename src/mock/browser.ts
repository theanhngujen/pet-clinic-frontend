import { delay, http, HttpResponse } from "msw";
import { setupWorker } from "msw/browser";
import type { CreateCustomerRequest } from "@/api/generatedTypes";
import { FakeApi, type FakeStorage, normalize, refuse } from "./fakeApi";
import { pay } from "./invoiceHandlers";
import { type FakeDb, sampleDb } from "./sampleData";

const STORAGE_KEY = "pet-health.mock-data";
/** Long enough to see what a screen shows while it waits. */
const ANSWER_AFTER_MS = 500;
/** Long enough to see the QR code of a transfer before the bank confirms it. */
const TRANSFERRED_AFTER_MS = 8_000;
/** The app waits for a transfer when it read the Invoice so many times in a row, each so soon after the last. */
const READS_OF_WAITING = 3;
const READ_AGAIN_WITHIN_MS = 6_000;

/** Phone numbers that lead to the states a working API hardly ever shows. The README lists them. */
const LOOKUP_FAILS = "+84900000001";
const COLLEAGUE_IS_FASTER = "+84900000002";
const SAVED_WITHOUT_ANSWER = "+84900000003";
const NOT_SAVED_WITHOUT_ANSWER = "+84900000004";

/** Keeps the data in the browser, so that it outlives a reload and every tab sees the same. */
const browserStorage: FakeStorage = {
  read: () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    // A later version of the app may know more than what was stored.
    return { ...sampleDb(), ...(stored ? (JSON.parse(stored) as FakeDb) : {}) };
  },
  write: (db) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  },
  newId: () => crypto.randomUUID(),
};

/** Answers the requests to the API in the browser, so that the app runs without a backend. */
export async function startMockApi(): Promise<void> {
  if (new URLSearchParams(window.location.search).has("reset")) {
    localStorage.removeItem(STORAGE_KEY);
  }
  const api = new FakeApi(browserStorage);
  let reads = { visitId: "", times: 0, lastAt: 0 };
  const worker = setupWorker(
    // Answers nothing itself, so the next handler that matches does.
    http.all("*/api/*", () => delay(ANSWER_AFTER_MS)),
    ...troubles(api),
    http.get("*/api/v1/visits/:id/invoice", ({ params }) => {
      const visitId = String(params.id);
      const isAgain = reads.visitId === visitId && Date.now() - reads.lastAt < READ_AGAIN_WITHIN_MS;
      reads = { visitId, times: isAgain ? reads.times + 1 : 1, lastAt: Date.now() };
      // Cash and an edit ask for a Payment Link too, which nobody pays.
      if (reads.times >= READS_OF_WAITING) {
        confirmTransfer(api, visitId);
      }
    }),
    ...api.handlers,
  );
  await worker.start({ quiet: true });
}

/** Stands in for the Customer, who pays the Payment Link after a while. */
function confirmTransfer(api: FakeApi, visitId: string): void {
  const before = new Date(Date.now() - TRANSFERRED_AFTER_MS).toISOString();
  api.change((db) => {
    const invoice = db.invoices.find((one) => one.visitId === visitId);
    const requestedAt = invoice && db.paymentLinks[invoice.id];
    if (requestedAt && requestedAt < before) {
      pay(db, invoice, "BANK_TRANSFER");
    }
  });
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
