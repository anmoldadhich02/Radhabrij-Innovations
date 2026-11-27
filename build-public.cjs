// Vercel serves this directory exclusively. The upstream ERP contains private server files.
const {cpSync, mkdirSync} = require('node:fs');
mkdirSync('dist', {recursive:true});
for (const asset of ['index.html','styles.css','app.js','radhabrij-logo.svg','crm','erp']) {
  cpSync(asset, 'dist/' + asset, {recursive:true});
}
