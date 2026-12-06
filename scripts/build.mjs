import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const output = new URL('../dist/', import.meta.url);
const root = new URL('../', import.meta.url);
const sourceDirectory = fileURLToPath(new URL('src/', root));
const outputDirectory = fileURLToPath(output);

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    files.push(...(entry.isDirectory() ? await listFiles(path) : [path]));
  }
  return files;
}

const fingerprint = createHash('sha256');
const versionFiles = [fileURLToPath(new URL('index.html', root)), ...(await listFiles(sourceDirectory))].sort();
for (const path of versionFiles) {
  fingerprint.update(path.slice(fileURLToPath(root).length));
  fingerprint.update(await readFile(path));
}
const assetVersion = fingerprint.digest('hex').slice(0, 12);

async function versionAssetReferences(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await versionAssetReferences(path);
    } else if (/\.(html|js)$/.test(entry.name)) {
      const content = await readFile(path, 'utf8');
      const versioned = content.replace(/(["'])(\.{1,2}\/[^"']+\.(?:js|css))\1/g, (_, quote, asset) => `${quote}${asset}?v=${assetVersion}${quote}`);
      await writeFile(path, versioned);
    }
  }
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(new URL('index.html', root), new URL('index.html', output));
await cp(new URL('src/', root), new URL('src/', output), { recursive: true });
await versionAssetReferences(outputDirectory);
await writeFile(new URL('.nojekyll', output), '');
console.log(`Built dist/index.html (asset version ${assetVersion})`);

