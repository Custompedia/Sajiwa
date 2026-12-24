/*
 * The TypeScript the seed needs, bundled into one module: the content that ships with the website
 * (src/lib/cms/builtin.ts), the Worker's own schemas and version bump, and the Publish checklists.
 */
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild'

export async function loadCms() {
  const out = await build({
    stdin: {
      resolveDir: fileURLToPath(new URL('../../', import.meta.url)),
      contents: `
        export { builtin } from '../src/lib/cms/builtin.ts';
        export { photoIds, readSnapshot } from '../src/lib/cms/read.ts';
        export * as schemas from './worker/schemas.ts';
        export { bumpVersion } from './worker/version.ts';
        export * as checklist from '../shared/checklist.ts';
        export { BRANDS } from '../shared/catalogue.ts';
      `,
      loader: 'ts',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    write: false,
    logLevel: 'error',
  })
  const dir = await mkdtemp(join(tmpdir(), 'sajiwa-seed-'))
  try {
    const file = join(dir, 'cms.mjs')
    await writeFile(file, out.outputFiles[0].contents)
    return await import(pathToFileURL(file).href)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}
