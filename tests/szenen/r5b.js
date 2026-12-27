go(false);bis(()=>n.S&&n.modus==='spiel',8);weg();const s=n.S;Object.assign(s.f,{los:1,rad:1,morgen:'a',kasimir:1,griff:1,probe:1});s.mensch=0;s.phase='nacht';n.warte.length=0;s.q=5;n.zu();
O.starte('gruft','grab',[3,5,Math.PI]);G.lade();S(1);n.cv.d=6;for(let i=0;i<5;i++)n.bild(.1);await B('Loch');
hin(4,4,Math.PI);S(.3);L.push(JSON.stringify(n.a.map(a=>a&&a[0])));n.a.find(a=>a)[1]();
await auto(()=>s.q>=6&&V.rid==='friedhof'&&!G.fest,{max:40,foto:/COMIC/});S(3);n.bild(.1);await B('Friedhof');
const o=O.npcs.find(e=>e.p==='ott');for(let r=0;r<4;r++){for(let k=0;k<400;k++){if(G.fest||n.sz)break;const d=Math.hypot(o.x-P.x,o.z-P.z);P.x+=(o.x-P.x)/d*.09;P.z+=(o.z-P.z)/d*.09;P.ry=Math.atan2(o.x-P.x,o.z-P.z);n.cv.yaw=P.ry+Math.PI;S(.05);if(!document.querySelector('#tat').hidden)break}if(!document.querySelector('#tat').hidden){n.bild(.1);await B('weg '+r+' d '+Math.hypot(o.x-P.x,o.z-P.z).toFixed(1)+' '+document.querySelector('#quest').textContent.slice(0,40));T();S(2.6)}}
await auto(()=>s.q>=7&&!G.fest&&!n.sz&&n.modus==='spiel',{max:160,foto:/KAM|COMIC|TAT|gelbst|Du hast doch|Ott: Du bist|Rand|gut\.|innen|Trink/});
