go(); await warte(900); weg(); const E=()=>G.ersteNacht;
G.szenen.abend(); await warte(500); S(1.6); n.warte.length=0; weg(); document.getElementById('kapitel')?.remove(); const m=n.ort.npcs.find(q=>q.fig.modell&&q.x>0.5&&q.x<2)||n.ort.npcs[0]; L.push(n.ort.npcs.length+' '+(m.typ)); 
const cam=(p,z,f)=>{G.kam=(c)=>{c.position.set(...p);c.fov=f;c.updateProjectionMatrix();c.lookAt(...z);};}; G.fest=true;
cam([-.52,1.27,1.56],[1.12,1.30,1.2],20); S(1.2); await B('vorn'); cam([.2,1.38,.2],[1.15,1.32,1.1],20); S(.6); await B('seite'); cam([2.6,1.5,2.0],[1.15,1.25,1.1],24); S(.6); await B('hinten'); cam([-.52,1.27,1.56],[1.12,1.235,1.2],27); S(.6); await B('drei');
