import {origin} from './gateway-core.mjs';
export const VERSION='3.0.0-stable';
// Only public, non-secret addresses. No owner identity, OAuth secret, or keys here.
export const DEFAULT_SITE='https://vyrox-website-alpha.vercel.app';
export const DEFAULT_BACKEND='https://vyrox-backend-nchm.onrender.com';
export function readSettings(env=process.env,local=false){
 const states={},errors=[];
 const read=(name,fallback)=>{
  const raw=typeof env[name]==='string'?env[name].trim():'';
  const value=raw||fallback||'';
  if(!value){states[name]='missing';errors.push(name);return null;}
  try{const parsed=origin(value,local);states[name]=raw?'configured':'default';return parsed;}
  catch{states[name]='invalid';errors.push(name);return null;}
 };
 const site=read('SITE_ORIGIN',local?null:DEFAULT_SITE);
 const backend=read('VYROX_BACKEND_URL',local?null:DEFAULT_BACKEND);
 const distribution=read('VYROX_DOWNLOAD_ORIGIN',backend||(!local?DEFAULT_BACKEND:null));
 if(site&&backend&&site===backend){states.VYROX_BACKEND_URL='same_as_site';errors.push('VYROX_BACKEND_URL');}
 const owner=(env.VYROX_OWNER_DISCORD_ID||'').trim();
 states.VYROX_OWNER_DISCORD_ID=/^\d{16,22}$/.test(owner)?'configured':owner?'invalid':'missing';
 return {site,backend,distribution,owner,states,errors,ready:errors.length===0};
}
