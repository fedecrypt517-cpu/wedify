// Filigrana invisibile delle grafiche: diritti © Wedify e un'impronta unica per file nei metadati (XMP per WebP, iTXt per PNG).
// I pixel non cambiano (nessuna ricodifica). Resta nei file scaricati o copiati; non sopravvive a screenshot o ricodifica.
import {createHash} from 'node:crypto';
import {crc32} from 'node:zlib';

export const fingerprint=rel=>'WDF-'+createHash('sha256').update('wedify-asset:'+rel).digest('hex').slice(0,20);
const xmp=id=>`<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/" xmpRights:Marked="True"><dc:rights><rdf:Alt><rdf:li xml:lang="x-default">© Wedify. Opera protetta: riproduzione e riuso vietati senza autorizzazione.</rdf:li></rdf:Alt></dc:rights><dc:identifier>${id}</dc:identifier></rdf:Description></rdf:RDF></x:xmpmeta>`;
const chunk=(tag,data)=>{const pad=data.length%2?Buffer.alloc(1):Buffer.alloc(0),h=Buffer.alloc(8);h.write(tag,0,'latin1');h.writeUInt32LE(data.length,4);return Buffer.concat([h,data,pad])};

function webp(buf,id){
 if(buf.toString('latin1',0,4)!=='RIFF'||buf.toString('latin1',8,12)!=='WEBP')return buf;
 const kind=buf.toString('latin1',12,16),body=buf.subarray(12);
 if(buf.includes('xmpmeta'))return buf;   // già marcato
 let head,rest;
 if(kind==='VP8X'){head=Buffer.from(body.subarray(0,18));head[8]|=0x04;rest=body.subarray(18)}
 else{
  let w,h,alpha=0;const d=body.subarray(8);
  if(kind==='VP8 '){if(d[3]!==0x9d||d[4]!==0x01||d[5]!==0x2a)return buf;w=d.readUInt16LE(6)&0x3fff;h=d.readUInt16LE(8)&0x3fff}
  else if(kind==='VP8L'){if(d[0]!==0x2f)return buf;const b=d.readUInt32LE(1);w=(b&0x3fff)+1;h=((b>>>14)&0x3fff)+1;alpha=(b>>>28)&1?0x10:0}
  else return buf;
  const x=Buffer.alloc(10);x[0]=0x04|alpha;x.writeUIntLE(w-1,4,3);x.writeUIntLE(h-1,7,3);head=chunk('VP8X',x);rest=body;
 }
 const out=Buffer.concat([Buffer.from('RIFF\0\0\0\0WEBP','latin1'),head,rest,chunk('XMP ',Buffer.from(xmp(id),'utf8'))]);
 out.writeUInt32LE(out.length-8,4);return out;
}

function png(buf,id){
 if(buf.readUInt32BE(0)!==0x89504e47||buf.includes('WDF-'))return buf;
 const data=Buffer.concat([Buffer.from('XML:com.adobe.xmp\0\0\0\0\0','latin1'),Buffer.from(xmp(id),'utf8')]);
 const c=Buffer.alloc(12+data.length);c.writeUInt32BE(data.length,0);c.write('iTXt',4,'latin1');data.copy(c,8);c.writeUInt32BE(crc32(c.subarray(4,8+data.length)),8+data.length);
 const end=buf.length-12;   // IEND è sempre l'ultimo blocco
 return buf.toString('latin1',end+4,end+8)==='IEND'?Buffer.concat([buf.subarray(0,end),c,buf.subarray(end)]):buf;
}

export function watermark(rel,buf){
 if(/\.webp$/.test(rel))return webp(buf,fingerprint(rel));
 if(/\.png$/.test(rel))return png(buf,fingerprint(rel));
 return buf;
}
