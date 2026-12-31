# Folder Structure

This repository holds one application, the staff web app, so its files are at the root.

```text
src/
├── screens/        # one folder for each screen
│   ├── SignIn/
│   ├── Home/       # the first page of a role without screens
│   ├── CustomerLookup/
│   │   ├── CustomerLookupPage.tsx
│   │   ├── customerLookup.test.tsx
│   │   └── components/     # used by this screen only
│   └── CustomerProfile/
├── layout/         # the frame around the screens: menu, header, waiting page
├── route/          # addresses, the menu of each role and the check for a Sign-In
├── store/          # Redux: configuration, slices and actions
├── components/     # used by several screens or by the layout
├── api/            # axios, one module of API functions for each area, the generated types and API errors
├── i18n/           # Vietnamese and English
├── hooks/          # React hooks used in several places
├── utils/          # functions without React, such as the format of a phone number
├── assets/
│   ├── styles/     # one CSS file for each component of Ant Design that is changed
│   └── images/
├── mock/           # the stubbed API, also for `npm run dev:mock`
├── testing/        # helpers for component tests
├── App.tsx
├── createApp.tsx   # connects the routes, the store and the other tabs
├── main.tsx
├── global.css      # design tokens
└── theme.ts        # the theme of Ant Design, which reads the tokens
e2e/                # browser flows with a stubbed API
e2e-backend/        # browser flows against a real backend
scripts/            # commands for developers, such as `npm run seed:backend`
contracts/          # the OpenAPI document of the backend
docs/
```

Create a folder when its first file exists.

## Where a file goes

- **Screen.** Give each screen a folder directly in `screens/`. Name it like its component and begin with what it shows, such as `CustomerLookup` and `CustomerProfile`, so that related screens stand together. Think about groups again at about 20 screens.
- **Component of one screen.** Put it in the `components/` folder of that screen. Move it to `src/components/` when a second screen needs it. Screens do not import from each other, and ESLint reports it when one does.
- **State.** All of Redux is in `store/`, also the slice and the actions that only one screen uses. The store empties every slice but the Sign-In when the person leaves, so that the next person at the computer does not see what they did.
- **Translations.** Keep one file for each language, with a section for each screen. Split a file at about 500 lines.
- **Tests.** Put a component test beside the screen it tests, and a browser flow in `e2e/`. A flow belongs in `e2e-backend/` only if a stubbed answer could hide a difference, because these flows are slower than all others.

## Imports

Import from another folder of `src/` with `@/`, such as `@/api/apiError`. Inside one screen, use `./` and `../`.
