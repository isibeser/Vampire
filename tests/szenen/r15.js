go(false);bis(()=>n.S&&n.modus==='spiel',8);weg();const s=n.S;Object.assign(s.f,{los:1,rad:1,morgen:'a',schwur:'a',kasimir:1,griff:1,probe:1,lesen:1,trinken:1,ott:'lebt'});s.mensch=0;s.phase='nacht';n.warte.length=0;s.q=7;s.sub=0;n.zu();
O.starte('welt','dorf',[3,17,Math.PI]);S(1);const d=V.tu.find(q=>q.zu==='heim');L.push(JSON.stringify([d.x,d.z,d.dx,d.dz,!!d.m,d.dreh]));P.x=d.x-d.dx*1.4;P.z=d.z-d.dz*1.4;S(.3);n.a.find(a=>a)[1]();
for(const z of [.3,.6,.5,.35,.12,.15,.2,.3])  {S(z);await B('A')}
for(let k=0;k<60&&document.querySelector('#tat').hidden;k++)S(.1);T();for(const z of [.5,.4,.3,.25,.1,.15,.2,.3]){S(z);await B('Anlauf')}
for(let k=0;k<60&&document.querySelector('#tat').hidden;k++)S(.1);T();for(const z of [.7,.5,.5]){S(z);await B('Hand')}
await auto(()=>!G.fest&&!n.sz&&n.modus==='spiel',{max:30,foto:/WOHNE|brüllt|jemand/});S(1);await B('Ende');
