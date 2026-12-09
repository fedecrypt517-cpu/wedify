/** Photorealistic wax-seal artwork selected by the same colour token across editor and guest view. */
const COLOURS = new Set(['champagne','burgundy','rose','pearl','black','gold','sage','copper','ink','terracotta','silver','ivory','ocean']);
export function waxSealAsset(colour){
 const safe=COLOURS.has(colour)?colour:'champagne';
 return `/assets/wax/seal-${safe}.webp`;
}
export function waxMonogramTone(colour){
 return ['burgundy','black','ink','copper','terracotta','ocean'].includes(colour)?'light':'dark';
}
