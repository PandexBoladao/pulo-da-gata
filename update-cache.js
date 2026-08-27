const fs = require('fs');
const path = require('path');

const dir = 'c:\\o pulo da gata';
const version = '?v=' + Date.now();

const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace(/\.css(\?v=\d+)?\"/g, `.css${version}"`);
  fs.writeFileSync(filePath, content);
  console.log(`Updated ${file}`);
});
