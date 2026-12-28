// „Die Schwelle“ von seiner Hand am Holz bis „Ihr nach!“. Ein Bild zu jeder Zeile und DICHT Sekunden nach dem letzten; die Zeit steht dabei.
// AB und BIS wählen einen Teil in Sekunden: Davor läuft die Szene ohne Bilder durch. So kann man drei Teile gleichzeitig drehen (teile.sh)
go(); await warte(900); weg(); G.szenen.nachtwache(); await warte(500); n.warte.length=0; weg(); const E=G.ersteNacht; G.fest=true; n.A.finsterJetzt(0); E.n.auf=.9; E.n.miraWeg=0; n.V.npcs.forEach(e=>e.fig.g.visible=true); P.fig.spiel('sitzen',{neu:1}); P.py=.06; n.A.buehne({karte:.06,lampe:0,mond:.2,umgeb:.14},9,1);
const AB=0, BIS=999, DICHT=1.5;
E.tuer.klopfen(); let lk=null,seit=0,zeile='',tat=0,x=0,saetze=0;
const TXT=()=>document.getElementById('wer').textContent+': '+document.getElementById('satz').textContent, B_=async s=>{seit=0;if(x>=AB)await B(x.toFixed(1)+' '+s)};
for(let i=0;i<6500;i++){ n.schritt(.05); x+=.05; if(i%4===0)n.bild(.05);
 if(x>BIS)break;
 if(G.kam!==lk){lk=G.kam;seit=Math.max(0,DICHT-.5)} seit+=.05; if(seit>DICHT)await B_('');
 if(n.sz&&n.sz.q!==zeile){zeile=n.sz.q;saetze++;S(1.0);x+=1;if(!n.sz)continue;n.sz.n=n.sz.text.length-1;S(.05);await B_(TXT());LL(x.toFixed(1),TXT());{const d=Math.max(0,TXT().length*.045-1);S(d);x+=d}n.weiter();n.weiter();continue}
 if(!n.sz)zeile='';
 if(n.modus==='panel'){await B_('WAHL');LL(x.toFixed(1),'WAHL');K(0);continue}
 const b=document.getElementById('tat'); if(!b.hidden&&!tat){tat=1;S(.5);x+=.5;await B_('['+b.textContent+']');LL(x.toFixed(1),'['+b.textContent+']');const l=b.textContent;if(b.classList.contains('halt'))b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));else b.click();if(l==='Ihr nach!'){S(2);await B_('frei');LL('fest',G.fest,'Dauer',x.toFixed(0),'Zeilen',saetze);break}} if(b.hidden)tat=0;
}
