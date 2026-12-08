import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const web = path.resolve(here, 'web');
const source = path.resolve(here, '..');
const entries = [
  'index.html', 'styles.css', 'app.js', 'art.js', 'sw.js',
  'paths.js', 'path-activities.js', 'path-play.js', 'path-figures.js',
  'riddle-inputs.js', 'materiali.js', 'materiali-gioco.js', 'manifest.webmanifest',
  'avventura.css', 'avventura.js', 'avventura-gesti.js', 'avventura-gesti.css',
  'avventura-dati.js', 'avventura-stato.js',
  'avventura-audio.js', 'avventura-prove.js', 'avventura-arte.js',
  'avventura-allenamento.js', 'avventura-difficolta.js', 'avventura-storia.js',
  'avventura-arcade.js', 'avventura-strategie.js', 'data', 'captions', 'icons',
  'avventura-curricolo.js', 'avventura-laboratorio.js', 'avventura-laboratorio.css', 'avventura-lezioni.js',
  'avventura-tappe.js', 'avventura-soluzione.js', 'avventura-lavagna.js', 'avventura-lavagna.css',
  'avventura-racconto.js', 'avventura-voci.js', 'avventura-dialoghi.js',
  'avventura-schede.js', 'avventura-voce-testi.js', 'avventura-fiaba.js',
  'clips', 'assets', 'manga', 'tutorial',
];

await rm(web, { recursive: true, force: true });
await mkdir(web, { recursive: true });
for (const entry of entries) {
  await cp(path.join(source, entry), path.join(web, entry), {
    recursive: true, filter: file => !path.basename(file).startsWith('._'),
  });
}
await mkdir(path.join(web, 'media'), { recursive: true });
for (const id of ['v1', 'v2', 'v3', 'v4']) {
  await cp(path.join(source, 'media', `${id}.mp4`), path.join(web, 'media', `${id}.mp4`));
}
const catalogPath = path.join(web, 'data', 'content.json');
const catalog = JSON.parse(await readFile(catalogPath, 'utf8'));
for (const video of catalog.exerciseVideos || []) {
  video.file = `https://maestrolivio.github.io/subitizing/media/${video.id}.mp4`;
}
await writeFile(catalogPath, JSON.stringify(catalog, null, 1));
const materialsPath = path.join(web, 'data', 'materiali-media.json');
const materials = JSON.parse(await readFile(materialsPath, 'utf8'));
for (const video of materials.videos) {
  video.file = new URL(video.file, 'https://maestrolivio.github.io/subitizing/').href;
}
await writeFile(materialsPath, JSON.stringify(materials, null, 1));

async function removeAppleDouble(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.name.startsWith('._')) {
      await rm(entryPath, { recursive: true, force: true });
    } else if (entry.isDirectory()) {
      await removeAppleDouble(entryPath);
    }
  }
}

await removeAppleDouble(web);
console.log(`Staged desktop web app in ${web}`);
