// show-tree.js
const fs = require('fs');
const path = require('path');

const EXCLUDE = ['node_modules', '.git', 'build', 'dist', 'coverage', '.next', 'out'];
const MAX_DEPTH = 4;

function getIcon(isDir, isLast) {
  if (isLast) return '└── ';
  return '├── ';
}

function showTree(dir, prefix = '', depth = 0, isLast = true) {
  if (depth > MAX_DEPTH) return;
  
  const basename = path.basename(dir);
  
  // Skip excluded folders
  if (EXCLUDE.includes(basename)) return;
  
  // Print current item
  if (depth === 0) {
    console.log(`📁 ${basename}/`);
  } else {
    const icon = getIcon(fs.statSync(dir).isDirectory(), isLast);
    const suffix = fs.statSync(dir).isDirectory() ? '/' : '';
    console.log(prefix + icon + basename + suffix);
  }
  
  // If not a directory, stop here
  if (!fs.statSync(dir).isDirectory()) return;
  
  try {
    const files = fs.readdirSync(dir)
      .filter(f => !EXCLUDE.includes(f) && !f.startsWith('.'))
      .sort((a, b) => {
        const aPath = path.join(dir, a);
        const bPath = path.join(dir, b);
        
        try {
          const aIsDir = fs.statSync(aPath).isDirectory();
          const bIsDir = fs.statSync(bPath).isDirectory();
          
          // Directories first
          if (aIsDir && !bIsDir) return -1;
          if (!aIsDir && bIsDir) return 1;
          return a.localeCompare(b);
        } catch {
          return 0;
        }
      });
    
    files.forEach((file, index) => {
      const filePath = path.join(dir, file);
      const isLastFile = index === files.length - 1;
      const newPrefix = prefix + (isLast ? '    ' : '│   ');
      
      try {
        showTree(filePath, newPrefix, depth + 1, isLastFile);
      } catch (error) {
        // Skip files without permission
      }
    });
  } catch (error) {
    // Skip directories without permission
  }
}

console.log('\n📂 RATAPIN Project Structure\n');
console.log('='.repeat(50));
showTree(process.cwd());
console.log('='.repeat(50));
console.log('\n✅ Structure generated successfully!\n');