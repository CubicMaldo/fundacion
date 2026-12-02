import js from "@eslint/js";
import eslintPluginPrettier from "eslint-plugin-prettier/recommended";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

const serverOnlyImport = {
  name: "server-only",
  message:
    "TanStack Start does not use the Next.js `server-only` package. Rename the module to `*.server.ts` or mark it with `@tanstack/react-start/server-only`.",
};

export default tseslint.config(
  {
    ignores: [
      "dist/",
      ".output/",
      ".vinxi/",
      ".vitest/",
      ".impeccable/",
      ".agents/",
      ".claude/",
      ".vercel/",
      ".wrangler/",
      ".tanstack/",
      "floorplan/",
      "src/routeTree.gen.ts",
    ],
  },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "no-restricted-imports": [
        "error",
        {
          paths: [serverOnlyImport],
        },
      ],
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      "@typescript-eslint/ban-ts-comment": [
        "error",
        { "ts-ignore": true, "ts-nocheck": true, "ts-expect-error": "allow-with-description" },
      ],
    },
  },
  {
    files: ["src/routes/**/*.{ts,tsx}", "src/components/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            serverOnlyImport,
            {
              name: "react",
              importNames: ["useEffect", "useLayoutEffect"],
              message:
                "No effects in product UI. Load data with a route `loader` or `useQuery`; put browser subscriptions and guards in a hook under `src/hooks/`.",
            },
          ],
        },
      ],
      "no-restricted-properties": [
        "error",
        {
          object: "React",
          property: "useEffect",
          message:
            "No effects in product UI. Use a route `loader`, `useQuery` or a hook in `src/hooks/`.",
        },
        {
          object: "React",
          property: "useLayoutEffect",
          message:
            "No effects in product UI. Use a route `loader`, `useQuery` or a hook in `src/hooks/`.",
        },
      ],
    },
  },
  eslintPluginPrettier,
);
