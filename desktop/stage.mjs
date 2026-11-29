import { cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.resolve(here, 'web');
const source = path.resolve(here, '..');
const entries = [
  'index.html', 'styles.css', 'app.js', 'art.js', 'sw.js',
  'manifest.webmanifest', 'data', 'icons', 'clips', 'media',
];

await rm(web, { recursive: true, force: true });
await mkdir(web, { recursive: true });
for (const entry of entries) {
  await cp(path.join(source, entry), path.join(web, entry), { recursive: true });
}
console.log(`Staged desktop web app in ${web}`);
