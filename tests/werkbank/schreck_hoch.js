go(); await warte(900); weg(); n.S.f.los=1; n.S.f.rad=1; n.S.q=3; n.S.phase='nacht'; n.ort.starte('welt','heim',[2,2,1]); await warte(1000); n.A.finsterJetzt(0); n.A.lid(0,9); G.fest=true; S(2);
const A=n.A; for(const a of ['mira','bleich','stein','tot']){ A.schreck(a,null,true,{von:1}); S(.28); await B(a); S(.2); await B(a+'2'); for(let i=0;i<30;i++)S(.05);}
