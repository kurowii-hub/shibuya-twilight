import { build } from 'esbuild'
import { readFileSync as read, writeFileSync as write, mkdirSync } from 'node:fs'
const qa = process.argv.includes('--qa')
const bundle = await build({
  define:{__TEST__:String(qa)},
  entryPoints: ['src/main.js'], bundle: true, minify: true, write: false,
  target: 'chrome87', format: 'iife', legalComments: 'none'
})
const html = read('src/index.html','utf8')
 .replace('/*STYLES*/', () => read('src/style.css','utf8'))
 .replace('/*GAME*/', () => bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
 .replace('<!--LICENSE-->', () => '<!--'+read('node_modules/three/LICENSE','utf8')+'-->')
if (qa) {
 mkdirSync('qa/tmp',{recursive:true})
 write('qa/tmp/test.html',html)
 process.exit(0)
}
mkdirSync('dist',{recursive:true})
write('dist/index.html',html)
write('SHIBUYA TWILIGHT.html',html)
console.log('Built self-contained game', (Buffer.byteLength(html)/1024).toFixed(0), 'KiB')
