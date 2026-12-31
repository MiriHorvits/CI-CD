#!/usr/bin/env node
/**
 * Build step: copies the runtime source into dist/ and stamps a version file.
 * Keeps the deploy artifact self-contained and independent of dev tooling.
 */
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const DIST = join(ROOT, 'dist');

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

cpSync(join(ROOT, 'src'), join(DIST, 'src'), { recursive: true });
cpSync(join(ROOT, 'public'), join(DIST, 'public'), { recursive: true });

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const version = {
  name: pkg.name,
  version: pkg.version,
  commit: process.env.GITHUB_SHA ?? 'local',
  builtAt: new Date().toISOString(),
};
writeFileSync(join(DIST, 'version.json'), JSON.stringify(version, null, 2));

console.log(`build ok -> dist/ (${version.version} @ ${version.commit.slice(0, 7)})`);
