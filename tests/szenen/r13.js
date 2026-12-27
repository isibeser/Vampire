const s=start(10,{ruf:1,kette:1});s.hw={teller:1,tuer:1,spiegel:1,narbe:1,danke:1,lied:1,kuester:1};n.warte.length=0;s.f.lage=1;s.f.bericht1=1;s.f.brautda=1;s.diener=[{typ:'skelett',name:'Bernd',rolle:'sammler',alter:1}];s.stein=22;s.knochen=9;s.eisen=3;s.tag=4;s.phase='tag';
O.starte('welt','halle',[6,6,0]);S(1);weg();s.bericht={n:['+4 Knochen','+1 Stein'],b:['Ottilie zieht nach Rabenfurt']};s.not={art:'hunde',tag:3};G.nachtbericht();S(.4);n.bild(.1);await B('Bote');n.zu();
s.phase='nacht';O.starte('welt','dorf',[17,11.4,Math.PI]);S(1);weg();S(.3);for(let i=0;i<5;i++)n.bild(.1);await B('Dorf nachts');n.a.find(a=>a)?.[1]();S(.3);n.bild(.1);await B('Brett');n.zu();
const kn=[...document.querySelectorAll('button')].find(b=>b.textContent==='Menü');kn?.click();S(.1);await B('Menü');for(const t of ['Burg','Buch']){[...document.querySelectorAll('button')].find(b=>b.textContent===t)?.click();S(.1);await B(t)}document.querySelector('ul.mira')?.scrollIntoView();await B('Mira');n.zu();
O.starte('welt','hof',[9,14,Math.PI]);S(1);weg();S(.3);for(let i=0;i<5;i++)n.bild(.1);await B('Hof');
s.phase='nacht';O.starte('welt','friedhof',[11,8,Math.PI]);S(1);weg();S(.3);for(let i=0;i<5;i++)n.bild(.1);await B('Friedhof');
s.q=15;O.starte('brunnen');S(.6);weg();G.enthuellung(()=>{});await auto(()=>s.f.wahr,{max:120,foto:/COMIC|Sie hieß Mira/});
