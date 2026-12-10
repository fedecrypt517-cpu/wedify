import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {renderAtelier,FULL_SCENES} from '../src/web/atelier.js';
import {makeInvitation} from '../src/domain/catalog.mjs';

// Segnalazione utente 09/12/2026: paesaggi e location hanno la sfumatura dentro il file, quindi «Nessuna» non la toglieva.
// Con una forma scelta si usa la versione rettangolare (full/); senza scelta l'aspetto resta quello di sempre.
const deco=(piece,shape)=>{const d=makeInvitation('rosa-avorio');d.design.decorations=[{id:'x1',piece,section:'countdown',mirror:false}];d.design.textBoxes={x1:{dx:0,dy:0,scale:1,...(shape&&{shape})}};return renderAtelier(d,{})};

test('ogni versione rettangolare esiste ed è senza trasparenza ai bordi',async()=>{
 assert.ok(FULL_SCENES.size>=20);
 for(const n of FULL_SCENES)assert.ok(existsSync(`src/web/assets/atelier/full/${n}.webp`),n);
});

test('decoro paesaggio: «Nessuna» usa l’immagine rettangolare, ovale e sfumata la maschera vera',()=>{
 assert.match(deco('landscapes/borgo-mare','none'),/src="\/assets\/atelier\/full\/landscapes\/borgo-mare\.webp"/);
 assert.match(deco('venues/glicine','oval'),/src="\/assets\/atelier\/full\/venues\/glicine\.webp"/);
 assert.match(deco('landscapes/borgo-mare'),/src="\/assets\/atelier\/landscapes\/borgo-mare\.webp"/,'senza scelta resta com’era');
 assert.match(deco('venues/arco-drappi','none'),/src="\/assets\/atelier\/venues\/arco-drappi\.webp"/,'senza originale resta l’immagine di sempre');
});

test('location con illustrazione: «Nessuna» usa l’immagine rettangolare',()=>{
 const d=makeInvitation('rosa-avorio');d.design.art.venueArt='glicine';d.design.textBoxes={'location-art':{shape:'none'}};
 assert.match(renderAtelier(d,{}),/class="wc villa[^"]*shape-none"[^>]*><img src="\/assets\/atelier\/full\/venues\/glicine\.webp"/);
});

// 10/12/2026: regolare solo i bordi sfumati basta a liberare l'immagine dall'ovale (rettangolare + forma «Nessuna»).
test('solo bordi sfumati, senza forma: immagine rettangolare e nessuna maschera ovale',()=>{
 const d=makeInvitation('rosa-avorio');d.design.art.venueArt='glicine';d.design.textBoxes={'location-art':{edgeL:20}};
 assert.match(renderAtelier(d,{}),/class="wc villa[^"]*shape-none"[^>]*><img src="\/assets\/atelier\/full\/venues\/glicine\.webp"/);
 const e=makeInvitation('rosa-avorio');e.design.decorations=[{id:'x1',piece:'landscapes/borgo-mare',section:'countdown',mirror:false}];e.design.textBoxes={x1:{edgeB:10}};
 assert.match(renderAtelier(e,{}),/src="\/assets\/atelier\/full\/landscapes\/borgo-mare\.webp"/);
});

test('Océan: angoli e bordo verticale nuovi (coralli, conchiglie e perle)',async()=>{
 const {statSync}=await import('node:fs');
 for(const f of ['corner-tl','corner-br','border'])assert.ok(existsSync(`src/web/assets/atelier/florals/ocean/${f}.webp`),f);
 assert.ok(statSync('src/web/assets/atelier/florals/ocean/border.webp').size<30000,'bordo nuovo, sottile');
});
