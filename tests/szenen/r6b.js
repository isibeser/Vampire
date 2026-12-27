const s=start(7,{});Object.assign(s.f,{los:1,ott:'lebt',trinken:1,lesen:1,schwur:'a'});s.sonne=105;s.phase='nacht';G.auf(8);n.warte.length=0;
O.starte('welt','wald',[13,9,Math.PI]);S(2.2);n.cv.d=8;for(let i=0;i<5;i++)n.bild(.1);await B('Bruecke steht');
for(let k=0;k<120&&!G.fest;k++){P.z-=.09;P.x=O.X(13);P.ry=Math.PI;S(.05)}S(.5);n.bild(.1);n.bild(.1);await B('knarrt');S(.8);n.bild(.1);await B('kracht');bis(()=>!document.querySelector('#tat').hidden,3);n.bild(.1);await B('springen');T();S(.35);n.bild(.05);await B('Sprung');S(.5);n.bild(.05);await B('drueben');S(1.2);n.bild(.1);await B(TX());vor();
s.sonne=30;S(4);n.bild(.1);n.bild(.3);await B('Morgenrot');s.sonne=.5;S(2.2);n.bild(.3);n.bild(.3);await B('brennt');
O.starte('welt','hof',[9,16,Math.PI]);await auto(()=>!G.fest&&n.modus==='spiel'&&!n.warte.length&&s.f.hofcomic,{max:30,foto:/COMIC/});n.bild(.3);await B('Hof');
O.starte('welt','halle',[6,8,Math.PI]);await auto(()=>s.q===9&&!G.fest&&!n.sz,{max:90,foto:/KAM|Kopfkissen|vierzig/});S(1);n.bild(.3);await B('Halle');
s.f.schlaf1=1;s.phase='nacht';O.starte('welt','hof',[7,10,Math.PI]);S(1);for(let i=0;i<5;i++)n.bild(.1);await B('Schutt');
O.starte('welt','halle',[4,8,-Math.PI/2]);S(1);for(let i=0;i<5;i++)n.bild(.1);await B('Klappe');
