await los();V.starte('welt','halle',[6,8,Math.PI]);await warte();V.starte('welt','krug',[4,4,Math.PI]);await warte();await B('Krug '+G.ziel()[0]);frei();
const e=n.ort.npcs.find(e=>e.p==='rupert');
P.x=e.x+1;P.z=e.z;n.wandeln(e);S(.2);n.balz.p=.1;n.balzStopp();S(.2);
const lade=async()=>{for(let i=0;i<60&&(!V.kul||V.kul.wart);i++)await new Promise(r=>setTimeout(r,50))};
n.W1=lade;
await auto(()=>n.modus==='panel',{max:30,ab:/zähle/});await lade();await B('WAHL1');K(1);await auto(()=>n.modus==='panel',{max:30});await B('WAHL2');K(0);S(.5);
await auto(()=>V.rid==='wald',{max:30});await lade();S(1.5);await warte(200);await B('Jagd');S(2);await B('Jagd2');
P.x-=3;S(1.5);await B('Kampf');for(let i=0;i<30&&n.G.brut.n.jagd;i++){for(const q of V.fe)if(q.hp>0&&q.jagd)q.hp-=9;S(1);if(i==1)await B('Kampf2')}
await auto(()=>n.modus==='panel',{max:30});await B('WAHL3');K(0);await auto(()=>V.rid==='halle'&&!n.sz&&n.modus==='panel',{max:40});await B('ENDE');
L.push(JSON.stringify(n.S.diener),JSON.stringify(n.S.hf),n.S.wz,n.S.blut+' '+G.fest);
