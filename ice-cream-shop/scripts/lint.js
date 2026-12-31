#!/usr/bin/env node
/**
 * Minimal dependency-free lint gate for CI:
 * - every .js file must parse (syntax check via dynamic import in a child process)
 * - no file may contain tabs in indentation
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const SKIP = new Set(['node_modules', '.git', 'dist', 'coverage']);

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    if (SKIP.has(entry)) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (extname(full) === '.js') out.push(full);
  }
  return out;
}

const files = walk(ROOT);
let failed = false;

for (const file of files) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (err) {
    failed = true;
    console.error(`syntax error: ${file}\n${err.stderr?.toString() ?? err.message}`);
  }

  const source = readFileSync(file, 'utf8');
  if (/^\t/m.test(source)) {
    failed = true;
    console.error(`tab indentation: ${file}`);
  }
}

if (failed) {
  process.exit(1);
}

console.log(`lint ok (${files.length} files)`);
