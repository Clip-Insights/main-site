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
    // Pure lib/ helpers must stay independent of generated Velite content at runtime
    // (both directly and transitively via lib/content-index.ts).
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
              group: ["**/content-index", "**/content-index.*", "./content-index", "./content-index.*"],
              allowTypeImports: true,
              message:
                "Pure lib/ helpers must not import lib/content-index.ts at runtime (it loads generated Velite content). Pass data in as parameters or use `import type`.",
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
      "@typescript-eslint/no-import-type-side-effects": "error",
      "no-restricted-syntax": [
        "error",
        {
          selector:
            'ImportExpression[source.value=/^(#site\\x2fcontent|velite|.*\\x2f\\.velite(\\x2f.*)?|.*\\x2fcontent-index(\\.[^\\x2f]+)?|next(\\x2f.*)?)$/]',
          message:
            "Pure lib/ helpers must not dynamically import generated Velite content, lib/content-index, or Next.js runtime modules.",
        },
        {
          // A template literal or variable would hide the module from the rule above.
          selector: 'ImportExpression[source.type!="Literal"]',
          message: "Dynamic imports in lib/ must name the module as a plain string.",
        },
      ],
    },
  },
  {
    // lib/content-index.ts wraps #site/content, but still must stay independent of Next.js runtime modules.
    files: ["lib/content-index.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "next",
              allowTypeImports: true,
              message:
                "lib/content-index.ts must stay independent of the Next.js runtime. Use `import type` for types only.",
            },
          ],
          patterns: [
            {
              group: ["next/*"],
              allowTypeImports: true,
              message:
                "lib/content-index.ts must stay independent of Next.js server/app runtime modules. Use `import type` for types only.",
            },
          ],
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: 'ImportExpression[source.value=/^next(\\x2f.*)?$/]',
          message:
            "lib/content-index.ts must not dynamically import Next.js runtime modules.",
        },
        {
          // A template literal or variable would hide the module from the rule above.
          selector: 'ImportExpression[source.type!="Literal"]',
          message: "Dynamic imports in lib/ must name the module as a plain string.",
        },
      ],
    },
  },
]);

export default eslintConfig;
