{const roh=n.bild,R=n.W.ren,gl=R.getContext(),px=new Uint8Array(4),alt=window.foto;n.bild=()=>{};window.roh=roh;window.foto=async t=>{for(let i=0;i<10;i++)roh(.06);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);await new Promise(r=>setTimeout(r,20));return alt(t)};}
await new Promise(r=>setTimeout(r,2500));
const LL=(...a)=>L.push(a.map(x=>typeof x==='object'?JSON.stringify(x):x).join(' '));
const warte=async(ms=1200)=>{for(let i=0;i<150&&(!n.ort.kul||n.ort.kul.wart);i++)await new Promise(r=>setTimeout(r,60));await new Promise(r=>setTimeout(r,ms))};
