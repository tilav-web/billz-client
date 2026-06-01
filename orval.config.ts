import { defineConfig } from "orval";

/**
 * Backend OpenAPI (`/api/docs-json`) dan type-safe TanStack Query hook'lari +
 * TypeScript tiplar generatsiya qilinadi. Generatsiya qilingan kod qo'lda
 * tahrirlanmaydi (`src/lib/api/generated`).
 *
 * Ishlatish: backend ishlab turishi kerak, so'ng `npm run api:generate`.
 */
export default defineConfig({
  billz: {
    input: {
      target: process.env.OPENAPI_URL ?? "http://localhost:3000/api/docs-json",
    },
    output: {
      mode: "tags-split",
      target: "src/lib/api/generated/endpoints",
      schemas: "src/lib/api/generated/model",
      client: "react-query",
      httpClient: "fetch",
      clean: true,
      override: {
        mutator: {
          path: "src/lib/api/orval-mutator.ts",
          name: "orvalFetch",
        },
        query: {
          useQuery: true,
          useInfinite: false,
        },
      },
    },
  },
});
