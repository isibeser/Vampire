await los(); await warte(400); frei(); n.warte.length=0; const durch=async(g=14)=>{let k=0;while(n.sz&&k++<g){n.weiter();n.weiter();S(.1)}}; const sh=()=>document.getElementById('sheet').innerText.replace(/\n+/g,' | ').slice(0,160);
n.S.schnell=0; n.S.tu={st:0,weg:{},zurueck:[]}; n.S.tag=15; n.S.kg.tuTag=10; G.reich.RK().kf=1; n.S.rk.tag=15; n.S.rk.ev=[]; V.starte('welt','halle',[6,8,Math.PI]); await warte(400); for(let i=0;i<100&&!n.sz;i++)S(.2); await durch(); S(.3); LL(sh()); K(0); S(1); await warte(300); LL(V.rid,n.S.tu.st);
// Tod im Turm
frei(); n.S.hp=1; G.tot(); S(.5); await warte(300); LL('nach Tod',V.rid,n.S.hp);
// Laden mitten im Turm
G.lade(); LL('laden',n.S.tu.st,n.S.tu.gem);
// Besuch beim Schlafen
frei(); n.warte.length=0; n.S.tu={st:2,tag:3,weg:{},zurueck:[]}; n.S.phase='nacht'; V.starte('welt','halle',[6,8,Math.PI]); await warte(300); LL('faellig',G.besuch.faellig()); let lag=0; LL('traum',G.traum(()=>{lag=1})); S(.5); await warte(400); LL(n.S.phase,V.rid,n.S.be.st); for(let i=0;i<60&&!n.sz;i++)S(.1); await durch(); S(.3); LL(sh());
