import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".velite/**",
    ".qa/**",
    ".playwright-mcp/**",
  ]),
  {
    files: ["lib/**/*.{ts,tsx,js,mjs}"],
    ignores: ["lib/content-index.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "#site/content",
              allowTypeImports: true,
              message:
                "Pure lib/ helpers must stay independent of generated Velite content at runtime. Route runtime content access through lib/content-index.ts (or pass data in as parameters), or use `import type` for types only.",
            },
            {
              name: "velite",
              allowTypeImports: true,
              message:
                "Pure lib/ helpers must stay independent of Velite. Route generated content access through lib/content-index.ts.",
            },
            {
              name: "next",
              allowTypeImports: true,
              message:
                "Pure lib/ helpers must stay independent of the Next.js runtime. Pass Next.js values in as parameters or use `import type` for types only.",
            },
          ],
          patterns: [
            {
              group: ["**/.velite", "**/.velite/**"],
              allowTypeImports: true,
              message:
                "Pure lib/ helpers must stay independent of generated .velite artifacts. Route runtime content access through lib/content-index.ts (or pass data in as parameters).",
            },
            {
              group: ["next/*"],
              allowTypeImports: true,
              message:
                "Pure lib/ helpers must stay independent of Next.js server/app runtime modules. Pass Next.js values in as parameters or use `import type` for types only.",
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
