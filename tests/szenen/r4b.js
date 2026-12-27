go(false);bis(()=>n.S&&n.modus==='spiel',8);weg();const s=n.S;Object.assign(s.f,{los:1,rad:1,morgen:'a',schwur:'a',barb:1,nachts:1,abend:1,leer:1});s.mensch=0;s.phase='nacht';n.warte.length=0;s.q=5;n.zu();
s.f.ohne=1;O.starte('gruft','grab',[4,3,0]);G.lade();delete s.f.ohne;
await auto(()=>!G.fest&&!n.sz&&n.modus==='spiel'&&!n.warte.length,{max:80,foto:/KAM|COMIC|TAT|Ecke|Mira|laut/});
hin(5,4.2,1.2);S(.4);await B('Ecke');hin(6,4.5,1.2);
await auto(()=>s.f.kasimir&&!G.fest&&!n.sz&&n.modus==='spiel',{max:160,foto:/KAM|WAHL Dein|stehen geblieben|Links|flackert/});
S(1);n.bild(.1);await B('frei');
s.f.griff=1;s.f.probe=1;
