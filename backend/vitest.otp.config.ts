import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    fileParallelism: false,
    setupFiles: ["./tests/otp/otp-test.setup.ts"],
    include: ["tests/otp/**/*.test.ts"],
  },
});
