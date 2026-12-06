import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('GitHub Pages workflow builds and deploys the verified dist directory', async () => {
  const workflow = await readFile(
    new URL('../.github/workflows/deploy-pages.yml', import.meta.url),
    'utf8',
  );

  assert.match(workflow, /pages:\s*write/);
  assert.match(workflow, /id-token:\s*write/);
  assert.match(workflow, /npm run build/);
  assert.match(workflow, /actions\/configure-pages@/);
  assert.match(workflow, /actions\/upload-pages-artifact@/);
  assert.match(workflow, /path:\s*['"]?\.\/dist/);
  assert.match(workflow, /actions\/deploy-pages@/);
});

test('local file entry shows a visible fallback instead of a blank screen', async () => {
  const index = await readFile(
    new URL('../index.html', import.meta.url),
    'utf8',
  );

  assert.match(index, /class="local-file-fallback"/);
  assert.match(index, /请打开在线演示/);
  assert.match(index, /https:\/\/littlecong87\.github\.io\/ai-esg-supplier-carbon-demo\//);
});

