#!/usr/bin/env node
// The `valhalla` command: runs src/cli/index.ts through tsx's own CLI script with this same Node.
// Spawning node directly (not node_modules/.bin/tsx.cmd) is what works on Windows: Node refuses to spawn a .cmd
// without a shell (EINVAL), and a shell would re-parse the arguments.
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cliEntry = path.join(repoRoot, 'src', 'cli', 'index.ts');
const tsxCli = createRequire(path.join(repoRoot, 'package.json')).resolve('tsx/cli');

const result = spawnSync(process.execPath, [tsxCli, cliEntry, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: process.env,
});

if (result.error) {
  console.error(`[valhalla] Failed to launch CLI: ${result.error.message}`);
  process.exit(1);
}

process.exit(result.status ?? 0);
