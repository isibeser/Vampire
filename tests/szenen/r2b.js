go(false);bis(()=>n.S&&n.modus==='spiel',8);weg();const s=n.S;Object.assign(s.f,{los:1,rad:1,morgen:'a',schwur:'a',barb:1,WAS:1});s.q=3;s.phase='nacht';s.t=0;n.warte.length=0;
O.starte('welt','heim',[3,3,0]);S(.3);
if(WAS==='a'){G.lade();await auto(()=>n.modus==='panel',{max:60,foto:/gekocht|abgenommen|passt/});}
s.f.nachts=1;s.f.abend=1;weg();n.zu();n.warte.length=0;O.starte('welt','heim',[3,3,0]);S(.2);G.lade();
await auto(()=>/kein Baum/.test($('#erz').textContent),{max:60,foto:/NICHTS/});
for(let k=0;k<11;k++){S(k>5?.1:.28);n.bild(.05);await B('scheibe '+k)}
bis(()=>!n.sch,5);
await auto(()=>s.f.leer,{max:120,foto:/Da ist ja|gar nicht nass|hoeflich|höflich zu|Uhrmacher\.|Kommen Sie|KAM|weiße/,ab:/Da ist ja/});
