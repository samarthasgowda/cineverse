const fs = require('fs');
const path = require('path');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else { 
      if (file.endsWith('.tsx') || file.endsWith('.ts')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk('/Users/samarthasgowda/Documents/my-product/src');
let changed = 0;

files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  // Replace all instances of \` with `
  // Since we're in a JS string here, we write it as /\\`/g
  const newContent = content.replace(/\\`/g, '`');
  if (content !== newContent) {
    fs.writeFileSync(file, newContent, 'utf8');
    changed++;
    console.log(`Fixed backticks in: ${file}`);
  }
});

console.log(`Finished fixing ${changed} files.`);
