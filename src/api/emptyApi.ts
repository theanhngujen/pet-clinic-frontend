import { createApi } from "@reduxjs/toolkit/query/react";
import { signedInBaseQuery } from "./signedInBaseQuery";

/** The API without endpoints. The generated file adds them, so import `generatedApi` instead. */
export const emptyApi = createApi({
  reducerPath: "api",
  baseQuery: signedInBaseQuery,
  endpoints: () => ({}),
});
