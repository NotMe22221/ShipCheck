// Local build smoke test. Forge bundles the app itself during `forge deploy`;
// this script checks that both entry points (resolver and UI Kit frontend)
// compile and resolve all imports, writing throwaway bundles to .build-check/.
import { build } from 'esbuild';
import { rmSync } from 'node:fs';

const outdir = '.build-check';
rmSync(outdir, { recursive: true, force: true });

const common = { bundle: true, logLevel: 'info', target: 'es2022', outdir };

await build({
  ...common,
  entryPoints: { resolver: 'src/index.ts' },
  platform: 'node',
  format: 'cjs',
  external: ['@forge/api', '@forge/resolver'],
});

await build({
  ...common,
  entryPoints: { frontend: 'src/frontend/index.tsx' },
  platform: 'browser',
  format: 'esm',
  jsx: 'transform',
});

console.log('Build check passed: resolver and frontend bundled.');
