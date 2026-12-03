import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import ts from 'typescript';

const source = await readFile(new URL('../src/utils/quotationFiles.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext },
});
const {
  searchQuotationFiles,
  buildQuotationAssetPath,
  formatFileSize,
  isBrowserPreviewable,
} = await import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));

const sampleFiles = [
  {
    name: 'Aaysun builders  [MRL].pdf',
    relativePath: 'Aaysun builders  [MRL].pdf',
    ext: 'pdf',
    size: 689434,
  },
  {
    name: 'Mr.Ravi [MRL] .pdf',
    relativePath: 'Mr.Ravi [MRL] .pdf',
    ext: 'pdf',
    size: 740000,
  },
  {
    name: 'Mr.Ravi [MR] .pdf',
    relativePath: 'Mr.Ravi [MR] .pdf',
    ext: 'pdf',
    size: 735000,
  },
  {
    name: 'Mr.vishwanath [MRL] .docx',
    relativePath: 'Mr.vishwanath [MRL] .docx',
    ext: 'docx',
    size: 190829,
  },
  {
    name: 'quotation.pptx',
    relativePath: 'quotation.pptx',
    ext: 'pptx',
    size: 203439,
  },
  {
    name: 'System Information Report.html',
    relativePath: 'System Information Report.html',
    ext: 'html',
    size: 61414,
  },
];

test('matches client names regardless of extra spaces or punctuation', () => {
  const raviMatches = searchQuotationFiles(sampleFiles, 'mr ravi');
  assert.deepEqual(
    raviMatches.map((f) => f.name),
    ['Mr.Ravi [MR] .pdf', 'Mr.Ravi [MRL] .pdf']
  );

  const aaysunMatches = searchQuotationFiles(sampleFiles, 'aaysun mrl');
  assert.deepEqual(
    aaysunMatches.map((f) => f.name),
    ['Aaysun builders  [MRL].pdf']
  );
});

test('ranks exact and prefix matches before general substring matches', () => {
  const matches = searchQuotationFiles(sampleFiles, 'quotation');
  assert.equal(matches[0].name, 'quotation.pptx');
});

test('filters by extension category including other', () => {
  assert.deepEqual(
    searchQuotationFiles(sampleFiles, '', 'docx').map((f) => f.name),
    ['Mr.vishwanath [MRL] .docx']
  );
  assert.deepEqual(
    searchQuotationFiles(sampleFiles, '', 'other').map((f) => f.name),
    ['System Information Report.html']
  );
  assert.deepEqual(
    searchQuotationFiles(sampleFiles, 'ravi', 'pptx'),
    []
  );
});

test('encodes quotation asset paths safely for spaces and brackets', () => {
  assert.equal(
    buildQuotationAssetPath('Aaysun builders  [MRL].pdf'),
    'quotation/Aaysun%20builders%20%20%5BMRL%5D.pdf'
  );
  assert.equal(
    buildQuotationAssetPath('{14461AB1-616E-4151-82DD-161CEF6425D6}.png'),
    'quotation/%7B14461AB1-616E-4151-82DD-161CEF6425D6%7D.png'
  );
});

test('formats file sizes and detects browser-previewable extensions', () => {
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2 KB');
  assert.equal(formatFileSize(1536), '1.5 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');

  assert.equal(isBrowserPreviewable('pdf'), true);
  assert.equal(isBrowserPreviewable('pptx'), false);
  assert.equal(isBrowserPreviewable('docx'), false);
});
