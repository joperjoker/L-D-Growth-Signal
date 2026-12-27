import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const text = rel => readFile(new URL(rel,import.meta.url),'utf8');
const base = await text('../firestore.rules');
const marker = '    match /{any=**}';
if (base.split(marker).length !== 2) throw Error('Unexpected participant Rules');
const fragment = await text('./operator.rules');
export const rules = base.replace(marker, () => fragment + marker);
console.log('Combined emulator Rules SHA-256',createHash('sha256').update(rules).digest('hex'));
