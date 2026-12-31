import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Runs the report's experiments on the EdgeLab source. From the root of the EdgeLab project:
//   npx vitest run --config report/experiments/vitest.config.ts
//   TIMING=1 npx vitest run --config report/experiments/vitest.config.ts timing
const at = (p: string) => fileURLToPath(new URL(p, import.meta.url))
export default defineConfig({
  root: at('../..'),
  resolve: { alias: { '@techstark/opencv-js': at('../../tests/opencv-node.ts'), '@': at('../../src'), '~tests': at('../../tests') } },
  test: { include: ['report/experiments/*.exp.ts'], environment: 'node', testTimeout: 600000 },
})
