const fs=require('fs'),esbuild=require('esbuild'),path=require('path')
const root=path.resolve(path.dirname(require.resolve('three')),'..')
const read=f=>fs.readFileSync(f,'utf8')
let r=esbuild.buildSync({loader:{'.m4a':'base64','.hdr':'base64','.jpg':'base64'},entryPoints:['ride.js'],outfile:'boot.js',platform:'browser',format:'iife',bundle:true,write:false,minify:true,legalComments:'inline'}).outputFiles[0].text
fs.writeFileSync('index.html',read('paddock.html').replace('/*APP*/',()=>r.replace(/<\/script/gi,'<\\/script'))+'\n<!--\n'+read(path.join(root,'LICENSE'))+'\n-->')
console.log('Offline build',fs.statSync('index.html').size)
