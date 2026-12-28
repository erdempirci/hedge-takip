(function(){
"use strict";
const PAIR_COLORS=[["Sarı","#f5c542"],["Turuncu","#ff8c42"],["Turkuaz","#2ec4b6"],["Pembe","#ff5d8f"],["Mor","#a78bfa"],["Yeşil","#84cc16"],["Mavi","#4ea8ff"],["Kırmızı","#ef4444"]];
const LS="hedgePropTracker.v2.";

function firmsDefault(){
  const F=(id,name,total,daily,base,flt,news,target,cons,minTrade,note)=>({id,name,total,daily,base,flt,news,target,cons,minTrade,note});
  return [
    F("evercrest","Evercrest",3,2,"day",1,5,0,20,"2 dk","Payout: %0,5 (250$) – 5 gün"),
    F("audacity","Audacity",10,5,"day",0,5,10,0,"2 dk",""),
    F("if","IF",6,4,"day",1,5,5,15,"",""),
    F("finotive","Finotive",6,3,"day",1.5,5,0,30,"","Payout: %0,5 (250$) – 5 gün · SL 1 dk içinde"),
    F("cft","CFT",10,4,"day",2,5,0,0,"",""),
    F("the5ers","The5ers",10,3,"day",2,5,0,0,"",""),
    F("ftm","FTM",0,0,"day",0,5,0,0,"",""),
    ...firmsNew()
  ];
}
/* Aralık 2026'da eklenen instant firmalar (kurallar resmî sitelerden, 28.12.2026) */
function firmsNew(){
  const F=(id,name,total,daily,base,flt,news,target,cons,minTrade,note)=>({id,name,total,daily,base,flt,news,target,cons,minTrade,note});
  return [
    F("fxify","FXIFY Instant",8,8,"day",0,5,0,0,"","Toplam %8 trailing, ilk çekim veya +%8'de kilit · Günlük %8 (blog 'yok' diyor, çelişkili) · Cuma 15:45 EST kapat · EA/kopya yasak · Çekim 14 günde, %80 · Lite: günlük %3, toplam %4, tutarlılık %20"),
    F("holaprime","Hola Prime Direct",7,3,"day",2,5,0,20,"","Toplam %7 gün sonu trailing, ilk çekim veya +%7'de kilit · İşlem fikri başına %2, SL zorunlu · Cuma 15:45 EST kapat · Çekim 14 günde, %80, %2,5 ücret · Direct Fly: günlük yok, toplam %4, %70"),
    F("cti","City Traders Imperium",6,0,"init",0,0,0,0,"","Toplam %6 statik (bakiye) · Günlük limit yok · Firma işlem başı riski %1'e indirebilir (T&C 9.6e) · Instant yarı boyutla başlar, %10'da tam boyut · Haber kuralı sayfada yok"),
    F("lark","Lark Funding Instant",8,5,"day",0,0,0,0,"","Toplam %8 trailing, ilk çekim veya +%8'de kilit · Günlük %5 equity · Hepsi-ya-hiç işlem yasak · İlk çekim istendiğinde, sonra 30 günde, %90")
  ];
}
const FIRMS_VER=2;
function addNewFirms(st){
  if((st.firmsVer||0)>=FIRMS_VER)return;
  const have=new Set((st.firms||[]).map(f=>f.id));
  st.firms=(st.firms||[]).concat(firmsNew().filter(f=>!have.has(f.id)));
  st.firmsVer=FIRMS_VER;
}
const uidGen=()=>Math.random().toString(36).slice(2,9);
function demo(){
  const A=(name,firm,size,floor,balance,dayStart,bestDay)=>({id:uidGen(),name,firm,size,floor,balance,dayStart,bestDay,active:true});
  return {
    v:2,updatedAt:0,demo:true,firmsVer:FIRMS_VER,
    settings:{allowSameFirm:false,minAmt:100,sort:"safe"},
    firms:firmsDefault(),
    accounts:[
      A("Demo The5ers 100K","the5ers",100000,90000,96200,96500,0),
      A("Demo CFT 100K","cft",100000,90000,102400,102000,0),
      A("Demo IF 50K-1","if",50000,47000,50850,50600,420),
      A("Demo IF 50K-2","if",50000,47000,49100,49100,0),
      A("Demo Audacity 25K","audacity",25000,22500,25300,25300,0),
      A("Demo Finotive 25K","finotive",25000,23250,25900,25700,380),
      A("Demo Finotive 50K","finotive",50000,46500,51200,51200,650),
      A("Demo Evercrest 50K","evercrest",50000,48500,50700,50700,180)
    ],
    history:[]
  };
}
function blank(){return {v:2,updatedAt:Date.now(),demo:false,firmsVer:FIRMS_VER,settings:{allowSameFirm:false,minAmt:100,sort:"safe"},firms:firmsDefault(),accounts:[],history:[]};}

let S=demo();
let editing=new Set(),askFirm=null,askHist=null;
let me={id:null,name:"",avatar:"",signedIn:false,canSave:false};

/* ---------- helpers ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function num(v){
  if(typeof v==="number")return v;
  let s=String(v==null?"":v).trim().replace(/\s|\$/g,"");
  if(!s)return 0;
  if(s.includes(".")&&s.includes(","))s=s.replace(/\./g,"").replace(",",".");
  else if(s.includes(","))s=s.replace(",",".");
  else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,"");
  const n=parseFloat(s);return isFinite(n)?n:0;
}
const fm=n=>(Math.round(n)).toLocaleString("tr-TR");
const fs=n=>(n>0?"+":"")+fm(n);
const NOFIRM={id:"",name:"Firma seçilmedi",total:0,daily:0,base:"day",flt:0,news:0,target:0,cons:0};
const firmOf=a=>S.firms.find(f=>f.id===a.firm)||NOFIRM;
const tTR=t=>new Date(t).toLocaleTimeString("tr-TR",{timeZone:"Europe/Istanbul",hour:"2-digit",minute:"2-digit"});

/* ---------- calc ---------- */
function calc(a){
  const f=firmOf(a);
  const r={f};
  r.maxRoom=a.balance-a.floor;
  r.today=a.balance-a.dayStart;
  const base=f.base==="init"?a.size:a.dayStart;
  r.dailyLimit=f.daily>0?base*f.daily/100:Infinity;
  r.dailyRoom=f.daily>0?a.balance-(a.dayStart-r.dailyLimit):Infinity;
  r.room=Math.min(r.maxRoom,r.dailyRoom);
  r.flt=f.flt>0?a.size*f.flt/100:Infinity;
  r.profit=a.balance-a.size;
  r.effBest=Math.max(num(a.bestDay),r.today);
  r.winCap=Infinity;r.ratio=null;
  if(f.cons>0){
    const c=f.cons/100,T0=a.dayStart-a.size;
    const allowedDay=Math.max(num(a.bestDay),T0>0?c*T0/(1-c):0);
    r.winCap=allowedDay-Math.max(r.today,0);
    r.ratio=r.profit>0?r.effBest/r.profit:null;
  }
  r.target=f.target>0?a.size*(1+f.target/100)-a.balance:null;
  r.safe=Math.max(0,Math.min(r.room,r.flt,r.winCap));
  const min=num(S.settings.minAmt);
  r.why="";
  if(!a.active){r.st="dim";r.label="Pasif";r.why="Elle pasife alındı";}
  else if(!f.id){r.st="dim";r.label="Firma yok";r.why="Düzenle'den bir firma seç";}
  else if(r.maxRoom<=0){r.st="bad";r.label="Hesap bitti";r.why="Bakiye max drawdown seviyesinin altında";}
  else if(r.dailyRoom<=0){r.st="bad";r.label="Günlük limit doldu";r.why="Günlük kayıp limiti aşıldı, bugün işlem yok";}
  else if(f.cons>0&&r.winCap<min){r.st="warn";r.label="Tutarlılık";r.why="Bugün işlem alma: tutarlılık tavanı "+fm(Math.max(r.winCap,0))+"$, kazanırsan %"+f.cons+" kuralı bozulur";}
  else if(r.safe<min){r.st="warn";r.label="Oda yok";r.why="Güvenli tutar min. işlem tutarının ("+fm(min)+"$) altında";}
  else {r.st="ok";r.label="İşleme açık";}
  r.tradeable=r.st==="ok";
  return r;
}
function pairUp(list){
  const cand=list.filter(x=>x.r.tradeable);const pairs=[];const used=new Set();const all=[];
  for(let i=0;i<cand.length;i++)for(let j=i+1;j<cand.length;j++){
    const a=cand[i],b=cand[j];
    if(!S.settings.allowSameFirm&&a.a.firm===b.a.firm)continue;
    all.push({a,b,d:Math.abs(a.r.safe-b.r.safe)/Math.max(a.r.safe,b.r.safe,1)});
  }
  all.sort((x,y)=>x.d-y.d);
  for(const p of all){if(used.has(p.a.a.id)||used.has(p.b.a.id))continue;used.add(p.a.a.id);used.add(p.b.a.id);pairs.push(p);}
  pairs.forEach((p,i)=>{p.color=PAIR_COLORS[i%PAIR_COLORS.length];p.amt=Math.min(p.a.r.safe,p.b.r.safe);p.a.pair=p;p.b.pair=p;p.a.mate=p.b;p.b.mate=p.a;});
  return pairs;
}

/* ---------- render ---------- */
function render(){
  const list=S.accounts.map(a=>({a,r:calc(a)}));
  const pairs=pairUp(list);
  $("kBal").textContent=fm(list.reduce((s,x)=>s+x.a.balance,0));
  $("kRoom").textContent=fm(list.reduce((s,x)=>s+Math.max(x.r.maxRoom,0),0));
  const td=list.reduce((s,x)=>s+x.r.today,0);$("kDay").textContent=fs(td);$("kDay").className=td<0?"neg":td>0?"pos":"";
  $("kTrade").textContent=list.filter(x=>x.r.tradeable).length+" / "+list.length;
  $("demo").hidden=!S.demo;
  $("pairs").innerHTML=pairs.length?pairs.map(p=>`<div class="pair" style="border-color:${p.color[1]}"><div class="t" style="color:${p.color[1]}">${p.color[0]} · ${esc(p.a.a.name)} ⇄ ${esc(p.b.a.name)}</div><div><span class="m">${fm(p.amt)}$</span> <small>hedge tutarı · fark %${(p.d*100).toFixed(1)} (${fm(p.a.r.safe)} / ${fm(p.b.r.safe)})</small></div></div>`).join(""):`<div class="note">${S.accounts.length?"Eşleşecek uygun hesap çifti yok.":"Henüz hesap yok. “+ Hesap ekle” ile başla."}</div>`;
  let ord=list.slice();const so=S.settings.sort;
  if(so==="safe")ord.sort((x,y)=>(y.r.tradeable-x.r.tradeable)||(y.r.safe-x.r.safe));
  else if(so==="pair"){const pi=x=>x.pair?pairs.indexOf(x.pair):999;ord.sort((x,y)=>(pi(x)-pi(y))||(y.r.safe-x.r.safe));}
  $("grid").innerHTML=ord.map(cardHTML).join("");
  renderRules();renderHist();
  $("optSame").checked=!!S.settings.allowSameFirm;$("optMin").value=S.settings.minAmt;$("optSort").value=S.settings.sort;
}
function cardHTML(x){
  const {a,r}=x,f=r.f;
  const col=x.pair?x.pair.color[1]:"var(--line)";
  const chip={ok:"c-ok",bad:"c-bad",warn:"c-warn",dim:"c-dim"}[r.st];
  const roomPct=Math.max(0,Math.min(100,r.maxRoom/(a.size-a.floor||1)*100));
  const barCol=roomPct>50?"var(--ok)":roomPct>25?"var(--warn)":"var(--bad)";
  const inf=v=>v===Infinity?"—":fm(v);
  const opts=(f.id?"":`<option value="" selected>— seç —</option>`)+S.firms.map(ff=>`<option value="${esc(ff.id)}"${ff.id===a.firm?" selected":""}>${esc(ff.name)}</option>`).join("");
  return `<div class="card${r.tradeable?"":" off"}${editing.has(a.id)?" ed":""}" style="border-color:${col}" data-id="${esc(a.id)}">
  <div class="hd"><div><div class="nm">${esc(a.name)}</div><div class="fm">${esc(f.name)} · ${fm(a.size)}$${x.mate?` · eş: <span style="color:${col}">${esc(x.mate.a.name)}</span>`:""}</div></div><span class="chip ${chip}">${esc(r.label)}</span></div>
  <div class="safe"><span>Güvenli hedge tutarı</span><b style="color:${x.pair?col:"var(--text)"}">${fm(r.safe)}$</b></div>
  <div class="rows"><div>Kalan max kayıp</div><div>${fm(r.maxRoom)}</div></div>
  <div class="bar"><i style="width:${roomPct}%;background:${barCol}"></i></div>
  <div class="rows">
    <div>Max DD seviyesi</div><div>${fm(a.floor)}</div>
    <div>Günlük limit (%${f.daily||"–"})</div><div>${inf(r.dailyLimit)}</div>
    <div>Kalan günlük kayıp</div><div class="${r.dailyRoom<=0?"neg":""}">${inf(r.dailyRoom)}</div>
    <div>Bugün K/Z</div><div class="${r.today<0?"neg":r.today>0?"pos":""}">${fs(r.today)}</div>
    <div>Floating limit (%${f.flt||"–"})</div><div>${inf(r.flt)}</div>
    ${f.cons>0?`<div>Tutarlılık tavanı (%${f.cons})</div><div class="${r.winCap<num(S.settings.minAmt)?"neg":""}">${fm(Math.max(r.winCap,0))}</div>
    <div>En iyi gün / oran</div><div>${fm(r.effBest)}${r.ratio!=null?" · %"+(r.ratio*100).toFixed(0):""}${r.today>num(a.bestDay)&&r.today>0?" ★":""}</div>`:""}
    ${r.target!=null?`<div>Hedefe kalan (%${f.target})</div><div>${r.target<=0?"✓ geçti":fm(r.target)}</div>`:""}
  </div>
  ${r.why?`<div class="why${r.st==="bad"?" r":""}">${esc(r.why)}</div>`:""}
  <div class="inp">
    <label>Güncel bakiye<input data-f="balance" inputmode="decimal" value="${esc(a.balance)}"></label>
    <label>Gün başı<input data-f="dayStart" inputmode="decimal" value="${esc(a.dayStart)}"></label>
    <label>En iyi gün<input data-f="bestDay" inputmode="decimal" value="${esc(a.bestDay)}"></label>
  </div>
  <div class="edit">
    <label>İsim<input data-f="name" value="${esc(a.name)}" style="font-family:inherit"></label>
    <label>Firma<select data-f="firm">${opts}</select></label>
    <label>Hesap büyüklüğü<input data-f="size" inputmode="decimal" value="${esc(a.size)}"></label>
    <label>Max DD seviyesi<input data-f="floor" inputmode="decimal" value="${esc(a.floor)}"></label>
  </div>
  <div class="ft"><button class="lnk" data-act="edit">${editing.has(a.id)?"Kapat":"Düzenle"}</button><button class="lnk" data-act="toggle">${a.active?"Pasife al":"Aktif et"}</button><button class="lnk" data-act="del" style="color:#ff8a80">Sil</button></div>
</div>`;
}
function renderRules(){
  if(document.activeElement&&$("rulesBody").contains(document.activeElement)&&document.activeElement.tagName!=="BUTTON")return;
  $("rulesBody").innerHTML=S.firms.map(f=>{
    if(askFirm===f.id){
      const n=S.accounts.filter(a=>a.firm===f.id).length;
      return `<tr class="ask" data-fid="${esc(f.id)}"><td colspan="11"><div class="cfm"><span class="q"><b>${esc(f.name)}</b> silinsin mi?${n?` Bağlı ${n} hesap “firma seçilmedi” olarak kalır, sonra yeni firma seçebilirsin.`:""}</span><button class="yes" data-ract="yes">Evet, sil</button><button class="no" data-ract="no">Vazgeç</button></div></td></tr>`;
    }
    return `<tr data-fid="${esc(f.id)}">
    <td><input data-r="name" value="${esc(f.name)}" style="font-family:inherit;min-width:100px"></td>
    <td><input data-r="total" value="${esc(f.total)}"></td><td><input data-r="daily" value="${esc(f.daily)}"></td>
    <td><select data-r="base"><option value="day"${f.base==="day"?" selected":""}>Gün başı</option><option value="init"${f.base==="init"?" selected":""}>Başlangıç</option></select></td>
    <td><input data-r="flt" value="${esc(f.flt)}"></td><td><input data-r="news" value="${esc(f.news)}"></td>
    <td><input data-r="target" value="${esc(f.target)}"></td><td><input data-r="cons" value="${esc(f.cons)}"></td>
    <td><input data-r="minTrade" value="${esc(f.minTrade)}" style="font-family:inherit"></td>
    <td><input data-r="note" value="${esc(f.note)}" style="font-family:inherit;min-width:180px"></td>
    <td><button class="del" data-ract="ask">Sil</button></td></tr>`;}).join("")||`<tr><td colspan="11" class="note">Firma yok. “+ Firma ekle” ile ekle.</td></tr>`;
}
function renderHist(){
  const h=S.history.slice().reverse();
  if(!h.length){$("histWrap").innerHTML='<p class="note">Henüz kapatılmış gün yok. “Günü kapat” ile her günün sonucu buraya yazılır.</p>';return;}
  const names=[...new Set(h.flatMap(d=>d.rows.map(r=>r.n)))];
  $("histWrap").innerHTML=`<table><thead><tr><th>Tarih</th>${names.map(n=>`<th>${esc(n)}</th>`).join("")}<th>Toplam</th><th></th></tr></thead><tbody>${h.map(d=>{
    if(askHist===d.date)return `<tr class="ask"><td colspan="${names.length+3}"><div class="cfm"><span class="q"><b>${esc(d.date)}</b> kaydı silinsin mi?</span><button class="yes" data-hact="yes" data-d="${esc(d.date)}">Evet, sil</button><button class="no" data-hact="no">Vazgeç</button></div></td></tr>`;
    let t=0;return `<tr><td>${esc(d.date)}</td>${names.map(n=>{const r=d.rows.find(x=>x.n===n);if(!r)return"<td></td>";t+=r.p;return `<td class="${r.p<0?"neg":r.p>0?"pos":""}" style="font-family:var(--mono)">${fs(r.p)}<br><span class="sync">${fm(r.b)}</span></td>`;}).join("")}<td style="font-family:var(--mono)" class="${t<0?"neg":"pos"}">${fs(t)}</td><td><button class="del" data-hact="ask" data-d="${esc(d.date)}">Sil</button></td></tr>`;}).join("")}</tbody></table>`;
}

/* ---------- events ---------- */
function arm(btn,msg){
  if(btn.dataset.armed==="1"){btn.dataset.armed="";return true;}
  const old=btn.textContent;btn.dataset.armed="1";btn.textContent=msg;
  setTimeout(()=>{if(btn.isConnected){btn.dataset.armed="";btn.textContent=old;}},3500);return false;
}
document.querySelector("nav").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("on",x===b));
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("on",t.id==="t-"+b.dataset.t));
});
$("grid").addEventListener("change",e=>{
  const el=e.target,card=el.closest(".card");if(!card||!el.dataset.f)return;
  const a=S.accounts.find(x=>x.id===card.dataset.id);if(!a)return;
  const k=el.dataset.f;a[k]=(k==="name"||k==="firm")?el.value:num(el.value);changed();
});
$("grid").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT")e.target.blur();});
$("grid").addEventListener("click",e=>{
  const b=e.target.closest("[data-act]");if(!b)return;
  const id=b.closest(".card").dataset.id;const a=S.accounts.find(x=>x.id===id);if(!a)return;
  if(b.dataset.act==="edit"){editing.has(id)?editing.delete(id):editing.add(id);render();}
  else if(b.dataset.act==="toggle"){a.active=!a.active;changed();}
  else if(b.dataset.act==="del"){if(arm(b,"Emin misin? Tekrar bas")){S.accounts=S.accounts.filter(x=>x.id!==id);changed();}}
});
$("btnAdd").onclick=()=>{
  const id=uidGen();
  S.accounts.push({id,name:"Yeni hesap",firm:S.firms[0]?S.firms[0].id:"",size:50000,floor:47000,balance:50000,dayStart:50000,bestDay:0,active:true});
  editing.add(id);changed();
};
$("btnClose").onclick=e=>{
  if(!arm(e.currentTarget,"Emin misin? Tekrar bas"))return;
  const date=new Date().toLocaleDateString("tr-TR",{timeZone:"Europe/Istanbul"});
  const rows=S.accounts.map(a=>({n:a.name,b:a.balance,p:a.balance-a.dayStart}));
  S.history=S.history.filter(d=>d.date!==date);S.history.push({date,rows});S.history=S.history.slice(-120);
  S.accounts.forEach(a=>{const p=a.balance-a.dayStart;if(p>num(a.bestDay))a.bestDay=Math.round(p*100)/100;a.dayStart=a.balance;});
  changed();
};
$("btnFresh").onclick=()=>{const keep=S.firms;S=blank();S.firms=keep;editing.clear();changed();};
$("btnKeepDemo").onclick=()=>{S.demo=false;changed();};
$("optSame").onchange=e=>{S.settings.allowSameFirm=e.target.checked;changed();};
$("optMin").onchange=e=>{S.settings.minAmt=num(e.target.value);changed();};
$("optSort").onchange=e=>{S.settings.sort=e.target.value;changed();};
$("rulesBody").addEventListener("change",e=>{
  const el=e.target,tr=el.closest("tr");if(!tr||!el.dataset.r)return;
  const f=S.firms.find(x=>x.id===tr.dataset.fid);if(!f)return;const k=el.dataset.r;
  f[k]=["name","base","minTrade","note"].includes(k)?el.value:num(el.value);changed();
});
$("rulesBody").addEventListener("click",e=>{
  const b=e.target.closest("[data-ract]");if(!b)return;
  const fid=b.closest("tr").dataset.fid;const act=b.dataset.ract;
  if(act==="ask"){askFirm=fid;renderRules();}
  else if(act==="no"){askFirm=null;renderRules();}
  else if(act==="yes"){askFirm=null;S.firms=S.firms.filter(f=>f.id!==fid);S.accounts.forEach(a=>{if(a.firm===fid)a.firm="";});changed();}
});
$("histWrap").addEventListener("click",e=>{
  const b=e.target.closest("[data-hact]");if(!b)return;const act=b.dataset.hact;
  if(act==="ask"){askHist=b.dataset.d;renderHist();}
  else if(act==="no"){askHist=null;renderHist();}
  else if(act==="yes"){S.history=S.history.filter(d=>d.date!==b.dataset.d);askHist=null;changed();}
});
$("btnFirm").onclick=()=>{S.firms.push({id:"f"+uidGen(),name:"Yeni firma",total:10,daily:5,base:"day",flt:0,news:5,target:0,cons:0,minTrade:"",note:""});changed();};

/* ---------- persistence: browser + Excel ---------- */
const lsKey=()=>LS+"local";
function lsGet(){try{const s=JSON.parse(localStorage.getItem(lsKey()));return s&&s.accounts?s:null;}catch(e){return null;}}
function lsSet(){try{localStorage.setItem(lsKey(),JSON.stringify(S));}catch(e){$("sync").textContent="Tarayıcı kaydı yapılamadı — Excel'e kaydetmeyi unutma";}}
function changed(){S.updatedAt=Date.now();lsSet();render();sessUI();$("sync").textContent="Kaydedildi · "+tTR(Date.now());}
function sessUI(){
  const t=S.lastExport;
  const old=!t||Date.now()-t>3*86400000;
  $("sess").classList.toggle("warn",old&&S.accounts.length>0&&!S.demo);
  $("sessName").textContent="Bu tarayıcıda kayıtlı";
  $("sessNote").textContent=t?"Son Excel yedeği: "+new Date(t).toLocaleString("tr-TR",{timeZone:"Europe/Istanbul",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})+(old?" · yenisini al":""):"Henüz Excel yedeği alınmadı";
}
const ACC_COLS=[["Hesap","name"],["Firma","firm"],["Hesap büyüklüğü","size"],["Max DD seviyesi","floor"],["Güncel bakiye","balance"],["Gün başı bakiye","dayStart"],["En iyi gün","bestDay"],["Aktif","active"],["ID","id"]];
const FIRM_COLS=[["Firma","name"],["Kod","id"],["Toplam %","total"],["Günlük %","daily"],["Günlük baz","base"],["Floating %","flt"],["Haber ± dk","news"],["Hedef %","target"],["Tutarlılık %","cons"],["Min işlem","minTrade"],["Not","note"]];
function exportXlsx(){
  if(!window.XLSX){$("sync").textContent="Excel kütüphanesi yüklenemedi, internet bağlantını kontrol et";return;}
  const fname=id=>{const f=S.firms.find(x=>x.id===id);return f?f.name:"";};
  const acc=S.accounts.map(a=>{const r=calc(a);const o={};ACC_COLS.forEach(([h,k])=>o[h]=k==="firm"?fname(a.firm):k==="active"?(a.active?"Evet":"Hayır"):a[k]);
    o["Kalan max kayıp"]=Math.round(r.maxRoom);o["Kalan günlük kayıp"]=r.dailyRoom===Infinity?"":Math.round(r.dailyRoom);o["Güvenli hedge tutarı"]=Math.round(r.safe);o["Durum"]=r.label;return o;});
  const firms=S.firms.map(f=>{const o={};FIRM_COLS.forEach(([h,k])=>o[h]=k==="base"?(f.base==="init"?"Başlangıç":"Gün başı"):f[k]);return o;});
  const hist=[];S.history.forEach(d=>d.rows.forEach(r=>hist.push({"Tarih":d.date,"Hesap":r.n,"Bakiye":r.b,"Gün K/Z":Math.round(r.p*100)/100})));
  const set=[{"Ayar":"Aynı firmayı eşleştir","Değer":S.settings.allowSameFirm?"Evet":"Hayır"},{"Ayar":"Min işlem tutarı","Değer":S.settings.minAmt},{"Ayar":"Sıralama","Değer":S.settings.sort},{"Ayar":"Firma listesi sürümü","Değer":S.firmsVer||0}];
  const wb=XLSX.utils.book_new();
  const add=(rows,name,head)=>{const ws=XLSX.utils.json_to_sheet(rows,{header:head});ws["!cols"]=(head||Object.keys(rows[0]||{})).map(h=>({wch:Math.max(10,String(h).length+2)}));XLSX.utils.book_append_sheet(wb,ws,name);};
  add(acc,"Hesaplar",ACC_COLS.map(c=>c[0]).concat(["Kalan max kayıp","Kalan günlük kayıp","Güvenli hedge tutarı","Durum"]));
  add(firms,"Firmalar",FIRM_COLS.map(c=>c[0]));
  add(hist,"Geçmiş",["Tarih","Hesap","Bakiye","Gün K/Z"]);
  add(set,"Ayarlar",["Ayar","Değer"]);
  const d=new Date().toLocaleDateString("tr-TR",{timeZone:"Europe/Istanbul"}).split(".").reverse().join("-");
  XLSX.writeFile(wb,"hedge-takip-"+d+".xlsx");
  S.lastExport=Date.now();lsSet();sessUI();$("sync").textContent="Excel indirildi · Drive'a koyabilirsin";
}
function importXlsx(file){
  const rd=new FileReader();
  rd.onload=()=>{
    try{
      const wb=XLSX.read(new Uint8Array(rd.result),{type:"array"});
      const sh=n=>wb.Sheets[n]?XLSX.utils.sheet_to_json(wb.Sheets[n],{defval:""}):null;
      const fr=sh("Firmalar"),ar=sh("Hesaplar");if(!fr||!ar)throw new Error("“Hesaplar” ve “Firmalar” sayfaları bulunamadı");
      const firms=fr.filter(r=>String(r["Firma"]).trim()).map(r=>{const f={};FIRM_COLS.forEach(([h,k])=>{const v=r[h];f[k]=["name","id","minTrade","note"].includes(k)?String(v):k==="base"?(String(v).startsWith("Baş")?"init":"day"):num(v);});if(!f.id)f.id="f"+uidGen();return f;});
      const byName=n=>{const f=firms.find(x=>x.name.toLowerCase()===String(n).trim().toLowerCase());return f?f.id:"";};
      const accounts=ar.filter(r=>String(r["Hesap"]).trim()).map(r=>{const a={};ACC_COLS.forEach(([h,k])=>{const v=r[h];a[k]=k==="name"?String(v):k==="firm"?byName(v):k==="active"?!/^(hay|no|0|false)/i.test(String(v)):k==="id"?String(v||uidGen()):num(v);});if(!a.dayStart)a.dayStart=a.balance;return a;});
      const hr=sh("Geçmiş")||[];const hm=new Map();
      hr.forEach(r=>{const d=String(r["Tarih"]);if(!d)return;if(!hm.has(d))hm.set(d,[]);hm.get(d).push({n:String(r["Hesap"]),b:num(r["Bakiye"]),p:num(r["Gün K/Z"])});});
      const st=sh("Ayarlar")||[];const gv=k=>{const r=st.find(x=>x["Ayar"]===k);return r?r["Değer"]:undefined;};
      S={v:2,demo:false,updatedAt:Date.now(),lastExport:S.lastExport,
        settings:{allowSameFirm:/^evet/i.test(String(gv("Aynı firmayı eşleştir")||"")),minAmt:gv("Min işlem tutarı")!==undefined?num(gv("Min işlem tutarı")):100,sort:["safe","pair","manual"].includes(gv("Sıralama"))?gv("Sıralama"):"safe"},
        firms,accounts,history:[...hm].map(([date,rows])=>({date,rows})),firmsVer:num(gv("Firma listesi sürümü"))};
      addNewFirms(S);
      editing.clear();changed();$("sync").textContent=accounts.length+" hesap Excel'den yüklendi";
    }catch(e){$("sync").textContent="Excel okunamadı: "+(e.message||e);}
  };
  rd.readAsArrayBuffer(file);
}
$("btnXOut").onclick=exportXlsx;
$("xFile").onchange=e=>{const f=e.target.files[0];if(f)importXlsx(f);e.target.value="";};
function init(){const l=lsGet();if(l){S=l;if((S.firmsVer||0)<FIRMS_VER){addNewFirms(S);lsSet();}}render();sessUI();$("sync").textContent=l?"Bu tarayıcıda kayıtlı":"Demo verisi";}
function tick(){$("kClock").textContent=new Date().toLocaleTimeString("tr-TR",{timeZone:"Europe/Istanbul",hour:"2-digit",minute:"2-digit",second:"2-digit"});}
setInterval(tick,1000);
tick();init();
})();
