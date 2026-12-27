import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

const otherFolder = { regex: "^\\.\\./", message: "Import from another folder with @/." };
const otherScreen = {
  regex: "^@/screens/",
  message: "Screens do not import from each other. Move what they share to src/components.",
};

export default defineConfig(
  globalIgnores([
    "dist",
    "playwright-report",
    "test-results",
    "prototypes",
    "src/api/generatedApi.ts",
  ]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.strictTypeChecked, reactHooks.configs.flat.recommended],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
    },
  },
  // Where imports may come from (docs/folder-structure.md).
  {
    files: ["src/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [otherFolder] }] },
  },
  {
    files: ["src/screens/**"],
    rules: { "no-restricted-imports": ["error", { patterns: [otherFolder, otherScreen] }] },
  },
  {
    files: ["src/screens/*/components/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [{ ...otherFolder, regex: "^\\.\\./\\.\\./" }, otherScreen] },
      ],
    },
  },
);
