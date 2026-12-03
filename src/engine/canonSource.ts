import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CANON_PATH = path.resolve(__dirname, '../../CANON.md');

export const DEFAULT_CANON_MD = fs.readFileSync(CANON_PATH, 'utf8');
