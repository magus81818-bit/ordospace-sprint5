const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'node_modules', 'lucide', 'dist', 'umd', 'lucide.min.js');
const targetDir = path.join(root, 'app', 'vendor', 'lucide');
const target = path.join(targetDir, 'lucide.min.js');

if (!fs.existsSync(source)) {
  throw new Error(`Lucide UMD bundle not found: ${source}`);
}

fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(source, target);
console.log(`Copied ${path.relative(root, source)} -> ${path.relative(root, target)}`);
