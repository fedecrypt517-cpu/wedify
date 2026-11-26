import test from 'node:test';
import assert from 'node:assert/strict';
import {requiredTier,includedAlternatives,planTier,OPTION_TIERS} from '../src/web/atelier-tiers.js';
import {makeInvitation} from '../src/domain/catalog.mjs';
import {canPublish} from '../src/domain/invitations.mjs';

test('un invito con soli elementi base resta essential',()=>{
 assert.deepEqual(requiredTier({art:{envelope:'classic',paper:'theme',florals:'lemons'}}),{tier:'essential',items:[]});
});

test('decide l\'elemento più alto, elencato dal più caro',()=>{
 assert.deepEqual(requiredTier({art:{envelope:'folder',paper:'navy',florals:'lemons'}}),
  {tier:'luxury',items:[{field:'paper',id:'navy',tier:'luxury'},{field:'envelope',id:'folder',tier:'premium'}]});
});

test('valori mancanti o sconosciuti contano come base',()=>{
 assert.equal(requiredTier({}).tier,'essential');
 assert.equal(requiredTier({art:{envelope:'xxx'}}).tier,'essential');
});

test('sostituisci con alternative incluse riporta solo ciò che supera il piano',()=>{
 const d={theme:'avorio-bordeaux',art:{envelope:'gate',paper:'navy',florals:'peony',landscape:'lake'}};
 const r=includedAlternatives(d,'premium');
 assert.deepEqual(r.art,{envelope:'classic',paper:'theme',florals:'peony',landscape:'lake'});
 assert.equal(d.art.envelope,'gate','il design originale non cambia');
 assert.deepEqual(includedAlternatives(d,'luxury'),d);
 assert.equal(includedAlternatives({theme:'bianco-salvia',art:{florals:'artdeco'}},'essential').art.florals,'hydrangea');
});

test('piano dell\'account → livello',()=>{
 assert.equal(planTier('agency'),'luxury');assert.equal(planTier('studio'),'premium');assert.equal(planTier('none'),'essential');
 assert.ok(OPTION_TIERS.envelope.gate==='luxury'&&OPTION_TIERS.paper.navy==='luxury'&&OPTION_TIERS.florals.artdeco==='luxury');
});

test('la pubblicazione di un invito Atelier dipende dai suoi elementi, non dai campi del vecchio motore',()=>{
 const d=makeInvitation('amalfi-botanico');d.design.engine='atelier';d.design.art.envelope='folder';
 const no=canPublish(d,{kind:'private',plan:'essential'});
 assert.equal(no.allowed,false);assert.ok(no.problems.some(p=>/Cartella/.test(p)));
 assert.equal(canPublish(d,{kind:'private',plan:'premium'}).allowed,true);
 const base=makeInvitation('amalfi-botanico');base.design.art.envelope='classic';base.design.envelope='gate';
 assert.equal(canPublish(base,{kind:'private',plan:'essential'}).allowed,true);
});
