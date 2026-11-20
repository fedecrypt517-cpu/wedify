/** Optional WebGL1 wax-surface renderer. CSS remains a fully working fallback.
 * No external dependencies, no requestAnimationFrame loop and no account needed.
 * Front shell is bevelled with radial embossing; seal typography stays semantic HTML.
 */
export function waxColor(name){
 const map={burgundy:[.48,.17,.20],champagne:[.73,.53,.29],pearl:[.82,.77,.67],rose:[.63,.37,.40],sage:[.38,.46,.39],terracotta:[.66,.31,.21],ink:[.21,.19,.24],gold:[.62,.42,.18],silver:[.54,.54,.55],copper:[.62,.28,.17],ivory:[.82,.74,.61],black:[.12,.11,.12]};
 return map[name]||map.burgundy;
}
export function buildWaxGeometry({segments=96,rings=12}={}){
 const positions=[],normals=[],indices=[];
 const irregular=t=>1+.013*Math.cos(3*t+.4)+.018*Math.sin(7*t)+.024*Math.sin(11*t+1.9)+.009*Math.cos(19*t);
 const add=(x,y,z,nx,ny,nz)=>{positions.push(x,y,z);const len=Math.hypot(nx,ny,nz)||1;normals.push(nx/len,ny/len,nz/len)};
 for(let ring=0;ring<=rings;ring++){
  const r=ring/rings;
  for(let a=0;a<segments;a++){
   const t=a*2*Math.PI/segments,c=Math.cos(t),s=Math.sin(t),radius=r*irregular(t);
   const bump=.009*Math.sin(t*8+radius*25)+.007*Math.cos(t*17-radius*19);
   const edge=Math.max(0,(r-.78)/.22);
   const groove=.033*Math.exp(-(((r-.69)/.058)**2));
   const height=.13+.095*(1-r*r)-edge*edge*.095-groove+bump*r;
   const dzdr=-.19*r-.19*edge/.22+.07*(r-.69)/(.058*.058)*Math.exp(-(((r-.69)/.058)**2));
   add(radius*c,radius*s,height,-dzdr*c,-dzdr*s,1);
  }
 }
 for(let ring=0;ring<rings;ring++)for(let j=0;j<segments;j++){
  const next=(j+1)%segments,b=ring*segments,a=(ring+1)*segments;
  indices.push(b+j,a+j,b+next,b+next,a+j,a+next);
 }
 const sideStart=positions.length/3;
 for(let a=0;a<segments;a++){
  const t=a*2*Math.PI/segments,r=irregular(t),c=Math.cos(t),s=Math.sin(t);
  add(r*c,r*s,.035,c,s,.07);add(r*c,r*s,-.055,c,s,.05);
 }
 for(let a=0;a<segments;a++){
  const next=(a+1)%segments,k=sideStart+a*2,n=sideStart+next*2;
  indices.push(k,k+1,n,k+1,n+1,n);
 }
 return{positions:new Float32Array(positions),normals:new Float32Array(normals),indices:new Uint16Array(indices)};
}
const VERTEX=`attribute vec3 aPosition;
attribute vec3 aNormal;
varying vec3 vNormal;
varying vec3 vPos;
void main(){
 float ay=0.12;float ax=-0.10;
 vec3 p=aPosition;
 p=vec3(cos(ay)*p.x+sin(ay)*p.z,p.y,-sin(ay)*p.x+cos(ay)*p.z);
 p=vec3(p.x,cos(ax)*p.y-sin(ax)*p.z,sin(ax)*p.y+cos(ax)*p.z);
 vec3 n=aNormal;
 n=vec3(cos(ay)*n.x+sin(ay)*n.z,n.y,-sin(ay)*n.x+cos(ay)*n.z);
 n=vec3(n.x,cos(ax)*n.y-sin(ax)*n.z,sin(ax)*n.y+cos(ax)*n.z);
 vPos=p;vNormal=normalize(n);
 gl_Position=vec4(p.x*0.88,p.y*0.88,p.z*0.16,1.0);
}`;
const FRAGMENT=`precision mediump float;
varying vec3 vNormal;
varying vec3 vPos;
uniform vec3 uPigment;
float noise(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec3 n=normalize(vNormal);
 vec3 light=normalize(vec3(-0.45,0.75,1.15));
 vec3 view=normalize(vec3(0.08,-0.03,1.0));
 float diffuse=max(dot(n,light),0.0);
 float reflectivity=pow(max(dot(reflect(-light,n),view),0.0),22.0);
 float sheen=pow(1.0-max(dot(n,view),0.0),3.0);
 float mottled=(noise(floor(vPos.xy*140.0))-.5)*0.055;
 float micro=(sin(vPos.x*82.0)*cos(vPos.y*64.0))*.018;
 float lit=.39+diffuse*.67+reflectivity*.47+sheen*.28+mottled+micro;
 vec3 color=uPigment*lit+vec3(reflectivity*.14);
 gl_FragColor=vec4(color,1.0);
}`;
function compile(gl,kind,source){const shader=gl.createShader(kind);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);throw new Error('WebGL shader compilation failed')}return shader}
export function initWaxSealRenderer(button,waxName){
 if(!button||typeof document==='undefined')return()=>{};
 const canvas=document.createElement('canvas');canvas.className='wax-webgl';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;left:-5%;top:-5%;width:110%;height:110%;pointer-events:none;z-index:1;';
 button.prepend(canvas);
 let gl;
 try{gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false,depth:true})||canvas.getContext('experimental-webgl',{alpha:true,antialias:true});if(!gl)throw new Error('WebGL not available');
  const program=gl.createProgram(),vs=compile(gl,gl.VERTEX_SHADER,VERTEX),fs=compile(gl,gl.FRAGMENT_SHADER,FRAGMENT);
  gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error('WebGL linking failed');gl.useProgram(program);
  const mesh=buildWaxGeometry();
  const upload=(arr,attr)=>{const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,attr);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);return buf};
  const buffers=[upload(mesh.positions,'aPosition'),upload(mesh.normals,'aNormal')];
  const element=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,element);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);buffers.push(element);
  gl.uniform3fv(gl.getUniformLocation(program,'uPigment'),new Float32Array(waxColor(waxName)));
  const dpr=Math.min(2,window.devicePixelRatio||1),w=button.clientWidth||88,h=button.clientHeight||88;
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);gl.viewport(0,0,canvas.width,canvas.height);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
  return()=>{buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);canvas.remove()};
 }catch{canvas.remove();return()=>{}}
}
