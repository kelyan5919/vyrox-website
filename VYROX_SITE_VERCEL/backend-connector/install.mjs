// Additive patch for the recovered VYROX Fastify structure. Dry run by default.
import {readFile,writeFile,mkdir,copyFile,rename} from 'node:fs/promises';import {resolve,join} from 'node:path';
const args=process.argv.slice(2),apply=args.includes('--apply'),root=resolve(args.find(x=>!x.startsWith('--'))||'.'),server=join(root,'src/server.ts');
const original=await readFile(server,'utf8');let next=original;
const marker='// VYROX WEB OWNER GUARD v1';
if(original.includes(marker)){console.log('Connecteur déjà présent.');process.exit(0)}
if(!original.includes("import { ApiError } from './errors.js';")||!original.includes('await app.register(cookie);')||!original.includes('await app.register(adminRoutes);'))throw Error('Structure backend non reconnue. Aucun fichier modifié.');
next=next.replace("import { ApiError } from './errors.js';","import { ApiError } from './errors.js';\nimport { authenticate, COOKIE } from './auth.js';");
next=next.replace('await app.register(cookie);',`await app.register(cookie);
${marker}
const webOwnerId = process.env.VYROX_OWNER_DISCORD_ID || '';
if (process.env.NODE_ENV === 'production' && !/^\\d{16,22}$/.test(webOwnerId)) {
  throw new Error('VYROX_OWNER_DISCORD_ID manquant ou invalide.');
}
app.addHook('onRequest', async (req) => {
  const route = req.routeOptions.url || '';
  if (!/^\\/v1\\/admin(?:\\/|$)/.test(route) && !/^\\/admin(?:\\/|$)/.test(route)) return;
  if (!req.cookies?.[COOKIE] || req.headers.authorization) throw new ApiError(401, 'web_session_required');
  const a = await authenticate(req);
  if (!webOwnerId || a.discordId !== webOwnerId || a.role !== 'owner' || a.sessionKind !== 'web') throw new ApiError(403, 'owner_only');
});
app.get('/v1/web/session', async (req) => {
  if (!req.cookies?.[COOKIE] || req.headers.authorization) throw new ApiError(401, 'web_session_required');
  const a = await authenticate(req);
  if (a.sessionKind !== 'web') throw new ApiError(403, 'web_session_required');
  return { id: a.id, discordId: a.discordId, username: a.username, role: a.role };
});`);
if(!apply){console.log('Structure reconnue. Relancer avec --apply pour modifier src/server.ts après sauvegarde.');process.exit(0)}
const backup=join(root,'_VYROX_BACKUP_WEB_'+new Date().toISOString().replace(/[:.]/g,'-'));await mkdir(backup);await copyFile(server,join(backup,'server.ts'));const tmp=server+'.vyrox-web.tmp';await writeFile(tmp,next,'utf8');await rename(tmp,server);console.log('Connecteur appliqué. Sauvegarde : '+backup);console.log('Exécuter npm run build dans le backend et vérifier avant déploiement.');
