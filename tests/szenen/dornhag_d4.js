const warte=async(ms=1200)=>{for(let i=0;i<150&&(!n.ort.kul||n.ort.kul.wart);i++)await new Promise(r=>setTimeout(r,60));await new Promise(r=>setTimeout(r,ms));for(let i=0;i<10;i++)n.bild(.05)};
const los=(q=9)=>{document.getElementById('nm').value='Valerian';document.getElementById('probe2').click();S(.3)};
const nach=(st,extra={})=>{los();n.warte.length=0;if(n.sz){let k=0;while(n.sz&&k++<60){n.weiter();n.weiter();S(.02)}}n.warte.length=0;G.kam=null;G.fest=false;n.S.werk.schritt=1;n.S.wz='schritt';n.S.dh={st,leute:{},meiler:0,laerm:0,sonne:200,f3:1,...extra};V.starte('welt',st===5?'heimweg':'dornhag',st===5?[12,26,Math.PI]:[12.5,12.6,Math.PI])};
{const roh=n.bild,R=n.W.ren,gl=R.getContext(),px=new Uint8Array(4),alt=window.foto;n.bild=()=>{};window.foto=async t=>{for(let i=0;i<6;i++)roh(.06);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);await new Promise(r=>setTimeout(r,20));return alt(t)};}
nach(2);S(1);await warte(9000);await auto(()=>!G.fest&&!n.sz,{max:40,foto:/zzz/});
const ms=(q)=>{const t=performance.now();for(let i=0;i<4;i++)n.bild(.05);L.push(q+' ms '+((performance.now()-t)/4|0))};S(12);
await auto(()=>n.modus==='panel',{max:40,foto:/Rechnung/});await B('Wahl');K(0);await auto(()=>/Takte/.test(n.sz?.text||''),{max:40,foto:/zähle/});
await auto(()=>n.S.dh.st===3,{max:60,foto:/Raban schon|Plong|Gesicht|Uhr|Zählen/});await B('schwarz');S(1);await warte(300);await auto(()=>!G.fest&&!n.sz&&n.modus==='spiel',{max:40,foto:/Türen|Bis zum/});await B('Nacht');L.push(G.ziel()[0]+' leute '+G.dorn.n.leute.length+' tor '+V.feld[18].slice(10,16));
