import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..');

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? filesUnder(p) : [p];
  });
}

describe('production guard', () => {
  const srcFiles = filesUnder(join(root, 'src'));

  it('src never imports test fixtures or demo data', () => {
    for (const file of srcFiles) {
      const text = readFileSync(file, 'utf8');
      expect(text, file).not.toMatch(/from ['"][^'"]*(test|fixtures?|demo)[^'"]*['"]/i);
      expect(text, file).not.toMatch(/NWN-\d+/);
    }
  });

  it('src and manifest contain no Jira-key-shaped sample data', () => {
    // Shipped code must not carry sample claims or placeholder keys such as "ABC-123".
    const keyShaped = /\b[A-Z][A-Z0-9_]+-[0-9]+\b/;
    for (const file of [...srcFiles, join(root, 'manifest.yml')]) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(keyShaped);
    }
  });

  it('src contains no sample, demo or fictional wording', () => {
    for (const file of srcFiles) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(/\b(sample|demo|fictional|lorem|for example)\b/i);
    }
  });

  it('the input placeholder is a format hint, not a fake claim', () => {
    const ui = readFileSync(join(root, 'src', 'frontend', 'index.tsx'), 'utf8');
    expect(ui).toContain("const PLACEHOLDER = 'One claim per line, Jira keys in [brackets]';");
  });

  it('the resolver reads Jira only as the current user', () => {
    const text = readFileSync(join(root, 'src', 'index.ts'), 'utf8');
    expect(text).toContain('api.asUser()');
    expect(text).not.toContain('asApp(');
  });

  it('the manifest requests only the read-only read:jira-work scope', () => {
    const manifest = readFileSync(join(root, 'manifest.yml'), 'utf8');
    const scopeBlock = manifest.split('scopes:')[1]?.split(/\napp:/)[0] ?? '';
    const scopes = [...scopeBlock.matchAll(/^\s*-\s*([\w:.-]+)\s*$/gm)].map((m) => m[1]);
    expect(scopes).toEqual(['read:jira-work']);
    expect(manifest).not.toMatch(/external:|fetch:\s*\n\s*backend/);
  });

  it('src makes no external network calls or AI API calls', () => {
    for (const file of srcFiles) {
      const text = readFileSync(file, 'utf8');
      expect(text, file).not.toMatch(/\bfetch\(|https?:\/\/(?!example)|openai|anthropic|@forge\/llm/i);
    }
  });
});
