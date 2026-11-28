// Installs the direct upload extension AFTER install.mjs. Dry run by default.
import {readFile,writeFile,mkdir,copyFile,rename,access} from 'node:fs/promises';
import {resolve,join} from 'node:path';
const args=process.argv.slice(2),apply=args.includes('--apply'),root=resolve(args.find(x=>!x.startsWith('--'))||'.'),server=join(root,'src/server.ts'),modulePath=join(root,'src/vyrox-upload-tickets.ts');
const original=await readFile(server,'utf8');const marker='// VYROX WEB DIRECT UPLOAD v2';
if(original.includes(marker)){console.log('Extension déjà présente.');process.exit(0)}
const guard="  if (!req.cookies?.[COOKIE] || req.headers.authorization) throw new ApiError(401, 'web_session_required');";
if(!original.includes('// VYROX WEB OWNER GUARD v1')||!original.includes(guard)||!original.includes('await app.register(adminRoutes);'))throw Error('Connecteur v1 absent ou structure différente. Exécuter install.mjs avant.');
const releases=await readFile(join(root,'src/routes/vyrox_releases.ts'),'utf8');if(!releases.includes("'/v1/admin/releases/drafts/:id/zip'"))throw Error('Route ZIP existante non reconnue.');
try{await access(modulePath);throw Error('Module déjà présent sans marqueur : arrêt pour préserver les sources.')}catch(e){if(e.code!=='ENOENT')throw e}
const next=original.replace("import { authenticate, COOKIE } from './auth.js';","import { authenticate, COOKIE } from './auth.js';\nimport { UploadTickets } from './vyrox-upload-tickets.js';").replace("const webOwnerId = process.env.VYROX_OWNER_DISCORD_ID || '';",`const webOwnerId = process.env.VYROX_OWNER_DISCORD_ID || '';
${marker}
const uploadTickets = new UploadTickets();
const webUploadOrigin = config.webOrigin;
`).replace(guard,`  // A direct upload ticket can authorize exactly one ZIP request for its draft.
  if (route === '/v1/admin/releases/drafts/:id/zip' && req.method === 'POST' && req.headers.authorization?.startsWith('Upload ')) {
    if (req.headers.origin !== webUploadOrigin || req.cookies?.[COOKIE]) throw new ApiError(403, 'bad_origin');
    const id = (req.params as {id:string}).id;
    const grant = uploadTickets.consume(req.headers.authorization.slice(7), id, webUploadOrigin);
    if (!grant) throw new ApiError(401, 'upload_ticket_invalid', 'Ticket invalide ou expiré.');
    // Revalidate the underlying web session and owner via the normal guard and release route.
    req.cookies[COOKIE] = grant.session;
    delete req.headers.authorization;
  }
${guard}`).replace('await app.register(adminRoutes);',`app.post('/v1/admin/releases/drafts/:id/upload-ticket', async (req, reply) => {
  if (req.headers.origin !== webUploadOrigin) throw new ApiError(403, 'bad_origin');
  const a = await authenticate(req);
  if (a.role !== 'owner' || a.discordId !== webOwnerId || a.sessionKind !== 'web' || !req.cookies[COOKIE]) throw new ApiError(403, 'owner_only');
  const id = (req.params as {id:string}).id;
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new ApiError(400, 'invalid_id');
  try { return reply.header('Cache-Control','no-store').send(uploadTickets.issue(id, req.cookies[COOKIE]!, webUploadOrigin)); }
  catch { throw new ApiError(429, 'upload_tickets_full', 'Trop de tickets actifs. Réessaie dans deux minutes.'); }
});
await app.register(adminRoutes);`);
if(!next.includes('import { UploadTickets }')||!next.includes(marker)||!next.includes('uploadTickets.consume'))throw Error('Patch incomplet. Aucun fichier modifié.');
if(!apply){console.log('Structure reconnue. Relancer avec --apply.');process.exit(0)}
const backup=join(root,'_VYROX_BACKUP_UPLOAD_'+new Date().toISOString().replace(/[:.]/g,'-'));await mkdir(backup);await copyFile(server,join(backup,'server.ts'));const tmp=server+'.upload.tmp';try{await copyFile(new URL('./upload-tickets.ts',import.meta.url),modulePath);await writeFile(tmp,next,'utf8');await rename(tmp,server)}catch(e){console.error('Installation incomplète. Sauvegarde : '+backup);throw e}console.log('Extension installée. Sauvegarde : '+backup);console.log('Compiler et tester le backend avant production.');
