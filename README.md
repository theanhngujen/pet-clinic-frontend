# Staff web app

The React app for Admins, Veterinarians and Customer Service Staff. The [UI specifications](docs/ui/README.md) describe what each role can do with it. The [tech stack](docs/tech-stack.md) lists its libraries, and the [documentation](docs/README.md) the decisions behind it.

## Run locally

Install Node 24 and start the [backend](https://github.com/theanhngujen/pet-clinic-backend#run-locally) on port 8080. Then, at the root of this repository:

```sh
npm ci
npm run dev
```

Open <http://localhost:5173>. The development server passes `/api` on to the backend. Set `PHSMS_API_URL` when the backend listens elsewhere. On its first start the backend creates an Admin from the settings in its `.env`.

For bank transfers, set `PHSMS_PAYOS_RETURN_URL` of the backend to the page `/payment-return` of this app, such as <http://localhost:5173/payment-return>. PayOS leads the Customer there from its checkout page.

### With something to work with

A new backend has no Clinic, staff or Services. This command creates them through the API, on this computer only, and prints the passwords of the staff it creates. It needs the settings of the [flows against a real backend](#against-a-real-backend). What is already there stays as it is, so you can repeat it.

```sh
npm run seed:backend
```

Then sign in as `letan.quan1`, who works at the front desk, or as the Veterinarian `bacsi.quan1`.

### Without a backend

`npm run dev:mock` opens the app on <http://localhost:5174> with made-up data, to try the screens and their flow. The browser answers the requests to the API itself and keeps the data until you open <http://localhost:5174/?reset>.

Sign in with the password `mat-khau-thu` as one of these people:

| Username      | Role                                  |
| ------------- | ------------------------------------- |
| `lan`, `minh` | Customer Service Staff                |
| `admin`       | Admin, who cannot create a Customer   |
| `bacsi`       | Veterinarian, who has no features yet |

A bank transfer counts as paid about 8 seconds after its QR code appeared.

These phone numbers show the states of Customer lookup. Any other valid number has no Customer yet. The last four cause their trouble once after each page load.

| Phone number      | What happens                                                          |
| ----------------- | --------------------------------------------------------------------- |
| `0912 345 678`    | A Customer with all details                                           |
| `0987 654 321`    | A Customer without a name                                             |
| `+1 415 555 2671` | A Customer with a foreign number                                      |
| `0900 000 001`    | The lookup fails                                                      |
| `0900 000 002`    | A colleague creates the Customer before you save                      |
| `0900 000 003`    | The connection is lost while saving, and the Customer was created     |
| `0900 000 004`    | The connection is lost while saving, and the Customer was not created |

## Check a change

| Command                          | What it does                                                                                                                                        |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run build`                  | Checks the types and builds the production bundle                                                                                                   |
| `npm run lint`, `npm run format` | Lint rules, formatting                                                                                                                              |
| `npm test`                       | Component tests against a stubbed API                                                                                                               |
| `npm run test:e2e`               | Browser flows on the production bundle. Run `npx playwright install chromium` once, or set `PLAYWRIGHT_CHANNEL=chrome` to use the installed Chrome. |
| `npm run test:e2e:backend`       | Browser flows against a real backend, see below                                                                                                     |

### Against a real backend

`npm run test:e2e` answers the requests to the API itself. `npm run test:e2e:backend` sends them to a backend that you started on this computer, so it shows whether the app still works with that backend. It needs three settings:

| Variable               | Value                                                                                                 |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `PHSMS_API_URL`        | The address of the API, such as `http://localhost:8080`. Only `localhost` or `127.0.0.1` is accepted. |
| `PHSMS_ADMIN_USERNAME` | An Admin of that backend, such as the first one from its `.env`                                       |
| `PHSMS_ADMIN_PASSWORD` | The password of that Admin                                                                            |

As this Admin, the command creates its own Clinics and staff through the API, with new names in each run. As Customer Service Staff it creates Customers, with random phone numbers. It leaves all of them in that database.

## Where things are

The [folder structure](docs/folder-structure.md) says where each kind of file goes.

To add a feature to the menu, add it to `FEATURES` in `src/route/features.tsx` with its pages and the roles that may see them. State that a feature keeps between its pages belongs in a slice of the store, which empties them all when the person leaves, so that the next person at the computer does not see it.

## Update the contract

With the target backend running, save its OpenAPI document and generate the types again. Commit both, and copy `GLOSSARY.md` from the backend in the same change.

```sh
curl -s http://localhost:8080/v3/api-docs | npx prettier --parser json-stringify > contracts/openapi.json
npm run generate
```
