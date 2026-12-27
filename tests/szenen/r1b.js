go(false);bis(()=>n.S&&n.modus==='spiel',8);weg();const s=n.S;Object.assign(s.f,{los:1,rad:1,morgen:'a',schwur:1,barb:1});s.q=3;s.phase='nacht';s.t=0;n.warte.length=0;
O.starte('welt','heim',[3,3,0]);S(.3);G.lade();
await auto(()=>s.f.leer,{max:200,foto:/Teller|gekocht|Knoblauch|TAT|KAM|Hut|leer|kalt|Tür|WAHL/i});
