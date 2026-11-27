const fs=require('fs'), path=require('path'), esbuild=require('esbuild');
const out=path.resolve(__dirname,'../erp/workspace');
const dist=path.dirname(require.resolve('@electric-sql/pglite'));
for(const file of fs.readdirSync(dist).filter(f=>/^(index|chunk-[\w-]+)\.js$|^(initdb|pglite)\.wasm$|^pglite\.data$/.test(f))) fs.copyFileSync(path.join(dist,file),path.join(out,file));
esbuild.buildSync({entryPoints:[path.join(__dirname,'main.jsx')],bundle:true,jsx:'automatic',format:'esm',minify:true,outfile:path.join(out,'studio.js'),external:['./index.js'],loader:{'.sql':'text'},nodePaths:require.resolve.paths('react').concat((process.env.NODE_PATH||'').split(':').filter(Boolean)),define:{'process.env.NODE_ENV':'"production"'}})
const notices=['@electric-sql/pglite','react','react-dom','scheduler'].map(pkg=>{
 const dir=pkg==='@electric-sql/pglite'?path.dirname(dist):path.dirname(require.resolve(pkg+'/package.json',{paths:require.resolve.paths('react')}));
 return pkg+'\n'+fs.readFileSync(path.join(dir,'LICENSE'),'utf8');
});
fs.writeFileSync(path.join(out,'licenses.txt'),notices.join('\n\n'));
