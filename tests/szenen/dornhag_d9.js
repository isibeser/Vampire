const warte=async(ms=1200)=>{for(let i=0;i<150&&(!n.ort.kul||n.ort.kul.wart);i++)await new Promise(r=>setTimeout(r,60));await new Promise(r=>setTimeout(r,ms));for(let i=0;i<10;i++)n.bild(.05)};
const los=(q=9)=>{document.getElementById('nm').value='Valerian';document.getElementById('probe2').click();S(.3)};
const nach=(st,extra={})=>{los();n.warte.length=0;if(n.sz){let k=0;while(n.sz&&k++<60){n.weiter();n.weiter();S(.02)}}n.warte.length=0;G.kam=null;G.fest=false;n.S.werk.schritt=1;n.S.wz='schritt';n.S.dh={st,...(st===3?{teil:4,weg:'vergessen'}:{}),leute:{},meiler:0,laerm:0,sonne:200,f3:1,...extra};V.starte('welt',st===5?'heimweg':'dornhag',st===5?[12,26,Math.PI]:[12.5,12.6,Math.PI])};
{const roh=n.bild,R=n.W.ren,gl=R.getContext(),px=new Uint8Array(4),alt=window.foto;n.bild=()=>{};window.foto=async t=>{for(let i=0;i<6;i++)roh(.06);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);await new Promise(r=>setTimeout(r,20));return alt(t)};}
// Danach: alle vier Ausgänge besuchen, Speichern und Laden, Tod im Dorf
await n.W.modelle.nachladen();for(const art of ['rausch','vergessen','feuer','angst']){nach(6,{ende:art,brannte:0,war:0});S(1);await warte(300);S(3);L.push(art+' Leute '+V.npcs.length+' '+G.ziel()[0].slice(0,50)+' weg '+JSON.stringify(V.tu.filter(t=>t.art==='weg').map(t=>G.wegZu(t))));if(art==='feuer'||art==='angst')await B(art)}
nach(6,{ende:'angst'});V.starte('welt','heimweg','κ');S(.5);{const t=V.tu.find(q=>q.zu==='hof');P.x=t.x;P.z=t.z+t.dz*.3;S(.3)}L.push('von heimweg nach '+V.rid);S(1);
V.starte('welt','halle',[6,7,Math.PI]);S(1);const r=V.npcs.find(e=>e.raban);L.push('Raban in Halle '+!!r);await B('Halle');G.person(r)[1]();await auto(()=>G.dorn.n.du,{max:20,wahl:0,foto:/zzz/});G.dorn.n.du.e.hp-=400;S(.3);await auto(()=>!n.sz&&!G.fest,{max:10,foto:/zzz/});L.push('nach Übung '+n.modus+' seelen '+n.S.seelen+' '+V.npcs.some(e=>e.raban));
nach(3);S(1);n.A.schmerz(999,null,true);S(1);await new Promise(r=>setTimeout(r,2600));await auto(()=>n.modus==='spiel',{max:10,foto:/zzz/});L.push('nach Tod '+V.rid+' hp '+n.S.hp);
nach(5);n.S.dh.sonne=-29;S(3);await auto(()=>n.S.dh.st===6,{max:40,foto:/geraucht/});L.push('verbrannt '+V.rid);
// Alter Stand mit q 10: Raban kommt beim nächsten Besuch
n.S.dh=null;n.S.f.raban=0;n.S.q=11;n.S.schnell=0;n.S.phase='nacht';G.fest=false;V.starte('welt','halle',[6,7,Math.PI]);S(3);L.push('alt: st '+n.S.dh?.st);
