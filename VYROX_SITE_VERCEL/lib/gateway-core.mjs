const UUID='[0-9a-fA-F-]{36}';
const rules=[
 ['GET',/^public\/reviews$/,'public'],['GET',/^reviews\/me$/,'user'],['POST',/^reviews\/me$/,'user'],['DELETE',/^reviews\/me$/,'user'],['GET',/^admin\/reviews$/,'owner'],['POST',new RegExp(`^admin/reviews/${UUID}/moderate$`),'owner'],
 ['GET',/^auth\/discord\/(start|callback)$/,'public'],['POST',/^auth\/app\/(start|poll)$/,'desktop'],
 ['GET',/^public\/updates$/,'public'],['GET',/^updates\/tauri\/[a-z0-9_-]+\/[a-z0-9_-]+\/[0-9A-Za-z.-]+$/,'public'],
 ['GET',/^me$/,'user'],['GET',/^account\/subscription$/,'user'],['GET',/^devices$/,'user'],['DELETE',new RegExp(`^devices/${UUID}$`),'user'],['POST',/^(auth\/logout|license\/activate|promo\/redeem)$/,'user'],
 ['GET',/^admin\/(stats|users|licenses|promos|audit|releases|billing\/summary|billing\/invoices)$/,'owner'],['POST',/^admin\/(licenses\/generate|promos|releases\/drafts)$/,'owner'],
 ['POST',new RegExp(`^admin/users/${UUID}/(grant|remove-access|suspend|unsuspend)$`),'owner'],['POST',new RegExp(`^admin/licenses/${UUID}/(ban|revoke)$`),'owner'],['POST',new RegExp(`^admin/promos/${UUID}/status$`),'owner'],['POST',new RegExp(`^admin/releases/drafts/${UUID}/(signature|upload-ticket)$`),'owner'],['POST',new RegExp(`^admin/releases/${UUID}/publish$`),'owner']];
export const classify=(method,route)=>rules.find(([m,r])=>m===method&&r.test(route))?.[2]||null;
export const isOwner=(user,id)=>typeof id==='string'&&/^\d{16,22}$/.test(id)&&user?.role==='owner'&&user.discordId===id;
export function origin(value,local=false){const u=new URL(value);if((u.protocol!=='https:'&&!(local&&u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname)))||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('Origine invalide');return u.origin}
export function cookieValue(raw,name){const values=(raw||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(name+'='));return values.length===1?values[0].slice(name.length+1):null}
export function sameOriginMutation(method,actual,expected){return ['GET','HEAD','OPTIONS'].includes(method)||actual===expected}
export function isState(value){return typeof value==='string'&&/^[A-Za-z0-9_-]{20,128}$/.test(value)}
export function cleanDownload(data,distribution){if(!data||typeof data!=='object')return data;let url=null;try{const u=new URL(data.downloadUrl);if(u.origin===distribution&&u.protocol==='https:'&&!u.username&&!u.password&&new RegExp(`^/v1/releases/${UUID}/download$`).test(u.pathname)&&!u.search&&!u.hash)url=u.href}catch{}return {...data,downloadUrl:url}}
