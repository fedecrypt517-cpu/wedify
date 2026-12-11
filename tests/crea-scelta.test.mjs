import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';

const app=readFileSync('src/web/app.js','utf8'),page=app.slice(app.indexOf('async function createPage'),app.indexOf('async function guestEditor'));

test('«Scegliete come iniziare» come il mockup (11/12/2026): due schede con foto, elenchi e pulsanti',()=>{
 for(const f of ['crea-zero','crea-collezione']){assert.ok(existsSync(`src/web/assets/${f}.webp`),f);assert.match(page,new RegExp(`card\\('${f}'`))}
 assert.match(page,/Iniziate da zero/);assert.match(page,/Scoprite le collezioni/);
 assert.match(page,/'\/prova\?start=zero'/);assert.match(page,/'\/crea\?da=template'/);assert.match(page,/data-nav="\$\{nav\}"/);
 assert.match(page,/\$\{state\.templates\.length\} collezioni d’autore/,'numero dal catalogo vero');
 assert.match(page,/Layout libero/);assert.match(page,/palette cromatica su misura/);
 assert.doesNotMatch(page,/100%|designer professionisti|22 collezioni/);
 assert.match(page,/Sempre incluso/);
 for(const s of ['RSVP','Mappa','Musica'])assert.match(page,new RegExp(s));
});
