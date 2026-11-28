import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loginView} from '../lib/views.mjs';
test('login uses only configured Discord provider and correct entry point',()=>{
 const account=loginView('account','ready');
 const admin=loginView('admin','ready');
 assert.match(account,/href="\/v1\/auth\/discord\/start\?next=account"/);
 assert.match(admin,/href="\/v1\/auth\/discord\/start\?next=admin"/);
 assert.doesNotMatch(account,/<input|type="password"/);
 assert.match(account,/disabled>Adresse e-mail/);
 assert.match(account,/disabled>Google/);
});
test('unconfigured or unavailable server never presents an active OAuth button',()=>{
 for(const state of ['unconfigured','unavailable']){
  const html=loginView('admin',state);
  assert.doesNotMatch(html,/href="\/v1\/auth\/discord\/start/);
  assert.match(html,/Connexion Discord indisponible/);
 }
});
test('Ultra preview and account switch are present on both pages',()=>{
 for(const mode of ['account','admin']){
  const page=loginView(mode,'ready');
  assert.match(page,/src="\/vyrox-ultra-preview\.png"/);
  assert.match(page,/Aperçu illustratif/);
  assert.match(page,mode==='admin'?/href="\/login"[^>]*>← Connexion client/:/href="\/admin\/login"[^>]*>◇ Connexion administrateur/);
 }
 assert.match(loginView('admin','unconfigured'),/disabled>Continuer avec Discord/);
});
