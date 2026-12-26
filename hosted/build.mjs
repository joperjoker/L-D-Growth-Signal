import { build } from 'esbuild';
import { copyFile, mkdir, rm } from 'node:fs/promises';

await rm('build', { recursive:true, force:true });
await mkdir('build');
const result = await build({
  entryPoints:['src/main.js'], format:'esm', bundle:true, platform:'browser',
  outfile:'build/app.js', minify:true, external:['./web-config.js'], metafile:true
});
for (const source of Object.keys(result.metafile.inputs)) {
  if (source.startsWith('test/') || source.includes('rules-unit-testing')) throw Error('Test code in build');
}
for (const file of ['style.css','index.html']) await copyFile('src/' + file, 'build/' + file);
await copyFile('config.example.js','build/web-config.js');
console.log('Static review build created with disabled config.');
