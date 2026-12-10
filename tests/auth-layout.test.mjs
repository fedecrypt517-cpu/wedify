import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const app=readFileSync(new URL('../src/web/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/web/style.css',import.meta.url),'utf8');
const fn=app.slice(app.indexOf('function authPage('),app.indexOf('async function submitAuth('));

test('accesso a scheda doppia su foto sfumata (variante C): logo e vantaggi a sinistra, modulo a destra', ()=>{
 assert.match(fn,/<main class="auth-page">\$\{HOME_BTN\}<div class="auth-shell"><aside class="auth-pitch">/);
 assert.match(fn,/class="auth-brand"[^>]*data-auth-mode="login"/);
 assert.match(fn,/<div class="auth-card">/);
 assert.match(fn,/<div class="auth-or">oppure<\/div>/);
 assert.match(css,/\.auth-page\{[^}]*home-photo\.webp/);
 assert.match(css,/\.auth-shell\{[^}]*grid-template-columns:1fr 1fr/);
 assert.match(css,/@media\(max-width:820px\)\{[^\n]*\.auth-shell\{grid-template-columns:1fr/,'su telefono una colonna');
});

test('le funzioni restano tutte: prova, attiva account con codice, password dimenticata, torna all’accesso', ()=>{
 assert.match(fn,/data-auth-mode="recover">Password dimenticata\?<\/button>/);
 assert.match(fn,/class="outline-button full" data-nav="\/prova">Prova senza account/);
 assert.match(fn,/Avete un codice di accesso\? <button type="button" class="auth-link" data-auth-mode="signup">Attivate l’account/);
 assert.match(fn,/Hai già un account\? <button type="button" class="auth-link" data-auth-mode="login">Accedi/);
 assert.match(fn,/data-nav="\/prova">Torna alla prova/);
 assert.match(fn,/data-auth-mode="login">Torna all’accesso/);
 assert.match(fn,/<form data-auth="\$\{mode\}">/);
});
