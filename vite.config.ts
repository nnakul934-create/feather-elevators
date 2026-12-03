import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

interface RawQuotationFile {
  name: string;
  relativePath: string;
  ext: string;
  size: number;
}

const VIRTUAL_MODULE_ID = 'virtual:quotation-files';
const RESOLVED_VIRTUAL_MODULE_ID = `\0${VIRTUAL_MODULE_ID}`;
const QUOTATION_DIR = path.resolve(__dirname, 'public/quotation');

function scanQuotationFiles(dir: string, rootDir = dir): RawQuotationFile[] {
  if (!fs.existsSync(dir)) return [];

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: RawQuotationFile[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;

    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...scanQuotationFiles(fullPath, rootDir));
      continue;
    }

    if (!entry.isFile()) continue;

    const stat = fs.statSync(fullPath);
    const relativePath = path.relative(rootDir, fullPath).split(path.sep).join('/');
    const ext = path.extname(entry.name).replace(/^\./, '').toLowerCase();

    files.push({
      name: entry.name,
      relativePath,
      ext,
      size: stat.size,
    });
  }

  files.sort((a, b) =>
    a.relativePath.localeCompare(b.relativePath, undefined, { sensitivity: 'base' })
  );

  return files;
}

function quotationFilesPlugin(): Plugin {
  return {
    name: 'quotation-files-index',
    resolveId(id) {
      if (id === VIRTUAL_MODULE_ID) {
        return RESOLVED_VIRTUAL_MODULE_ID;
      }
      return null;
    },
    load(id) {
      if (id === RESOLVED_VIRTUAL_MODULE_ID) {
        const files = scanQuotationFiles(QUOTATION_DIR);
        return `export default ${JSON.stringify(files)};`;
      }
      return null;
    },
    configureServer(server) {
      server.watcher.add(QUOTATION_DIR);
      const reloadIfQuotationChanged = (filePath: string) => {
        const normalizedTarget = path.resolve(filePath);
        if (!normalizedTarget.startsWith(QUOTATION_DIR)) return;

        const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_MODULE_ID);
        if (mod) {
          server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: 'full-reload' });
      };

      server.watcher.on('add', reloadIfQuotationChanged);
      server.watcher.on('unlink', reloadIfQuotationChanged);
    },
  };
}

export default defineConfig({
  base: '/feather-elevators/',
  plugins: [react(), quotationFilesPlugin()],
});
