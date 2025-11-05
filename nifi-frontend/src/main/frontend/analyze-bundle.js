const fs = require('fs');
const stats = JSON.parse(fs.readFileSync('./dist/nifi/stats.json', 'utf8'));
const modules = stats.modules || [];

// Group by package name
const packages = {};
modules.forEach(m => {
  if (!m.name || !m.size) return;

  // Extract package name from module path
  let pkg = 'unknown';
  if (m.name.includes('node_modules')) {
    const match = m.name.match(/node_modules\/(@[^/]+\/[^/]+|[^/]+)/);
    if (match) pkg = match[1];
  } else {
    pkg = 'app-code';
  }

  packages[pkg] = (packages[pkg] || 0) + m.size;
});

// Sort by size
const sorted = Object.entries(packages)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 25);

console.log('\nTop 25 Dependencies by Size:');
console.log('========================================');
console.log('Package'.padEnd(40) + 'Size (KB)'.padStart(12) + 'Size (MB)'.padStart(12));
console.log('='.repeat(64));

sorted.forEach(([pkg, size]) => {
  const kb = (size / 1024).toFixed(2);
  const mb = (size / 1024 / 1024).toFixed(2);
  console.log(pkg.padEnd(40) + kb.padStart(10) + ' KB' + mb.padStart(10) + ' MB');
});

const totalSize = Object.values(packages).reduce((a, b) => a + b, 0);
console.log('='.repeat(64));
console.log('Total'.padEnd(40) + (totalSize / 1024).toFixed(2).padStart(10) + ' KB' + (totalSize / 1024 / 1024).toFixed(2).padStart(10) + ' MB');
