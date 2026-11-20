/** Prezzi: solo ID Stripe da variabili d'ambiente. Nessun importo nel codice (listino non ancora approvato). */
const PRICE_ENV={
 STRIPE_PRICE_ESSENTIAL:{product:'private_event',plan:'essential'},
 STRIPE_PRICE_PREMIUM:{product:'private_event',plan:'premium'},
 STRIPE_PRICE_LUXURY:{product:'private_event',plan:'luxury'},
 STRIPE_PRICE_STUDIO_MONTH:{product:'organization_subscription',plan:'studio'},
 STRIPE_PRICE_STUDIO_YEAR:{product:'organization_subscription',plan:'studio'},
 STRIPE_PRICE_AGENCY_MONTH:{product:'organization_subscription',plan:'agency'},
 STRIPE_PRICE_AGENCY_YEAR:{product:'organization_subscription',plan:'agency'},
 STRIPE_PRICE_WHITE_LABEL_EVENT:{product:'white_label_event'},
 STRIPE_PRICE_WHITE_LABEL_ACCOUNT_MONTH:{product:'white_label_account'},
 STRIPE_PRICE_WHITE_LABEL_ACCOUNT_YEAR:{product:'white_label_account'},
 STRIPE_PRICE_EXTENSION_6:{product:'extension',months:6},
 STRIPE_PRICE_EXTENSION_12:{product:'extension',months:12},
};
export const PRICE_ENV_KEYS=Object.keys(PRICE_ENV);
export function priceCatalog(env){
 return Object.fromEntries(Object.entries(PRICE_ENV).filter(([k])=>env[k]).map(([k,v])=>[env[k],{...v}]));
}
