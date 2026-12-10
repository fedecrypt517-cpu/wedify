/** Prezzi: solo ID Stripe da variabili d'ambiente; gli importi si impostano su Stripe uguali a PRICE_LIST (src/domain/invitations.mjs). */
const PRICE_ENV={
 STRIPE_PRICE_EVENT:{product:'private_event',plan:'luxury'},
 STRIPE_PRICE_PRO_10:{product:'pro_plan',plan:'pro10'},
 STRIPE_PRICE_PRO_20:{product:'pro_plan',plan:'pro20'},
 STRIPE_PRICE_PRO_50:{product:'pro_plan',plan:'pro50'},
 STRIPE_PRICE_UPGRADE_10_20:{product:'pro_upgrade',from:'pro10',plan:'pro20'},
 STRIPE_PRICE_UPGRADE_10_50:{product:'pro_upgrade',from:'pro10',plan:'pro50'},
 STRIPE_PRICE_UPGRADE_20_50:{product:'pro_upgrade',from:'pro20',plan:'pro50'},
 STRIPE_PRICE_WHITE_LABEL_EVENT:{product:'white_label_event'},
 STRIPE_PRICE_WHITE_LABEL_ACCOUNT_MONTH:{product:'white_label_account'},
 STRIPE_PRICE_WHITE_LABEL_ACCOUNT_YEAR:{product:'white_label_account'},
};
export const PRICE_ENV_KEYS=Object.keys(PRICE_ENV);
export function priceCatalog(env){
 return Object.fromEntries(Object.entries(PRICE_ENV).filter(([k])=>env[k]).map(([k,v])=>[env[k],{...v}]));
}
