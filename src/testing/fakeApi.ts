import { setupServer } from "msw/node";
import type { CustomerResponse, StaffMemberResponse } from "@/api/generatedTypes";
import { FakeApi, foreigner, hoa, withoutName } from "@/mock/fakeApi";

export * from "@/mock/fakeApi";

const customers = [hoa, withoutName, foreigner];

/** The API of the component tests, which see what the app sent and can answer a request themselves. */
class TestApi extends FakeApi {
  /** What the app sent, such as `POST /api/v1/auth/staff/refresh`. */
  readonly requests: string[] = [];
  readonly server = setupServer(...this.handlers);

  constructor() {
    super({ signedInAs: undefined, customers, newKey: () => "new" });
    // Also counts what a test answers with a handler of its own.
    this.server.events.on("request:start", ({ request }) => {
      this.requests.push(`${request.method} ${new URL(request.url).pathname}`);
    });
  }

  get signedInAs(): StaffMemberResponse | undefined {
    return this.data.signedInAs;
  }

  set signedInAs(person: StaffMemberResponse | undefined) {
    this.data.signedInAs = person;
  }

  set customers(known: CustomerResponse[]) {
    this.data.customers = known;
  }

  expireAccessTokens(): void {
    this.accessTokens.clear();
  }

  countOf(request: string): number {
    return this.requests.filter((sent) => sent === request).length;
  }

  reset(): void {
    this.server.resetHandlers();
    this.data.signedInAs = undefined;
    this.data.customers = customers;
    this.requests.length = 0;
    this.lookups.length = 0;
    this.saves.length = 0;
    this.accessTokens.clear();
  }
}

export const api = new TestApi();
