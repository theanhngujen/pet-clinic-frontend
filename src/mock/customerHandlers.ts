import { HttpResponse } from "msw";
import type {
  ChangePhoneNumberRequest,
  CreateCustomerRequest,
  EditCustomerDetailsRequest,
} from "@/api/generatedTypes";
import { type FakeApi, FRONT_DESK, FRONT_DESK_AND_ADMIN, normalize, refuse } from "./fakeApi";

/** Customers and the list of their Pets. */
export function customerHandlers(api: FakeApi) {
  return [
    api.on("get", "/customers", FRONT_DESK_AND_ADMIN, ({ query, db }) => {
      const phoneNumber = query.get("phoneNumber");
      api.lookups.push(phoneNumber);
      const e164 = normalize(phoneNumber ?? "");
      return e164
        ? HttpResponse.json(db.customers.filter((one) => one.phoneNumber === e164))
        : refuse(400, "invalid-phone-number");
    }),
    api.on("post", "/customers", FRONT_DESK, ({ body, db }) => {
      const save = body as CreateCustomerRequest;
      api.saves.push(save);
      const e164 = normalize(save.phoneNumber);
      if (db.customers.some((one) => one.phoneNumber === e164)) {
        return refuse(409, "duplicate-phone");
      }
      const created = api.create(save);
      db.customers = api.storage.read().customers;
      return HttpResponse.json(created, { status: 201 });
    }),
    api.on("get", "/customers/:id", FRONT_DESK_AND_ADMIN, ({ params, db }) => {
      const found = db.customers.find(({ id }) => id === params.id);
      return found ? HttpResponse.json(found) : refuse(404, "customer-not-found");
    }),
    api.on("put", "/customers/:id", FRONT_DESK, ({ params, body, db }) => {
      const { version, name, email = null, address = null } = body as EditCustomerDetailsRequest;
      const found = db.customers.find(({ id }) => id === params.id);
      if (!found) {
        return refuse(404, "customer-not-found");
      }
      if (found.version !== version) {
        return refuse(409, "concurrent-modification");
      }
      Object.assign(found, { name, email, address, version: version + 1 });
      return HttpResponse.json(found);
    }),
    api.on("post", "/customers/:id/change-phone-number", FRONT_DESK, ({ params, body, db }) => {
      const { version, phoneNumber } = body as ChangePhoneNumberRequest;
      const found = db.customers.find(({ id }) => id === params.id);
      const e164 = normalize(phoneNumber);
      if (!found) {
        return refuse(404, "customer-not-found");
      }
      if (!e164) {
        return refuse(400, "invalid-phone-number");
      }
      const holder = db.customers.find((one) => one.phoneNumber === e164 && one !== found);
      if (holder && db.pets.some(({ customerId }) => customerId === holder.id)) {
        return refuse(409, "duplicate-phone");
      }
      if (found.version !== version) {
        return refuse(409, "concurrent-modification");
      }
      db.customers = db.customers.filter((one) => one !== holder);
      Object.assign(found, {
        phoneNumber: e164,
        hasCustomerAccount: false,
        version: version + 1,
      });
      return HttpResponse.json(found);
    }),
    api.on("get", "/customers/:id/pets", FRONT_DESK_AND_ADMIN, ({ params, db }) =>
      db.customers.some(({ id }) => id === params.id)
        ? HttpResponse.json(
            db.pets.filter(
              ({ customerId, status }) => customerId === params.id && status === "ACTIVE",
            ),
          )
        : refuse(404, "customer-not-found"),
    ),
  ];
}
