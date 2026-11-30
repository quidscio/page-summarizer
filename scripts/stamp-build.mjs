import { readFile, writeFile } from 'node:fs/promises';
import { formatBuildTimestamp } from './build-timestamp.mjs';

const manifestPath = new URL('../manifest.json', import.meta.url);
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const timestamp = formatBuildTimestamp();
const previousStamp = / \d{6}-\d{4}$/;

manifest.name = `${manifest.name.replace(previousStamp, '')} ${timestamp}`;
manifest.version_name = `${(manifest.version_name || manifest.version).replace(previousStamp, '')} ${timestamp}`;

await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Stamped ${manifest.name}`);
