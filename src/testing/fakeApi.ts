import { setupServer } from "msw/node";
import type { CustomerResponse, StaffMemberResponse } from "@/api/generatedTypes";
import { FakeApi } from "@/mock/fakeApi";
import { type FakeDb, sampleDb } from "@/mock/sampleData";

export * from "@/mock/fakeApi";
export * from "@/mock/sampleData";

/** The API of the component tests, which see what the app sent and can answer a request themselves. */
class TestApi extends FakeApi {
  /** What the app sent, such as `POST /api/v1/auth/staff/refresh`. */
  readonly requests: string[] = [];
  readonly server = setupServer(...this.handlers);

  constructor(private readonly memory: { db: FakeDb; created: number }) {
    super({
      read: () => memory.db,
      write: (db) => {
        memory.db = db;
      },
      newId: () => {
        memory.created += 1;
        return memory.created === 1 ? "id-of-new" : `id-of-new-${memory.created}`;
      },
    });
    // Also counts what a test answers with a handler of its own.
    this.server.events.on("request:start", ({ request }) => {
      this.requests.push(`${request.method} ${new URL(request.url).pathname}`);
    });
  }

  /** What the API has stored, for tests to read and to change as a colleague would. */
  get db(): FakeDb {
    return this.memory.db;
  }

  get signedInAs(): StaffMemberResponse | undefined {
    return this.db.signedInAs;
  }

  set signedInAs(person: StaffMemberResponse | undefined) {
    this.db.signedInAs = person;
  }

  set customers(known: CustomerResponse[]) {
    this.db.customers = known;
  }

  expireAccessTokens(): void {
    this.accessTokens.clear();
  }

  countOf(request: string): number {
    return this.requests.filter((sent) => sent === request).length;
  }

  reset(): void {
    this.server.resetHandlers();
    this.memory.db = sampleDb();
    this.memory.created = 0;
    this.requests.length = 0;
    this.lookups.length = 0;
    this.saves.length = 0;
    this.accessTokens.clear();
  }
}

export const api = new TestApi({ db: sampleDb(), created: 0 });
