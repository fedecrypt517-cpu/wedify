/** Provider boundaries. Production is fail-closed; only the operator supplies adapters. */
export async function loadProviders({demo,env=process.env}={}){
 if(demo)return{authProvider:null,paymentProvider:null,storageProvider:null,domainProvider:null,storeFactory:null};
 if(!env.PROVIDER_MODULE)throw new Error('PROVIDER_MODULE è obbligatorio in produzione: configura i servizi esterni (docs/INTEGRATIONS.md).');
 const modulePath=env.PROVIDER_MODULE.startsWith('.')?new URL(env.PROVIDER_MODULE,`file://${process.cwd()}/`).href:env.PROVIDER_MODULE;
 const plugin=await import(modulePath);
 if(typeof plugin.makeProviders!=='function')throw new Error('PROVIDER_MODULE deve esportare makeProviders(env)');
 const p=await plugin.makeProviders(env);
 for(const [name,test] of [['authProvider',x=>typeof x?.verifyRequest==='function'],['storageProvider',x=>typeof x?.upload==='function'],['storeFactory',x=>typeof x==='function']]){
  if(!test(p?.[name]))throw new Error(`${name} mancante o non valido nel provider di produzione`);
 }
 return{authProvider:p.authProvider,storageProvider:p.storageProvider,paymentProvider:p.paymentProvider||null,domainProvider:p.domainProvider||null,storeFactory:p.storeFactory,rateLimit:p.rateLimit||null};
}
