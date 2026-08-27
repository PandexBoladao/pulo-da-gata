const fs = require('fs');
const version = '?v=' + Date.now();
['c:/o pulo da gata/admin/dashboard.html', 'c:/o pulo da gata/admin/login.html'].forEach(f => {
  let content = fs.readFileSync(f, 'utf8');
  content = content.replace(/\.css(\?v=\d+)?\"/g, '.css' + version + '"');
  fs.writeFileSync(f, content);
  console.log('Updated ' + f);
});
