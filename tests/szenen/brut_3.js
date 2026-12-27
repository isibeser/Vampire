await los();const s=n.S;s.hf={tag:-1,n:0,post:[],erst:1};s.schnell=0;s.blut=100;
const mach=(p,name,o)=>s.diener.push({typ:'vampir',art:'krieger',name,sex:p==='barbara'?'w':'m',i:1,rolle:'heer',alter:0,p,...o});
mach('barbara','Barbara',{tr:20,z:3,zs:3});mach('veit','Veit',{tr:80});s.werk.gefolge=1;
V.starte('welt','hof',[9,9,0]);await warte();V.starte('welt','halle',[6,8.6,Math.PI]);await warte();frei();S(1);
const v=G.brut.n.hof[1];P.x=v.x-1.4;P.z=v.z+.2;S(1);G.brut.geben(v.diener,v);S(1.9);await B('Kelch');await auto(()=>!G.fest&&!n.sz,{max:20,foto:/zzz/});
G.brut.tor(s.diener[0]);await auto(()=>n.modus==='panel',{max:30,ab:/Kerzen|Stufe/});await B('W1');
K(0);S(2);await B('Kampf1');for(let i=0;i<60&&!n.sz;i++){s.hp=100;const t=G.brut.n.tor;if(t){for(const q of t.l)if(q.hp>0)q.hp-=14;if(t.v)t.v.hp-=12}S(1);if([2,9].includes(i))await B('K'+i)}
L.push('fe '+V.fe.length);await auto(()=>n.modus==='panel',{max:30});await B('URTEIL');K(+(window.UR??2));await auto(()=>!G.fest&&!n.sz,{max:30});S(1);await B('Danach');
L.push(JSON.stringify(s.diener.map(d=>[d.name,d.rolle,d.tr,d.du,d.z])),JSON.stringify(s.hf),V.rid);
