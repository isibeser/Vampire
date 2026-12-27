// Spielstände aus Version 5 in Version 6 laden
const t1=require('./umgebung.js'),fs=require('fs');(async()=>{const p=await t1.open({width:844,height:390});
for(const q of process.argv.length>2?process.argv.slice(2):[2,3,5,6,7,8,9,10,11,12,13,14,15,16,17,18,20]){const s=t1.stand('st5_'+q+'.json');
await p.evaluate(s=>{localStorage.setItem('nachtsiegel-5-auto',JSON.stringify({v:5,zeit:Date.now(),info:{},S:JSON.parse(s)}));Storage.prototype.setItem=()=>{}},s);await p.reload();await p.waitForFunction(()=>window.nachtsiegel);
console.log(q,await p.evaluate(()=>{const n=nachtsiegel;n.stop();window.F=[];addEventListener('error',e=>F.push(e.message));const c=document.getElementById('cont');if(!c||c.hidden)return 'KEIN WEITER';c.click();let l='';try{for(let i=0;i<220;i++){n.schritt?n.schritt(.05):n.step(.05)}n.bild(.03);const z=n.V?.ziel?.()||n.ort?.ziel?.();l=[n.S.q+'.'+n.S.sub,n.ort.id+'/'+n.ort.rid,'modus '+n.modus,n.sz?'Szene':'',JSON.stringify((document.querySelector('#ziel,#auftrag,#quest')||{}).textContent||'')].join(' | ')}catch(e){l='FEHLER '+e.stack.slice(0,300)}return l+' '+F.join(';')}));}
await p.fin()})().catch(e=>{console.log(e.message.slice(0,1200));process.exit(1)})
