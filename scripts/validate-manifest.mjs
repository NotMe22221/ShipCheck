// Validates manifest.yml with Atlassian's @forge/manifest package (the same
// validation library the Forge CLI uses). Not a full substitute for `forge lint`,
// which also checks code and needs Node 22.23.4+/24.22.1+.
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { validate } = require('@forge/manifest');

const result = await validate(false, 'manifest.yml');
const errors = result.errors ?? [];
for (const e of errors) console.log(`${e.level ?? 'error'}: ${e.message}${e.reference ? ` (${e.reference})` : ''}`);
if (!result.success) {
  console.error('Manifest validation failed.');
  process.exit(1);
}
console.log(`Manifest valid (${errors.length} warnings/notes).`);
