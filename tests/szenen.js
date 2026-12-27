// node szenen.js <name> <datei.js> [breite hoehe]   spielt eine Szene (hilf.js wird davorgesetzt) und legt einen Bilderbogen nach ausgabe/. Hilfen: S(sek), B(titel) Bild, W(n) Text weiter, T() Tat, K(i) Auswahl, auto(bedingung,{foto}) spielt weiter und fotografiert
const t1=require('./umgebung.js'),fs=require('fs');(async()=>{const w=+(process.argv[4]||640),h=+(process.argv[5]||360),p=await t1.open({width:w,height:h},+process.env.DPR||1);const sh=[];
await p.exposeFunction('foto',async t=>{const b=await p.screenshot({type:'jpeg',quality:82});sh.push([t,b.toString('base64')])});
const js=fs.readFileSync(t1.hier('hilf.js'),'utf8')+'\n'+(process.argv[3].endsWith('.js')?fs.readFileSync(process.argv[3],'utf8'):process.argv[3]);
const r=await p.evaluate(async js=>{const n=nachtsiegel,L=[],$=q=>document.querySelector(q);window.L_=L;const S=(s,re)=>{for(let k=0;k<s*20;k++)n.schritt(.05);if(!re)return};
const B=async(t='')=>{n.bild(.05);n.bild(.05);await foto(t)};
const W=(m=1)=>{for(let k=0;k<m;k++){if(!n.sz){S(.3);if(!n.sz)return false}n.weiter();S(.15);n.weiter();S(.1)}return true};
const TX=()=>{if(n.sz){n.sz.n=999;S(.05);return ($('#wer').textContent+': '+$('#satz').textContent)}return $('#erz').style.opacity==1?'('+$('#erz').textContent+')':''};
const T=()=>{const b=$('#tat');if(b.hidden)return L.push('KEIN TAT');b.click();S(.05)};const K=i=>{const b=[...document.querySelectorAll('#sheet button')];if(!b[i])return L.push('KEINE WAHL '+i);b[i].click();S(.05)};
const bis=(f,max=30)=>{for(let k=0;k<max*20;k++){if(f())return true;if(n.modus==='comic'){n.Co.tippe();S(.1);continue}n.schritt(.05);if(k%4===0)n.bild(.2)}L.push('BIS ABGELAUFEN '+f);return false};
const go=n_=>{document.getElementById('nm').value='Valerian';if(n_)document.getElementById('ohne').checked=true;document.getElementById('go').click()};
const G=n.G,V=n.V,P=n.P;
const sz=async(m=1)=>{for(let k=0;k<m;k++){bis(()=>n.sz);S(.4);if(n.sz)n.sz.n=999;S(.15);n.bild(.05);await B(TX().slice(0,90));n.weiter()}};
const auto=async(stopF,{max=120,wahl=0,foto:ft=/./,still=0,ab=/./}={})=>{let lz=null,le='',lk=null,t0=0,ank=ab.source==='.';const f=async t=>{if(!ank&&ab.test(t))ank=true;if(ank&&ft.test(t))await B(t.slice(0,110))};const LG=t=>L.push(t.slice(0,150));
for(let k=0;k<max*20;k++){if(stopF())return true;
if(n.biss){const z=n.biss;if(!z.an&&!z.los)n.bissAn();else if(/gold/.test($('#biss').className))n.bissAus();S(.15);const e=$('#erz').style.opacity==1?$('#erz').textContent:'';if(e&&e!==le){le=e;n.bild(.05);LG('BISS '+e);await f('BISS '+e)}continue}
if(n.modus==='comic'){S(.5);n.bild(.05);for(let i=0;i<9;i++){const l=document.querySelectorAll('#comic .pan, #comic canvas').length;if(n.modus!=='comic')break;S(1.2);if(!n.Co.offen)break;const z=n.Co.stand;if(z&&z[0]<z[1]-1){n.Co.tippe();S(.3)}else break}S(.8);n.bild(.05);LG('COMIC');await f('COMIC');for(let i=0;i<9&&n.modus==='comic';i++){n.Co.tippe();S(.1)}continue}
if(n.modus==='panel'){const b=[...document.querySelectorAll('#sheet button')].filter(b=>!b.disabled);await f('WAHL '+$('#sheet h2,#sheet .beute')?.textContent);LG('WAHL '+$('#sheet h2,#sheet .beute')?.textContent);(b[wahl]||b[0]).click();S(.05);continue}
if(n.sz){if(n.sz.q!==lz){lz=n.sz.q;for(let i=0;i<16;i++){n.schritt(.05);if(i%4==0)n.bild(.2)}if(n.sz){n.sz.n=n.sz.text.length;$('#satz').textContent=n.sz.text}const t=($('#wer').textContent||'·')+': '+$('#satz').textContent;LG(t);await f(t)}n.weiter();n.weiter();S(.05);continue}
if(!$('#tat').hidden){const t='TAT '+$('#tat').textContent;S(.6);n.bild(.3);await f(t);LG(t);$('#tat').click();S(.05);continue}
const e=$('#erz').style.opacity==1?$('#erz').textContent:'';if(e&&e!==le){le=e;S(.7);n.bild(.3);n.bild(.3);LG('('+e+')');await f('('+e+')');}
if(G.kam!==lk){lk=G.kam;if(lk){S(.45);n.bild(.3);n.bild(.3);await f('KAM')}}
n.schritt(.05);if(k%5===0)n.bild(.2)}L.push('AUTO ZU ENDE');return false};
const weg=()=>{n.Co.weg();if(n.modus==='comic')n.A.modus='spiel';for(const k of ['bleich','doppel','adern'])n.A.zustand(k,0,9,1);G.taumel=0;n.A.K.dumpf?.(0,.1);n.warte.length=0;if(n.sz){let k=0;while(n.sz&&k++<60){n.weiter();n.weiter();S(.05)}}n.warte.length=0;n.A.tat();n.A.lid(0,9);G.kam=null;G.ich=false;G.fest=false;n.zu();P.py=0;P.fig.los()};
try{await(new Function('n','S','B','W','T','K','bis','go','TX','G','V','P','L','sz','weg','auto','return(async()=>{'+js+'})()'))(n,S,B,W,T,K,bis,go,TX,G,V,P,L,sz,weg,auto)}catch(e){L.push('FEHLER '+e.stack.slice(0,900))}return L.join('\n')},js);console.log(r);
if(sh.length){const d=t1.aus('bl_'+process.argv[2]);fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d);sh.forEach(([t,b],i)=>fs.writeFileSync(d+'/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(b,'base64')));fs.writeFileSync(d+'/t.json',JSON.stringify(sh.map(q=>q[0])));require('child_process').execFileSync('python3',[t1.hier('bilderbogen.py'),process.argv[2],String(w),String(h)],{stdio:'inherit'})}
await p.fin()})().catch(e=>{console.log(e.message.slice(0,1500));process.exit(1)})
