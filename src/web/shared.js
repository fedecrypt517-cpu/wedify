// Browser / Node shared utilities. No build step required.
export function safeCssColor(value,fallback='#f5eddd'){return typeof value==='string'&&/^#[0-9a-fA-F]{6}$/.test(value)?value:fallback;}
export function escapeHtml(value){return String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');}
export function safeLink(raw){
 if(typeof raw!=='string'||!raw)return'';
 if(/^\/(?:media|assets)\/[A-Za-z0-9._-]+$/.test(raw)||/^\/assets\/music\/[a-z0-9-]+\.mp3$/.test(raw)||/^\/media\/[a-f0-9-]{36}\/[a-f0-9]{36}\.(?:png|jpg|webp|mp3|wav|ogg)$/.test(raw))return raw;
 try{const u=new URL(raw);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return''}
}
export function zonedTimestamp(local,timeZone){
 const match=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(local||'');
 if(!match)return NaN;
 const [y,m,d,h,min]=match.slice(1).map(Number),target=Date.UTC(y,m-1,d,h,min);
 const formatter=new Intl.DateTimeFormat('en-GB',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 let guess=target;
 for(let i=0;i<3;i++){
  const parts=formatter.formatToParts(new Date(guess));const fields=Object.fromEntries(parts.filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
  const current=Date.UTC(+fields.year,+fields.month-1,+fields.day,+fields.hour,+fields.minute);
  guess+=target-current;
 }
 return guess;
}
export function formatDuration(ms){
 let s=Math.max(0,Math.floor((Number.isFinite(ms)?ms:0)/1000));
 const days=Math.floor(s/86400);s%=86400;const hours=Math.floor(s/3600);s%=3600;
 return{days,hours,minutes:Math.floor(s/60),seconds:s%60};
}
// QR Code Model 2, version 5 or 6, error correction L, byte mode, fixed mask 0.
// Encodes URLs up to 134 UTF-8 bytes (personal guest links included). For longer URLs, the app shows a direct link,
// never a fake/non-scannable QR code. Entire implementation is dependency-free.
function gfMultiply(x,y){let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11d);z^=((y>>>i)&1)*x;}return z;}
function ecc(data,degree){
 let generator=[1];let root=1;
 for(let i=0;i<degree;i++){
  const next=new Array(generator.length+1).fill(0);
  for(let j=0;j<generator.length;j++){next[j]^=generator[j];next[j+1]^=gfMultiply(generator[j],root)}
  generator=next;root=gfMultiply(root,2);
 }
 const coeff=generator.slice(1),remainder=new Array(degree).fill(0);
 for(const b of data){const factor=b^remainder[0];remainder.shift();remainder.push(0);for(let i=0;i<degree;i++)remainder[i]^=gfMultiply(coeff[i],factor)}
 return remainder;
}
// Version 5: one block of 108 data + 26 ec; version 6: two blocks of 68 data + 18 ec each, interleaved.
const QR_V=[{size:37,data:108,blocks:1,ec:26,align:30},{size:41,data:136,blocks:2,ec:18,align:34}];
function qrMatrix(value){
 const bytes=new TextEncoder().encode(value),V=QR_V.find(v=>bytes.length<=v.data-2);if(!V)throw new Error('Link troppo lungo per QR');
 const bits=[];const push=(val,len)=>{for(let i=len-1;i>=0;i--)bits.push((val>>>i)&1)};
 push(4,4);push(bytes.length,8);for(const b of bytes)push(b,8);
 push(0,Math.min(4,V.data*8-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>(a<<1)|b,0));
 for(let p=0;data.length<V.data;p++)data.push(p%2===0?0xec:0x11);
 const n=V.data/V.blocks,blocks=Array.from({length:V.blocks},(_,i)=>data.slice(i*n,(i+1)*n)),ecs=blocks.map(b=>ecc(b,V.ec));
 const all=[];for(let i=0;i<n;i++)blocks.forEach(b=>all.push(b[i]));for(let i=0;i<V.ec;i++)ecs.forEach(e=>all.push(e[i]));const size=V.size,A=V.align;
 const matrix=Array.from({length:size},()=>Array(size).fill(false));
 const reserved=Array.from({length:size},()=>Array(size).fill(false));
 const set=(r,c,black)=>{if(r<0||r>=size||c<0||c>=size)return;matrix[r][c]=!!black;reserved[r][c]=true;};
 const finder=(r,c)=>{for(let dr=-1;dr<=7;dr++)for(let dc=-1;dc<=7;dc++){const d=Math.max(Math.abs(dr-3),Math.abs(dc-3));set(r+dr,c+dc,(dr>=0&&dr<=6&&dc>=0&&dc<=6)&&(d===3||d<=1))}};
 finder(0,0);finder(0,size-7);finder(size-7,0);
 for(let i=8;i<size-8;i++){set(6,i,i%2===0);set(i,6,i%2===0)}
 for(let r=A-2;r<=A+2;r++)for(let c=A-2;c<=A+2;c++){const d=Math.max(Math.abs(r-A),Math.abs(c-A));set(r,c,d===2||d===0)}
 for(let i=0;i<9;i++){if(i!==6){set(8,i,false);set(i,8,false)}}
 for(let i=0;i<8;i++){set(8,size-1-i,false);set(size-1-i,8,false)}
 set(size-8,8,true);
 let bit=0;
 for(let right=size-1;right>=1;right-=2){if(right===6)right=5;
  for(let vertical=0;vertical<size;vertical++){
   const up=(((right+1)&2)===0);const r=up?size-1-vertical:vertical;
   for(let j=0;j<2;j++){const c=right-j;if(!reserved[r][c]){
    const b=bit<all.length*8? ((all[bit>>>3]>>>(7-(bit&7)))&1):0;bit++;
    matrix[r][c]=!!(b^(((r+c)%2)===0?1:0));
   }}
  }
 }
 // L ec level = 1, mask 0. Data word=0b01000. BCH(15,5), mask=0x5412.
 let word=8<<10;for(let i=14;i>=10;i--)if((word>>>i)&1)word^=0x537<<(i-10);
 const format=((8<<10)|word)^0x5412;
 const fb=i=>((format>>>i)&1)!==0;
 for(let i=0;i<=5;i++)set(8,i,fb(i));set(8,7,fb(6));set(8,8,fb(7));set(7,8,fb(8));
 for(let i=9;i<=14;i++)set(14-i,8,fb(i));
 for(let i=0;i<8;i++)set(8,size-1-i,fb(i));
 for(let i=8;i<15;i++)set(size-15+i,8,fb(i));
 set(size-8,8,true);
 return matrix;
}
export function renderQRCodeSvg(url,label='Codice QR per album fotografico'){
 try{
  if(!safeLink(url)||!/^https?:/.test(url))return'<span class="qr-unavailable">Link album non valido</span>';
  const m=qrMatrix(url),cells=[];
  m.forEach((row,r)=>row.forEach((black,c)=>{if(black)cells.push(`M${c+4} ${r+4}h1v1h-1z`)}));
  const w=m.length+8;
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" viewBox="0 0 ${w} ${w}" shape-rendering="crispEdges"><rect width="${w}" height="${w}" fill="white"/><path d="${cells.join('')}" fill="#24211e"/></svg>`;
 }catch{return'<span class="qr-unavailable">Link troppo lungo per il QR: usa un link breve</span>'}
}

// Brano esterno scelto dagli sposi: solo Spotify (brano, album, playlist) e YouTube, ricondotti a un identificativo verificato.
export function parseMusicLink(url){
 let u;try{u=new URL(String(url??'').trim())}catch{return null}
 if(u.protocol!=='https:')return null;
 const host=u.hostname.replace(/^(?:www|m|music)\./,''),yt=id=>/^[A-Za-z0-9_-]{11}$/.test(id||'')?{provider:'youtube',id}:null;
 if(host==='youtu.be')return yt(u.pathname.slice(1));
 if(host==='youtube.com'||host==='youtube-nocookie.com')return yt(u.searchParams.get('v')||u.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]);
 const m=host==='open.spotify.com'&&u.pathname.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist)\/([A-Za-z0-9]{22})(?:\/|$)/);
 return m?{provider:'spotify',kind:m[1],id:m[2]}:null;
}
export const validMusicEmbed=e=>!!e&&typeof e==='object'&&(e.provider==='youtube'&&Object.keys(e).length===2&&/^[A-Za-z0-9_-]{11}$/.test(e.id)
 ||e.provider==='spotify'&&Object.keys(e).length===3&&['track','album','playlist'].includes(e.kind)&&/^[A-Za-z0-9]{22}$/.test(e.id));
export const musicEmbedSrc=(e,start=0)=>e.provider==='youtube'
 ?`https://www.youtube-nocookie.com/embed/${e.id}?enablejsapi=1&playsinline=1&rel=0&loop=1&playlist=${e.id}${start>=1?`&start=${Math.floor(start)}`:''}`
 :`https://open.spotify.com/embed/${e.kind}/${e.id}`;
