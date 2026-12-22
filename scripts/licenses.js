// Collects the license texts of every production dependency into build/THIRD_PARTY_LICENSES.txt.
// Run automatically before `npm start`, `npm run dist` and `npm run release`.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

function productionPackageDirs() {
  let out;
  try {
    out = execFileSync('npm', ['ls', '--omit=dev', '--all', '--parseable'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (err) {
    out = err.stdout || ''; // npm exits non-zero on warnings but still lists packages
  }
  return out.split('\n').map((s) => s.trim()).filter((p) => p && p !== root);
}

const LICENSE_FILE = /^(licen[cs]e|copying|notice)(\.|-|$)/i;

const entries = new Map();
for (const dir of productionPackageDirs()) {
  const pkgFile = path.join(dir, 'package.json');
  if (!fs.existsSync(pkgFile)) continue;
  const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
  const id = `${pkg.name}@${pkg.version}`;
  if (entries.has(id)) continue;

  const files = fs.readdirSync(dir).filter((f) => LICENSE_FILE.test(f)).sort();
  const text = files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8').trim()).join('\n\n');
  const repo = typeof pkg.repository === 'string' ? pkg.repository : (pkg.repository && pkg.repository.url) || pkg.homepage || '';
  const author = typeof pkg.author === 'string' ? pkg.author : (pkg.author && pkg.author.name) || '';
  entries.set(id, { id, license: pkg.license || 'see below', repo, author, text });
}

const sep = '\n' + '='.repeat(78) + '\n';
let out = 'THIRD-PARTY SOFTWARE NOTICES\n\n' +
  'This application includes the open-source components listed below.\n' +
  'Electron and Chromium (MIT and other licenses) are included in the application folder as\n' +
  'LICENSE.electron.txt and LICENSES.chromium.html.\n';

for (const e of [...entries.values()].sort((a, b) => a.id.localeCompare(b.id))) {
  out += `${sep}${e.id} - ${e.license}\n${e.repo ? e.repo + '\n' : ''}\n${e.text || '(No license file is shipped with this package. Declared license: ' + e.license + (e.author ? '. Author: ' + e.author : '') + '.)'}\n`;
}

fs.mkdirSync(path.join(root, 'build'), { recursive: true });
fs.writeFileSync(path.join(root, 'build', 'THIRD_PARTY_LICENSES.txt'), out);
console.log(`Wrote build/THIRD_PARTY_LICENSES.txt (${entries.size} packages)`);
