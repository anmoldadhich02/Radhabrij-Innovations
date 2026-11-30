const {cpSync, mkdirSync, existsSync} = require('node:fs');
mkdirSync('dist', {recursive:true});
const assets = ['index.html', 'styles.css', 'main.js', 'app.js', 'radhabrij-logo.svg', 'assets', 'fonts', 'crm', 'erp', 'about', 'contact'];
for (const asset of assets) {
  if (existsSync(asset)) {
    cpSync(asset, 'dist/' + asset, {recursive:true});
  }
}
