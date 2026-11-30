import { readFile, writeFile } from 'node:fs/promises';

const manifestPath = new URL('../manifest.json', import.meta.url);
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York',
  year: '2-digit',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
}).formatToParts(new Date()).map(({ type, value }) => [type, value]));
const timestamp = `${parts.year}${parts.month}${parts.day}-${parts.hour}${parts.second}`;
const previousStamp = / \d{6}-\d{4}$/;

manifest.name = `${manifest.name.replace(previousStamp, '')} ${timestamp}`;
manifest.version_name = `${(manifest.version_name || manifest.version).replace(previousStamp, '')} ${timestamp}`;

await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Stamped ${manifest.name}`);
