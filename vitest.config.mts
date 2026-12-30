import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Keep other suites off the CPU during the scanner's wall-clock assertions.
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      // Count the published code once, even when a test imports a private module directly.
      include: ['index.js'],
      reporter: ['text', 'html'],
    },
  },
});
