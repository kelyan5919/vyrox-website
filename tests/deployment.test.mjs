import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readSettings,VERSION,DEFAULT_SITE,DEFAULT_BACKEND} from '../lib/deployment.mjs';
import {default as gateway} from '../api/gateway.js';
import http from 'node:http';
import {once} from 'node:events';

test('production fallback uses only known public HTTPS addresses; owner is never invented',()=>{
 const s=readSettings({});assert.equal(s.ready,true);assert.equal(s.site,DEFAULT_SITE);assert.equal(s.backend,DEFAULT_BACKEND);assert.equal(s.distribution,DEFAULT_BACKEND);assert.equal(s.owner,'');assert.equal(s.states.VYROX_OWNER_DISCORD_ID,'missing');
});
test('trim, trailing slash, and optional distribution are supported',()=>{
 const s=readSettings({SITE_ORIGIN:' '+DEFAULT_SITE+'/ ',VYROX_BACKEND_URL:DEFAULT_BACKEND+'/',VYROX_OWNER_DISCORD_ID:' 123456789012345678 '});assert.equal(s.ready,true);assert.equal(s.site,DEFAULT_SITE);assert.equal(s.backend,DEFAULT_BACKEND);assert.equal(s.owner,'123456789012345678');assert.equal(s.states.VYROX_DOWNLOAD_ORIGIN,'default');
});
test('explicit invalid addresses fail closed and identify only the key',()=>{
 for(const val of ['http://example.com','https://user:password@example.com','https://example.com/a','https://example.com/?x=1']){const s=readSettings({VYROX_BACKEND_URL:val});assert.equal(s.ready,false);assert.deepEqual(s.errors,['VYROX_BACKEND_URL']);assert.equal(s.states.VYROX_BACKEND_URL,'invalid');assert.ok(!JSON.stringify(s.states).includes(val));}
 assert.equal(readSettings({VYROX_BACKEND_URL:DEFAULT_SITE}).ready,false);
});
test('local mode never silently connects to live production',()=>{
 assert.equal(readSettings({},true).ready,false);const s=readSettings({SITE_ORIGIN:'http://localhost:3000',VYROX_BACKEND_URL:'http://127.0.0.1:8081'},true);assert.equal(s.ready,true);assert.equal(s.distribution,'http://127.0.0.1:8081');
});
test('production HTTP diagnosis, direct rewrite, absent owner and invalid config',async()=>{
 const keys=['SITE_ORIGIN','VYROX_BACKEND_URL','VYROX_DOWNLOAD_ORIGIN','VYROX_OWNER_DISCORD_ID'];const saved=Object.fromEntries(keys.map(k=>[k,process.env[k]]));for(const k of keys)delete process.env[k];
 const server=http.createServer((req,res)=>gateway(req,res));try{server.listen(0,'127.0.0.1');await once(server,'listening');const url='http://127.0.0.1:'+server.address().port;
 const get=p=>fetch(url+p,{redirect:'manual'});
 let r=await get('/v1/me');assert.equal(r.status,401);assert.equal(r.headers.get('x-vyrox-gateway'),VERSION);assert.equal((await r.json()).message,'Connexion requise.');
 assert.equal((await get('/api/gateway?route=me')).status,401);
 assert.equal((await get('/v1/me?route=gateway-status')).status,401);
 assert.equal((await get('/admin/login')).status,503);
 assert.equal((await get('/login')).status,200);
 r=await get('/v1/gateway-status');assert.equal(r.status,200);let d=await r.json();assert.equal(d.version,VERSION);assert.equal(d.ready,true);assert.equal(d.configuration.VYROX_OWNER_DISCORD_ID,'missing');assert.ok(!JSON.stringify(d).includes(DEFAULT_BACKEND));
 process.env.VYROX_BACKEND_URL='https://invalid.example/path';r=await get('/v1/gateway-status');assert.equal(r.status,503);d=await r.json();assert.equal(d.configuration.VYROX_BACKEND_URL,'invalid');assert.ok(!JSON.stringify(d).includes('invalid.example'));
 r=await get('/v1/me');assert.equal(r.status,503);d=await r.json();assert.deepEqual(d.variables,['VYROX_BACKEND_URL']);
 }finally{server.closeAllConnections();server.close();for(const k of keys){if(saved[k]===undefined)delete process.env[k];else process.env[k]=saved[k];}}
});
