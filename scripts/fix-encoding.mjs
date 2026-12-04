import fs from 'node:fs';
import path from 'node:path';

const map = {
  'Â·': '·',
  'â€”': '—',
  'â€¦': '…',
  'â€™': '’',
  'â€œ': '“',
  'â€\x9d': '”',
  'â€¢': '•',
  'â€“': '–',
  'âˆ’': '−',
  'Ã—': '×',
};
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['node_modules', 'dist', '.shots'].includes(entry.name)) walk(file);
    } else if (/\.(tsx?|css|html|md)$/.test(entry.name)) {
      files.push(file);
    }
  }
}
walk('src');
files.push('index.html');
let changed = 0;
for (const file of files) {
  let text = fs.readFileSync(file, 'utf8');
  const before = text;
  for (const [from, to] of Object.entries(map)) text = text.split(from).join(to);
  if (text !== before) {
    fs.writeFileSync(file, text);
    changed += 1;
  }
}
console.log('changed', changed);
