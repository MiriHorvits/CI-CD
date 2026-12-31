#!/usr/bin/env node
/**
 * Starts the server and keeps it alive: restarts on crash, and ignores
 * terminal close (detached). Use this when you want the shop to stay up
 * after closing the terminal window.
 */
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENTRY = path.join(ROOT, 'src', 'server.js');

let child = null;
let stopping = false;

function launch() {
  child = spawn(process.execPath, [ENTRY], {
    cwd: ROOT,
    stdio: 'inherit',
    detached: true,
    env: { ...process.env },
  });

  child.on('exit', (code) => {
    if (stopping) return;
    console.error(`server exited (code ${code}), restarting in 1s...`);
    setTimeout(launch, 1000);
  });
}

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    stopping = true;
    child?.kill();
    process.exit(0);
  });
}

launch();
