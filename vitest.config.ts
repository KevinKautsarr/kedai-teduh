import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    testTimeout: 20_000,
    include: ['tests/unit/**/*.test.ts'],
  },
});
