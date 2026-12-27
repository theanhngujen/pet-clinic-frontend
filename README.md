# Staff web app

The React app for Admins, Veterinarians and Customer Service Staff. It has [sign-in and the application shell](docs/ui/staff-sign-in.md) and [Customer lookup](docs/ui/customer-lookup.md). The [tech stack](docs/tech-stack.md) lists its libraries, and the [documentation](docs/README.md) the decisions behind it.

## Run locally

Install Node 24 and start the [backend](https://github.com/theanhngujen/pet-clinic-backend#run-locally) on port 8080. Then, at the root of this repository:

```sh
npm ci
npm run dev
```

Open <http://localhost:5173>. The development server passes `/api` on to the backend. Set `PHSMS_API_URL` when the backend listens elsewhere. On its first start the backend creates an Admin from the settings in its `.env`.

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

To add a feature to the menu, add it to `FEATURES` in `src/route/features.tsx` with its pages and the roles that may see them. State that a feature keeps between its pages belongs in a slice of the store that empties itself on `personLeft`, so that the next person at the computer does not see it.

## Update the contract

With the target backend running, save its OpenAPI document and generate the client again. Commit both, and copy `GLOSSARY.md` from the backend in the same change.

```sh
curl -s http://localhost:8080/v3/api-docs | npx prettier --parser json-stringify > contracts/openapi.json
npm run generate
```
