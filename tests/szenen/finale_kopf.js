const warte=async(ms=1200)=>{for(let i=0;i<150&&(!n.ort.kul||n.ort.kul.wart);i++)await new Promise(r=>setTimeout(r,60));await new Promise(r=>setTimeout(r,ms));for(let i=0;i<6;i++)n.bild(.05)};
const los=async()=>{document.getElementById('nm').value='Valerian';document.getElementById('probe9').click();await new Promise(r=>setTimeout(r,60));S(.3)};
const frei=()=>{let k=0;while(n.sz&&k++<60){n.weiter();n.weiter();S(.02)}n.warte.length=0;G.kam=null;G.fest=false};
{const roh=n.bild,R=n.W.ren,gl=R.getContext(),px=new Uint8Array(4),alt=window.foto;n.bild=()=>{};window.foto=async t=>{for(let i=0;i<30;i++)roh(.06);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);await new Promise(r=>setTimeout(r,20));return alt(t)};}
await new Promise(r=>setTimeout(r,2500));
const LL=(...a)=>L.push(a.map(x=>typeof x==='object'?JSON.stringify(x):x).join(' '));
const bis=(f,t=9)=>{for(let i=0;i<t*10&&!f();i++)S(.1)}; const durch=async(g=14)=>{let k=0;while(n.sz&&k++<g){n.weiter();n.weiter();S(.1)}}; const sh=()=>document.getElementById('sheet').innerText.replace(/\n+/g,' | ').slice(0,700);
