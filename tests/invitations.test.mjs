import test from 'node:test';
import assert from 'node:assert/strict';
import { canPublish, normalizeRSVP, guestView, generateToken, tokenHash, planLimits } from '../src/domain/invitations.mjs';
import { makeInvitation } from '../src/domain/catalog.mjs';

test('premium assets in Essential show upgrade barrier',()=>{
 const doc=makeInvitation('noir-velvet');doc.design.art.paper='navy';
 assert.equal(canPublish(doc,{kind:'private',plan:'essential'}).allowed,false);
 assert.equal(canPublish(doc,{kind:'private',plan:'luxury'}).allowed,true);
});
test('white label requires per-event grant or org add-on',()=>{
 const doc=makeInvitation('amalfi-botanico'); doc.branding.whiteLabel=true;
 assert.equal(canPublish(doc,{kind:'pro',plan:'pro10',whiteLabel:false}).allowed,false);
 assert.equal(canPublish(doc,{kind:'pro',plan:'pro10',whiteLabelEvent:true}).allowed,true);
});
test('RSVP does not permit more guests than invitation allowance',()=>{
 assert.throws(()=>normalizeRSVP({name:'Eva',attending:true,adults:5,children:0,consent:true},{maxGuests:2}),/massimo/i);
 assert.deepEqual(normalizeRSVP({name:' Eva ',attending:false,adults:0,children:0,consent:true},{maxGuests:2}).name,'Eva');
});
test('guest personalized preview never contains token hash or internal notes',()=>{
 const d=makeInvitation('amalfi-botanico'); const view=guestView(d,{label:'Famiglia Rossi',maxGuests:3,tokenHash:'privatehash',notes:'vip'});
 assert.equal(view.greeting,'Famiglia Rossi'); assert.equal(JSON.stringify(view).includes('privatehash'),false);
 assert.equal(JSON.stringify(view).includes('vip'),false);
});
test('personal guest links use unpredictable tokens and only hashes are stored',()=>{
 const a=generateToken(),b=generateToken();
 assert.notEqual(a,b); assert.ok(a.length>=30); assert.notEqual(tokenHash(a),a);
});
test('plan limits are concrete and predictable',()=>{assert.equal(planLimits('luxury').weddings,1);assert.equal(planLimits('pro50').weddings,50)});
