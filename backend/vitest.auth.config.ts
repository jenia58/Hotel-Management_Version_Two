import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    fileParallelism: false,
    include: ["tests/auth/**/*.test.ts"],
    setupFiles: ["./tests/auth/auth-test.setup.ts"],
  },
});
