import { http, HttpResponse } from "msw";
import type {
  CorrectMicrochipNumberRequest,
  EditPetRequest,
  PetRequest,
  PetResponse,
  RecordMicrochipRequest,
} from "@/api/generatedTypes";
import { type FakeApi, FRONT_DESK, FRONT_DESK_AND_ADMIN, refuse } from "./fakeApi";
import { type FakeDb, pet } from "./sampleData";

/** Object storage has another origin than the app, which would only add preflight requests here. */
const STORAGE = "/photo-storage";
/** Shown for an uploaded photo, whatever it shows, since the browser has little room for photos. */
const PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#cfdfdb"/><g fill="#176453"><circle cx="30" cy="42" r="9"/><circle cx="44" cy="29" r="9"/><circle cx="60" cy="29" r="9"/><circle cx="73" cy="42" r="9"/><ellipse cx="51" cy="64" rx="20" ry="16"/></g></svg>',
)}`;

/** The profile of a Pet: its details, photo, Microchip and history. */
export function petHandlers(api: FakeApi) {
  const uploaded = new Set<string>();

  /** Answers a change of one Pet, unless there is none or `refusal` says no. */
  const change = (
    method: "post" | "put",
    path: string,
    apply: (found: PetResponse, body: unknown, db: FakeDb, sender: string) => Response | undefined,
    status = 200,
  ) =>
    api.on(method, `/pets/:id${path}`, FRONT_DESK, ({ params, body, db, sender }) => {
      const found = db.pets.find(({ id }) => id === params.id);
      if (!found) {
        return refuse(404, "pet-not-found");
      }
      const expected = (body as { version?: number } | undefined)?.version;
      if (expected !== undefined && expected !== found.version) {
        return refuse(409, "concurrent-modification");
      }
      const refusal = apply(found, body, db, sender.username);
      if (refusal) {
        return refusal;
      }
      found.version += 1;
      return HttpResponse.json(found, { status });
    });

  const refusalOfNumber = (found: PetResponse, number: string, db: FakeDb) => {
    if (found.status !== "ACTIVE") {
      return refuse(409, "pet-not-active");
    }
    if (!/^[0-9]{15}$/.test(number)) {
      return refuse(400, "invalid-microchip-number");
    }
    return db.pets.some(
      (one) => one !== found && one.status === "ACTIVE" && one.microchip?.number === number,
    )
      ? refuse(409, "duplicate-microchip")
      : undefined;
  };

  return [
    api.on("get", "/pets", FRONT_DESK_AND_ADMIN, ({ query, db }) =>
      HttpResponse.json(
        db.pets.filter(({ microchip }) => microchip?.number === query.get("microchipNumber")),
      ),
    ),
    api.on("post", "/customers/:id/pets", FRONT_DESK, ({ params, body, db }) => {
      const { name, species, breed = null, sex = null, dateOfBirth = null } = body as PetRequest;
      const added = pet(api.storage.newId(), {
        customerId: params.id ?? "",
        name,
        species: species as PetResponse["species"],
        breed,
        sex,
        dateOfBirth,
      });
      db.pets.push(added);
      return HttpResponse.json(added, { status: 201 });
    }),
    api.on("get", "/pets/:id", FRONT_DESK_AND_ADMIN, ({ params, db }) => {
      const found = db.pets.find(({ id }) => id === params.id);
      return found ? HttpResponse.json(found) : refuse(404, "pet-not-found");
    }),
    change("put", "", (found, body) => {
      const {
        name,
        species,
        breed = null,
        sex = null,
        dateOfBirth = null,
      } = body as EditPetRequest;
      Object.assign(found, { name, species, breed, sex, dateOfBirth });
      return undefined;
    }),
    ...(["DECEASED", "NO_LONGER_OWNED"] as const).map((status) =>
      change("post", `/mark-${status.toLowerCase().replaceAll("_", "-")}`, (found) => {
        if (found.status !== "ACTIVE") {
          return refuse(409, "pet-not-active");
        }
        found.status = status;
        return undefined;
      }),
    ),
    api.on("post", "/pets/:id/photo-uploads", FRONT_DESK, () => {
      const photoId = api.storage.newId();
      return HttpResponse.json({
        photoId,
        uploadUrl: `${window.location.origin}${STORAGE}/${photoId}?signature=secret`,
      });
    }),
    http.put(`*${STORAGE}/:photoId`, ({ params }) => {
      uploaded.add(String(params.photoId));
      return new HttpResponse(null, { status: 200 });
    }),
    change("put", "/photo", (found, body) => {
      if (!uploaded.has((body as { photoId: string }).photoId)) {
        return refuse(409, "photo-not-uploaded");
      }
      found.photoUrl = PLACEHOLDER;
      return undefined;
    }),
    change(
      "post",
      "/microchip",
      (found, body, db) => {
        const { number, implantedOn = null } = body as RecordMicrochipRequest;
        if (found.microchip) {
          return refuse(409, "pet-already-has-microchip");
        }
        const refusal = refusalOfNumber(found, number, db);
        if (!refusal) {
          found.microchip = {
            number,
            implantedOn,
            visitId: null,
            clinicId: null,
            clinicName: null,
          };
        }
        return refusal;
      },
      201,
    ),
    change("post", "/microchip/correct", (found, body, db, sender) => {
      const { number, reason } = body as CorrectMicrochipNumberRequest;
      if (!found.microchip) {
        return refuse(409, "pet-has-no-microchip");
      }
      const refusal = refusalOfNumber(found, number, db);
      if (!refusal) {
        db.earlierMicrochipNumbers[found.id] = [
          {
            number: found.microchip.number,
            replacedBy: `id-of-${sender}`,
            replacedByUsername: sender,
            replacedAt: new Date().toISOString(),
            reason,
          },
          ...(db.earlierMicrochipNumbers[found.id] ?? []),
        ];
        found.microchip.number = number;
      }
      return refusal;
    }),
    api.on("get", "/pets/:id/microchip/earlier-numbers", FRONT_DESK_AND_ADMIN, ({ params, db }) =>
      HttpResponse.json(db.earlierMicrochipNumbers[params.id ?? ""] ?? []),
    ),
    api.on("get", "/pets/:id/vaccinations", FRONT_DESK_AND_ADMIN, ({ params, db }) =>
      HttpResponse.json(db.vaccinations[params.id ?? ""] ?? []),
    ),
    api.on("get", "/pets/:id/visits", FRONT_DESK_AND_ADMIN, ({ params, db }) =>
      HttpResponse.json(
        db.visits
          .filter(({ petId }) => petId === params.id)
          .sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
      ),
    ),
  ];
}
