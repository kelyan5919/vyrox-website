import {readFile,writeFile,mkdir,copyFile,rename,access,unlink} from 'node:fs/promises';import {resolve,join} from 'node:path';
const args=process.argv.slice(2),apply=args.includes('--apply'),root=resolve(args.find(x=>!x.startsWith('--'))||'.'),server=join(root,'src/server.ts'),target=join(root,'src/vyrox-reviews.ts');
const old=await readFile(server,'utf8'),marker='// VYROX WEB REVIEWS v2.2';
if(old.includes(marker)){console.log('Extension déjà présente.');process.exit(0)}
if(!old.includes('// VYROX WEB OWNER GUARD v1')||!old.includes('await app.register(adminRoutes);'))throw Error('Connecteur web v1 absent ou structure différente. Aucun changement.');
try{await access(target);throw Error('Module existant : arrêt.')}catch(e){if(e.code!=='ENOENT')throw e}
const next= `import { vyroxReviewsRoutes } from './vyrox-reviews.js';\n`+old.replace('await app.register(adminRoutes);',`${marker}\nawait app.register(vyroxReviewsRoutes);\nawait app.register(adminRoutes);`);
if(!apply){console.log('Structure reconnue. Relancer avec --apply.');process.exit(0)}
const backup=join(root,'_VYROX_BACKUP_REVIEWS_'+Date.now());await mkdir(backup);await copyFile(server,join(backup,'server.ts'));const tmp=server+'.reviews.tmp';try{await copyFile(new URL('./reviews.ts',import.meta.url),target);await writeFile(tmp,next,'utf8');await rename(tmp,server)}catch(e){await unlink(target).catch(()=>{});await unlink(tmp).catch(()=>{});throw e}console.log('Extension installée. Sauvegarde : '+backup);console.log('Compiler puis démarrer le backend ; la table des avis est créée au démarrage.');
