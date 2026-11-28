import {classify,isOwner,cookieValue,sameOriginMutation,isState,cleanDownload} from '../lib/gateway-core.mjs';
import {VERSION,readSettings} from '../lib/deployment.mjs';
import {message,account,admin,loginView} from '../lib/views.mjs';
const local=process.env.VYROX_LOCAL_DEV==='1'&&process.env.VERCEL!=='1';
const session='opt_session',stateCookie='vyrox_oauth_state';
function settings(){return readSettings(process.env,local)}
function json(res,status,body){res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(body))}
function html(res,status,body){res.statusCode=status;res.setHeader('Content-Type','text/html; charset=utf-8');res.end(body)}
function redirect(res,url){res.statusCode=303;res.setHeader('Location',url);res.end()}
const bad=(res,status,msg)=>json(res,status,{error:'gateway',message:msg});
function cookies(req){return req.headers.cookie||''}
function safeCookie(req){const s=cookieValue(cookies(req),session);return s&&/^[A-Za-z0-9_-]{20,200}$/.test(s)?`${session}=${s}`:''}
async function backend(cfg,route,options={}){return fetch(`${cfg.backend}/v1/${route}`,{...options,redirect:'manual',signal:AbortSignal.timeout(50000)})}
async function identity(cfg,req){const cookie=safeCookie(req);if(!cookie)return {status:401};const r=await backend(cfg,'web/session',{headers:{cookie}});if(!r.ok)return {status:r.status};return {status:200,user:await r.json()}}
function stateHeader(value,clear=false){return `${stateCookie}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${clear?0:600}${local?'':'; Secure'}`}
function query(req){const parsed=new URL(req.url,'http://internal.invalid');const q={...Object.fromEntries(parsed.searchParams),...(req.query||{})};const p=parsed.pathname;
 if(p.startsWith('/v1/')){q.route=p.slice(4);delete q.view;delete q.section;}
 else if(p==='/login'||p==='/account'||p==='/admin'||p==='/admin/login'||p.startsWith('/admin/')){delete q.route;q.view=p==='/login'?'login':p==='/account'?'account':p==='/admin/login'?'admin-login':'admin';q.section=p.split('/')[2]||'dashboard';}
 return q;}
export default async function handler(req,res){
 res.setHeader('X-Vyrox-Gateway',VERSION);res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Robots-Tag','noindex');res.setHeader('X-Content-Type-Options','nosniff');
 const q=query(req),view=typeof q.view==='string'?q.view:null,route=typeof q.route==='string'?q.route:null,method=req.method||'GET';
 if((view&&route)||(!view&&!route))return bad(res,404,'Route inconnue.');
 if(view&&(method!=='GET'||!['admin','account','login','admin-login'].includes(view)))return bad(res,404,'Page inconnue.');
 const ownerView=view==='admin'||view==='admin-login', loginPage=view==='login'||view==='admin-login', mode=ownerView?'admin':'account';
 const cfg=settings();
 if(route==='gateway-status'&&method==='GET')return json(res,cfg.ready?200:503,{version:VERSION,ready:cfg.ready,configuration:cfg.states});
 if(!cfg.ready){console.warn('VYROX_CONFIG',JSON.stringify(cfg.states));return view?html(res,503,loginView(mode,'unconfigured')):json(res,503,{error:'gateway_config',message:'Configuration VYROX invalide.',variables:cfg.errors,version:VERSION});}
 try{
 if(view){if(ownerView&&!/^\d{16,22}$/.test(cfg.owner))return html(res,503,loginView(mode,'unconfigured'));res.setHeader('Content-Security-Policy',`default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https://cdn.discordapp.com data:; connect-src 'self' ${cfg.backend}; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`);if(method!=='GET'||!['admin','account','login','admin-login'].includes(view))return bad(res,404,'Page inconnue.');const id=await identity(cfg,req);if(id.status===401)return html(res,loginPage?200:401,loginView(mode,'ready')); if(id.status!==200)return html(res,id.status===403?403:503,message('Accès indisponible','Session refusée ou serveur indisponible.'));if(ownerView&&!isOwner(id.user,cfg.owner))return html(res,403,message('Accès refusé','Cet espace est exclusivement réservé au propriétaire.'));if(loginPage)return redirect(res,ownerView?'/admin':'/account');return html(res,200,ownerView?admin(q.section):account());}
 const kind=classify(method,route);if(!kind)return bad(res,404,'Route inconnue.');
 if(kind!=='desktop'&&!sameOriginMutation(method,req.headers.origin,cfg.site))return bad(res,403,'Origine non autorisée.');
 const cookie=safeCookie(req);if(kind==='user'||kind==='owner'){if(!cookie)return bad(res,401,'Connexion requise.');if(kind==='owner'){const id=await identity(cfg,req);if(id.status!==200)return bad(res,id.status===401?401:id.status===403?403:503,'Accès non disponible.');if(!isOwner(id.user,cfg.owner))return bad(res,403,'Accès réservé au propriétaire.');}}
 const params=new URLSearchParams();for(const [k,v] of Object.entries(q)){if(!['route','view','section'].includes(k)&&typeof v==='string'&&v.length<=1000)params.set(k,v)}
 // The browser must prove possession of the state cookie before we forward a callback.
 if(route==='auth/discord/callback'){const st=params.get('state');if(!isState(st)||st!==cookieValue(cookies(req),stateCookie)){res.setHeader('Set-Cookie',stateHeader('',true));return html(res,400,message('Connexion expirée','Relance la connexion depuis VYROX.'));}}
 const headers={accept:'application/json'};if(cookie)headers.cookie=cookie;if(!['GET','HEAD'].includes(method))headers.origin=cfg.site;
 let body;if(!['GET','HEAD'].includes(method)){if(req.body!==undefined){body=typeof req.body==='string'?req.body:JSON.stringify(req.body)}else{let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>65536)return bad(res,413,'Requête trop grande.');chunks.push(chunk)}body=Buffer.concat(chunks).toString('utf8')}if(Buffer.byteLength(body||'')>65536)return bad(res,413,'Requête trop grande.');headers['content-type']='application/json';if(!body)body='{}';try{JSON.parse(body)}catch{return bad(res,400,'JSON invalide.')}}
 const r=await backend(cfg,route+(params.size?'?'+params:''),{method,headers,body});
 if(route==='auth/discord/start'){const loc=r.headers.get('location');if(!r.ok&&r.status>=300&&r.status<400&&loc){const u=new URL(loc);const st=u.searchParams.get('state');if(u.origin!=='https://discord.com'||u.pathname!=='/oauth2/authorize'||!isState(st)||u.searchParams.get('redirect_uri')!==`${cfg.site}/v1/auth/discord/callback`)return bad(res,503,'Redirection Discord mal configurée.');res.setHeader('Set-Cookie',stateHeader(st));return redirect(res,u.href)}return html(res,502,message('Connexion Discord indisponible','Le serveur n’a pas répondu correctement. Retourne sur la page de connexion pour réessayer.'));}
 if(route==='auth/discord/callback'){const set=[stateHeader('',true)];if(r.status>=300&&r.status<400){for(const c of r.headers.getSetCookie()){const v=cookieValue(c,session);if(v&&/^[A-Za-z0-9_-]{20,200}$/.test(v))set.push(`${session}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${local?'':'; Secure'}`)}res.setHeader('Set-Cookie',set);if(set.length<2)return html(res,502,message('Connexion incomplète','Aucune session valide reçue.'));const loc=new URL(r.headers.get('location')||'/account',cfg.site);return redirect(res,loc.origin===cfg.site&&loc.pathname==='/admin'?'/admin':'/account');}res.setHeader('Set-Cookie',set);return html(res,r.ok?200:400,message(r.ok?'Connexion terminée':'Connexion impossible',r.ok?'Tu peux retourner dans l’application Windows.':'Relance la connexion depuis VYROX.'));}
 if(route==='auth/logout'&&r.ok)res.setHeader('Set-Cookie',`${session}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${local?'':'; Secure'}`);
 if(r.status===204){res.statusCode=204;return res.end()}
 if(!r.headers.get('content-type')?.includes('application/json'))return bad(res,502,'Réponse inattendue du serveur.');
 const result=await r.json();if(r.ok&&route.endsWith('/upload-ticket')){if(!/^[A-Za-z0-9_-]{43}$/.test(result.token||''))return bad(res,502,'Ticket invalide.');return json(res,200,{token:result.token,expiresIn:result.expiresIn,uploadUrl:cfg.backend+'/v1/'+route.replace(/upload-ticket$/,'zip')});}return json(res,r.status,route==='public/updates'?cleanDownload(result,cfg.distribution):result);
 }catch(e){console.warn('VYROX_UPSTREAM',e?.name||'Error');return view?html(res,503,loginView(mode,'unavailable')):route?.startsWith('auth/discord/')?html(res,503,message('Serveur temporairement indisponible','Le backend peut être en cours de démarrage. Retourne sur la page de connexion et réessaie.')):bad(res,502,'Impossible de joindre le serveur VYROX.');}
}
