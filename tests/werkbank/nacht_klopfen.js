// Der ganze Besuch vom Klopfen bis „Ihr nach!“. Ein Bild kurz nach jedem Schnitt und zu jeder Zeile
go(); await warte(900); weg(); G.szenen.nachtwache(); await warte(500); n.warte.length=0; weg(); const E=G.ersteNacht; G.fest=true; n.A.finsterJetzt(0); E.n.auf=.9; E.n.miraWeg=0; n.V.npcs.forEach(e=>e.fig.g.visible=true); P.fig.spiel('sitzen',{neu:1}); P.py=.06; n.A.buehne({karte:.06,lampe:0,mond:.2,umgeb:.14},9,1);
const VON='klopfen', BIS=null;
E.tuer.klopfen(); if(VON!=='klopfen'){S(.1);n.warte.length=0;if(/oeffnen|riegel|schwelle/.test(VON)){E.tuer.probe()}E.tuer[VON]()} let lk=null,t0=0,seit=0,zeile='',tat=0,x=0;
const TXT=()=>document.getElementById('wer').textContent+': '+document.getElementById('satz').textContent;
for(let i=0;i<6500;i++){ n.schritt(.05); x+=.05; if(i%8===0)n.bild(.05);
 if(BIS&&BIS.test(TXT())&&n.sz)break;
 if(G.kam!==lk){lk=G.kam;seit=0;t0=1} seit+=.05; if(t0&&seit>.95){t0=0;await B(x.toFixed(0)+'s')}
 if(n.sz&&n.sz.q!==zeile){zeile=n.sz.q;S(1.0);x+=1;if(!n.sz)continue;n.sz.n=n.sz.text.length-1;S(.05);await B(TXT());LL(x.toFixed(1),TXT());t0=0;n.weiter();n.weiter();continue}
 if(!n.sz)zeile='';
 if(n.modus==='panel'){await B('WAHL');K(0);continue}
 const b=document.getElementById('tat'); if(!b.hidden&&!tat){tat=1;S(.5);await B('['+b.textContent+']');LL(x.toFixed(1),'['+b.textContent+']');const l=b.textContent;b.click();if(l==='Ihr nach!'){S(2);await B('frei');LL('fest',G.fest,'dauer',x);break}} if(b.hidden)tat=0;
}
