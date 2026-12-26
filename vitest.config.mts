import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Keep other suites off the CPU during the scanner's wall-clock assertions.
    fileParallelism: false,
    coverage: {
      provider: 'v8',
      include: ['index.js', 'lib/**/*.js'],
      reporter: ['text', 'html'],
    },
  },
});
