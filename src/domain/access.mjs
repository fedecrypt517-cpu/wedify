import {randomInt} from 'node:crypto';
// Accesso su invito mentre i pagamenti sono sospesi: l'amministratore genera un codice e lo consegna di persona.
// 6 caratteri senza quelli che si confondono a voce o a mano (0/O, 1/I/L).
export const CODE_ALPHABET='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newAccessCode=()=>Array.from({length:6},()=>CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join('');
// Cosa sblocca il codice: sposi = un matrimonio con tutte le opzioni; agenzie = pacchetto da 10/20/50 matrimoni per 12 mesi.
export const ACCESS_PLANS={sposi:{kind:'private',plan:'luxury',label:'Sposi'},pro10:{kind:'pro',plan:'pro10',label:'Agenzia · 10'},pro20:{kind:'pro',plan:'pro20',label:'Agenzia · 20'},pro50:{kind:'pro',plan:'pro50',label:'Agenzia · 50'}};
// Passaggi consentiti per azione: stato di partenza → stato finale (null = dipende dall'account già creato).
export const ACCESS_ACTIONS={block:{from:['pending','active'],to:'blocked'},unblock:{from:['blocked'],to:null},revoke:{from:['pending','active','blocked'],to:'revoked'}};
