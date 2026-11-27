// Colori della busta: la foto resta la stessa, una tinta a moltiplicazione (filtro SVG) ne conserva ombre, pieghe e rilievi.
// Condiviso da invito, miniature dello studio e backend.
export const ENVELOPE_COLORS=[
 ['natural','Naturale',null],['blush','Cipria','#f3d9d2'],['sage','Salvia','#cfdcc6'],['sky','Azzurro polvere','#d3dfea'],
 ['lavender','Lavanda','#ddd5ea'],['sand','Sabbia','#ead9bf'],['pearl','Grigio perla','#dcdad6'],
 ['forest','Verde bosco','#8fa489'],['navy','Blu notte','#5d6d8c'],['wine','Bordeaux','#9a5860']
];
const BY_ID=new Map(ENVELOPE_COLORS.map(([id,,hex])=>[id,hex]));
export const isEnvelopeColor=id=>BY_ID.has(id);
const ch=(hex,i)=>(parseInt(hex.slice(1+i*2,3+i*2),16)/255).toFixed(3);
/** Filtro della tinta, oppure null per il colore naturale o un valore sconosciuto. */
export function envTint(id){
 const hex=BY_ID.get(id);if(!hex)return null;
 return {filter:`url(#envc-${id})`,svg:`<svg class="envc-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><filter id="envc-${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${ch(hex,0)} 0 0 0 0 0 ${ch(hex,1)} 0 0 0 0 0 ${ch(hex,2)} 0 0 0 0 0 1 0"/></filter></svg>`};
}
