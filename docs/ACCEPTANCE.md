# Collaudo — definizione di completamento

## Verifiche automatiche esistenti

Eseguire `npm run verify`. Copre catalogo, compatibilità, gating, scadenze, token, RSVP, formattazione date, QR, store e smoke HTTP. Le prove automatiche **non** dimostrano il realismo fotografico o la compatibilità con smartphone reali.

## Scena invitato

- [ ] Apertura da link personale e link generale; testi personalizzati presenti soltanto sul link corretto.
- [ ] Busta inizialmente chiusa; sigillo interattivo con click, tap e tastiera.
- [ ] Tocco avvia frattura, luce, patta/estrazione, audio con loop; nulla suona prima del tocco.
- [ ] Se blocco audio, compare controllo per riprovare; mute e preferenze rispettate.
- [ ] Countdown coerente con time zone e DST, tutte le sezioni e immagini leggibili.
- [ ] Maps URL, QR album e navigazione esterna funzionano; autorizzazioni album non sono simulate.
- [ ] RSVP con e senza partecipazione, limite bambini/adulti, privacy checkbox, deadline, prevenzione doppioni.
- [ ] `prefers-reduced-motion`, touch a 320px, Safari iOS, Chrome Android, Safari e Chrome desktop.

## Editor e attività commerciali

- [ ] 10 template distinti, opzioni non-cartoon, asset premium preview e blocco pubblicazione.
- [ ] Busta/12 carte/6 patte/12 cere/10 timbri/20 liner/20 rilievi/5 aperture/8 reveal con compatibilità.
- [ ] Persistenza bozza + snapshot: modifiche dopo publish non cambiano pagina live finché non si ripubblica.
- [ ] Account privato compra una volta per singolo progetto, senza attivare altri eventi.
- [ ] Studio/Agency rispetta limiti e periodi, rinnovi e sospensioni.
- [ ] White Label evento e account non si sbloccano da richieste anonime.
- [ ] Estensione pubblicazione non ripubblica modifiche in bozza.
- [ ] Link RSVP creati/revocati, export CSV, privacy e cancellazione dati.

## Infrastruttura prima del lancio

- [ ] JWT/cookie sessione reale, tenant isolation, RLS e CSRF dove necessario.
- [ ] Transazioni DB, backup/restore testato, migrazioni e rollback.
- [ ] Webhook billing verificato e idempotente, scenari di rimborso/chargeback.
- [ ] Storage cloud con ACL, validazione media, CDN e compressione.
- [ ] Verifica DNS, SSL e scadenza licenze White Label.
- [ ] Prezzi, termini, privacy/GDPR, musica e consenso risolti.
- [ ] Monitoraggio errori senza token/PII nei log.
- [ ] Performance su device reali: definire budget e registrare FPS e Core Web Vitals.
