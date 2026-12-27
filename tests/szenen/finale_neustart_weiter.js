const bis=(f,t=9)=>{for(let i=0;i<t*10&&!f();i++)S(.1)}; const durch=async(g=14)=>{let k=0;while(n.sz&&k++<g){n.weiter();n.weiter();S(.1)}}; const sh=()=>document.getElementById('sheet').innerText.replace(/\n+/g,' | ').slice(0,700);
G.saerge=()=>{}; await los(); n.S.fn={sg:2,art:'tot',tag:8,krieg:2,enden:[]}; const F=G.finale2;
G.fest=true; F.gelaende(1); await warte(900); F.n.fe=1; F.stufe(2); S(1); LL('vor',F.n.stufe,F.n.g.hp); F.n.g.hp=100; n.S.hp=1; (n.schaden||n.trifft||(()=>{}))(50); LL(Object.keys(n).join(' ').slice(0,900)); if(!0){ G.tot(); } S(1.5); await warte(500); S(1); LL('nach',F.n.stufe,F.n.g?.hp,n.S.hp,G.fest); await B('neu');
F.n.vor=JSON.stringify(n.S);
for(const e of ['morgen','zuzweit','hut','heilig','familie','tuer']){ n.S.fn.enden=[...new Set([...n.S.fn.enden,e])]; F.n.ende=e; F.karte(e); S(.5); K(0); S(1.5); await warte(700); S(2); if(n.sz) await durch(8); S(1); LL(e,V.rid,P.typ,G.fest,G.figur,n.S.gewonnen,n.S.phase,'hp',n.S.hp,n.S.herzen,'kg',n.S.kg.frieden,JSON.stringify(n.S.fn).slice(0,140),G.ziel?.()?.[0]); if(e==='morgen') await B('weiter'); F.n.fe=1; }
const sv=JSON.stringify(n.S).length; LL('stand',sv);
