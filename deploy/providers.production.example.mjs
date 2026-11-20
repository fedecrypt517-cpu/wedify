/**
 * ESEMPIO DI CONTRATTO, NON UN PROVIDER REALE.
 * Claude Code deve implementare deploy/providers.production.mjs usando gli account autorizzati.
 * Questo esempio fallisce intenzionalmente: non sostituire con un bypass della sicurezza.
 */
export async function makeProviders(_env){
 throw new Error('Provider produzione non collegati. Leggi docs/INTEGRATIONS.md prima del deploy.');
}
