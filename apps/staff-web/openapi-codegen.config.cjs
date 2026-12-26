/** Generates the types, endpoints and hooks of the REST API. Run it with `npm run generate`. */
module.exports = {
  schemaFile: "../../contracts/openapi.json",
  apiFile: "./src/api/emptyApi.ts",
  apiImport: "emptyApi",
  outputFile: "./src/api/generatedApi.ts",
  exportName: "generatedApi",
  hooks: true,
  // Queries of a controller are read again after a mutation of the same controller.
  tag: true,
};
