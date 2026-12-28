import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
const fail = (message) => failures.push(message);

function read(relative) {
  return fs.readFileSync(path.join(root, relative), 'utf8');
}

function walk(dir, predicate, out = []) {
  const absolute = path.join(root, dir);
  if (!fs.existsSync(absolute)) return out;
  for (const entry of fs.readdirSync(absolute, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue;
    const relative = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(relative, predicate, out);
    else if (predicate(relative)) out.push(relative);
  }
  return out;
}

function lineCount(text) {
  return text.endsWith('\n') ? text.split('\n').length - 1 : text.split('\n').length;
}

function stripFences(text) {
  return text.replace(/```[\s\S]*?```/g, '').replace(/`[^`]*`/g, '');
}

const LABELS = new Set(['live', 'reference', 'proposal', 'historical']);
const indexText = read('docs/README.md');
const budgets = new Map();
for (const line of indexText.split('\n')) {
  const match = line.match(/^\|\s*(docs\/[^|]+\.md)\s*\|\s*([a-z]+)\s*\|\s*(\d+|-)\s*\|/);
  if (!match) continue;
  const [, doc, label, budget] = match;
  if (!LABELS.has(label)) fail(`docs index: unknown trust label ${label} for ${doc}`);
  if (budgets.has(doc)) fail(`docs index: duplicate entry for ${doc}`);
  budgets.set(doc, budget === '-' ? null : Number(budget));
}

const docs = walk('docs', (file) => file.endsWith('.md') && file !== path.join('docs', 'README.md'));
for (const doc of docs) {
  const normalized = doc.split(path.sep).join('/');
  if (!budgets.has(normalized)) fail(`docs index: missing entry for ${normalized}`);
}
for (const doc of budgets.keys()) {
  if (!fs.existsSync(path.join(root, doc))) fail(`docs index: entry points to missing file ${doc}`);
}

for (const doc of docs) {
  const normalized = doc.split(path.sep).join('/');
  const text = read(doc);
  const budget = budgets.get(normalized);
  if (budget !== undefined && budget !== null) {
    const lines = lineCount(text);
    if (lines > budget) fail(`doc budget: ${normalized} has ${lines} lines, budget ${budget}`);
  }
}

const agentsText = read('AGENTS.md');
for (const doc of budgets.keys()) {
  if (!agentsText.includes(doc)) fail(`AGENTS.md: no link to ${doc}`);
}

const proseFiles = ['README.md', 'AGENTS.md', ...docs.map((file) => file.split(path.sep).join('/'))];
for (const file of proseFiles) {
  const text = stripFences(read(file));
  if (text.includes('\u2014')) fail(`writing style: em dash found in ${file}`);
  if (text.includes(';')) fail(`writing style: semicolon found in ${file}`);
}

const codeFiles = walk('src', (file) => /\.(ts|tsx|css)$/.test(file)).concat(
  walk('tests', (file) => /\.(ts|tsx)$/.test(file)),
);
for (const file of codeFiles) {
  const normalized = file.split(path.sep).join('/');
  const text = read(file);
  const lines = lineCount(text);
  if (lines > 400) fail(`file ceiling: ${normalized} has ${lines} lines, ceiling 400`);
  if (normalized.startsWith('src/engine/') && /from ['"](react|react-dom|.*\/ui\/|.*\/App['"])/.test(text)) {
    fail(`boundary: engine file imports view layer: ${normalized}`);
  }
  if (normalized.startsWith('src/config/') && /from ['"](react|react-dom|.*\/ui\/|.*\/App['"])/.test(text)) {
    fail(`boundary: config file imports view layer: ${normalized}`);
  }
}

const pureLogicTests = [
  'tests/irpf.test.ts',
  'tests/returns.test.ts',
  'tests/comparison.test.ts',
  'tests/chart.test.ts',
  'tests/format.test.ts',
];
for (const file of pureLogicTests) {
  if (!fs.existsSync(path.join(root, file))) continue;
  const text = read(file);
  if (/@testing-library|from ['"]react['"]|from ['"].*ui\/components/.test(text)) {
    fail(`test boundary: pure logic test imports view tooling: ${file}`);
  }
}

for (const required of ['package.json', 'package-lock.json', 'Containerfile', 'compose.yml', 'justfile']) {
  if (!fs.existsSync(path.join(root, required))) fail(`missing required file: ${required}`);
}
if (!fs.existsSync(path.join(root, '.gitignore'))) fail('missing .gitignore');
else {
  const ignore = read('.gitignore');
  if (!ignore.includes('research/')) fail('.gitignore must ignore research/');
}

if (failures.length > 0) {
  for (const failure of failures) process.stderr.write(`FAIL: ${failure}\n`);
  process.exit(1);
}
process.stdout.write(`invariants ok: ${docs.length} docs, ${codeFiles.length} code files\n`);
