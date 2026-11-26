import test from 'node:test';
import assert from 'node:assert/strict';
import { canPublish, expiryDate, normalizeRSVP, guestView, generateToken, tokenHash, planLimits } from '../src/domain/invitations.mjs';
import { makeInvitation } from '../src/domain/catalog.mjs';

test('premium assets in Essential show upgrade barrier',()=>{
 const doc=makeInvitation('noir-velvet');doc.design.art.paper='navy';
 assert.equal(canPublish(doc,{kind:'private',plan:'essential'}).allowed,false);
 assert.equal(canPublish(doc,{kind:'private',plan:'luxury'}).allowed,true);
});
test('white label requires per-event grant or org add-on',()=>{
 const doc=makeInvitation('amalfi-botanico'); doc.branding.whiteLabel=true;
 assert.equal(canPublish(doc,{kind:'pro',plan:'studio',whiteLabel:false}).allowed,false);
 assert.equal(canPublish(doc,{kind:'pro',plan:'studio',whiteLabelEvent:true}).allowed,true);
});
test('expiry starts from wedding date and includes purchased extensions',()=>{
 assert.equal(expiryDate('2027-06-20T16:00:00','Europe/Rome',6,0).slice(0,10),'2027-12-20');
 assert.equal(expiryDate('2027-06-20T16:00:00','Europe/Rome',6,12).slice(0,10),'2028-12-20');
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
test('plan limits are concrete and predictable',()=>{assert.equal(planLimits('premium').durationMonths,12);assert.equal(planLimits('luxury').durationMonths,24)});
