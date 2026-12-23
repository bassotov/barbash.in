import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // The skill's own code, copied by scripts/wrapped-boards.mjs.
    "public/wrapped-skill/**",
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Vendored from the bklit registry. Update with the shadcn CLI, do not hand-fix.
    "src/components/charts/**",
  ]),
]);

export default eslintConfig;
