// Run locally with Node 22 and a private .env or environment variables.
import {origin,isState} from './lib/gateway-core.mjs';
const env=process.env;
let site,api;
try { site=origin(env.SITE_ORIGIN); api=origin(env.VYROX_BACKEND_URL); origin(env.VYROX_DOWNLOAD_ORIGIN||api); if(site===api)throw Error('Le backend doit avoir une origine distincte du site.');if(!/^\d{16,22}$/.test(env.VYROX_OWNER_DISCORD_ID||''))throw Error('Identifiant propriétaire manquant ou invalide.'); }
catch(e){console.error('Configuration invalide : '+e.message);process.exit(1)}
const get=path=>fetch(api+path,{redirect:'manual',signal:AbortSignal.timeout(10000)});
let failed=false;
async function check(label,fn){try{if(!await fn())throw Error('réponse inattendue');console.log('OK '+label)}catch(e){failed=true;console.error('ECHEC '+label+' : '+e.message)}}
await check('Backend HTTPS /health',async()=>{const r=await get('/health');return r.ok});
await check('Protection de la session web',async()=>[401,403].includes((await get('/v1/web/session')).status));
await check('Protection directe de l’administration',async()=>[401,403].includes((await get('/v1/admin/stats')).status));
await check('Catalogue public des mises à jour',async()=>{const r=await get('/v1/public/updates');return r.ok&&r.headers.get('content-type')?.includes('application/json')});
await check('Avis publics',async()=>{const r=await get('/v1/public/reviews');return r.ok&&Array.isArray((await r.json()).reviews)});
await check('Redirection Discord',async()=>{const r=await get('/v1/auth/discord/start?next=admin');if(r.status<300||r.status>=400)return false;const u=new URL(r.headers.get('location'));return u.origin==='https://discord.com'&&u.pathname==='/oauth2/authorize'&&u.searchParams.get('redirect_uri')===site+'/v1/auth/discord/callback'&&isState(u.searchParams.get('state'))});
console.log('Ce test ne valide pas une vraie connexion Discord ni le rôle en base. Tester ensuite avec le compte propriétaire et un compte client.');process.exitCode=failed?1:0;
