/* Manjara store — app logic (router, views, 3D viewer, GLB/AR, cart) */
{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('en-US');
const ALL=[],BY={};CATS.forEach(c=>c.items.forEach(it=>{ALL.push(it);BY[it.sku]=it;it.custom=null}));
const CAT=Object.fromEntries(CATS.map(c=>[c.id,c]));
/* المقاسات المعتمدة: 120 - 160 - 180 سم عرض (الكراسي والأطقم الجانبية تبقى بمقاساتها) */
ALL.forEach(it=>{if(it.cat==='chair'||it.cat==='sideset')return;
 if(it.cat==='bed')it.s=it.s.filter(r=>/^(120|160|180)×/.test(r[0]));
 else it.s=[120,160,180].map(w=>{const r=it.s.reduce((a,b)=>Math.abs(b[1]-w)<Math.abs(a[1]-w)?b:a);return[w+' سم',w,r[2],r[3]]});
 it.si=Math.min(it.si,it.s.length-1)});
/* الارتفاعات حسب صور القطع (الرسومات التنفيذية الإصدار 2): ارتفاع المقاس الأوسط بالسم، وباقي المقاسات بنفس النسبة */
const HFIX={"MJ-VAN-01":183,"MJ-VAN-02":224,"MJ-VAN-03":186,"MJ-VAN-04":144,"MJ-VAN-05":223,"MJ-CON-01":266,"MJ-CON-02":230,"MJ-CON-04":286,"MJ-CON-05":228,"MJ-CTB-01":92,"MJ-CTB-02":67,"MJ-CTB-03":71,"MJ-CTB-04":68,"MJ-STS-01":61,"MJ-STS-03":56,"MJ-STS-04":41,"MJ-STS-05":68,"MJ-BED-01":140,"MJ-BED-02":142,"MJ-BED-03":117,"MJ-BED-04":174,"MJ-BED-05":120,"MJ-WRD-01":202,"MJ-WRD-02":168,"MJ-WRD-03":197,"MJ-WRD-04":154,"MJ-WRD-05":135,"MJ-DSK-02":142,"MJ-DSK-03":101,"MJ-DSK-04":157,"MJ-DSK-05":80,"MJ-DSP-01":270,"MJ-DSP-02":194,"MJ-DSP-03":272,"MJ-DSP-04":260,"MJ-DSP-05":218,"MJ-TVU-01":78,"MJ-TVU-02":58,"MJ-TVU-03":56,"MJ-TVU-04":48,"MJ-TVU-05":48,"MJ-CFC-01":205,"MJ-CFC-02":146,"MJ-CFC-03":193,"MJ-CFC-04":198,"MJ-CFC-05":248,"MJ-PUF-03":38,"MJ-PUF-05":47,"MJ-MVAN-05":197,"MJ-MCON-01":218,"MJ-MCON-02":198,"MJ-MCON-03":191,"MJ-MCON-04":222,"MJ-MCON-05":172,"MJ-MCTB-02":57,"MJ-MCTB-04":56,"MJ-MSTS-01":64,"MJ-MSTS-05":69,"MJ-MDSK-02":82,"MJ-MDSP-03":190,"MJ-MDSP-05":185,"MJ-MVCH-02":51,"MJ-MVCH-04":42,"MJ-MCFC-01":195,"MJ-MCFC-02":168,"MJ-MCFC-04":185,"MJ-MCFC-05":186,"MJ-MPUF-02":35};
ALL.forEach(it=>{const h=HFIX[it.sku];if(!h)return;const m=it.s[Math.floor((it.s.length-1)/2)][3];it.s=it.s.map(r=>[r[0],r[1],r[2],Math.round(r[3]*h/m)])});
const LIGHTS={
 warm:{n:'أصفر',k:'3000K',hint:'لمبة صفراء دافئة — مكتوب على كرتونها 2700 إلى 3000K',c:'#ffcf9e',bg:'#f4e4cd'},
 cream:{n:'كريمي',k:'4000K',hint:'أبيض دافئ — مكتوب على كرتونها 3500 إلى 4500K',c:'#ffe7cf',bg:'#f8efe3'},
 white:{n:'أبيض',k:'5500K',hint:'أبيض نهاري — مكتوب على كرتونها 5000K وأكثر',c:'#f3f6ff',bg:'#f2f4f5'}};
let LIGHT='cream';
const BASE={vanity:4200,console:3200,coffee:2400,sideset:1900,bed:6500,wardrobe:7800,desk:3900,display:5200,tv:3600,chair:1200,coffeecorner:6900,dining:4800,m_dining:4500,pouf:950,m_pouf:850,cafe:850,m_cafe:750};
/* التشطيبات المعتمدة: 3 خشب + أسود + أخضر فكتوري */
Object.assign(FIN,{mahogany:{n:'ماهوجني',w:'#6b2e1f',d:'#43190f',l:'#8a4430',hw:'#c9a35b'},black:{n:'خشب أسود',w:'#2a2522',d:'#141110',l:'#3d3632',hw:'#c4a04a'},vgreen:{n:'أخضر فكتوري',w:'#b3c2a6',d:'#7f9073',l:'#cfd9c4',hw:'#c4a04a'}});
FIN.oak.n='بلوط فاتح';
const SHOW=['oak','walnut','mahogany','black','vgreen'];
const MAPF={walnut:'walnut',oak:'oak',espresso:'black',ivory:'walnut',white:'walnut',sage:'vgreen'};
const PAINT={vgreen:1.08};
ALL.forEach(it=>{it.of=it.fin;it.fin=MAPF[it.fin]||'walnut';it.cur=it.fin});
/* صور Gemini لكل تشطيب: photos/gen/SKU-finish.jpg */
const GEN={'MJ-BED-01':SHOW,'MJ-BED-02':SHOW,'MJ-BED-03':SHOW,'MJ-BED-04':SHOW,'MJ-BED-05':SHOW,'MJ-CAF-01':SHOW,'MJ-CAF-02':SHOW,'MJ-CAF-03':SHOW,'MJ-CAF-04':SHOW,'MJ-CAF-05':SHOW,'MJ-CFC-01':SHOW,'MJ-CFC-02':SHOW,'MJ-CFC-03':SHOW,'MJ-CFC-04':SHOW,'MJ-CFC-05':SHOW,'MJ-CON-01':SHOW,'MJ-CON-02':SHOW,'MJ-CON-03':SHOW,'MJ-CON-04':SHOW,'MJ-CON-05':SHOW,'MJ-CTB-01':SHOW,'MJ-CTB-02':SHOW,'MJ-CTB-03':SHOW,'MJ-CTB-04':SHOW,'MJ-CTB-05':SHOW,'MJ-DIN-01':SHOW,'MJ-DIN-02':SHOW,'MJ-DIN-03':SHOW,'MJ-DIN-04':SHOW,'MJ-DIN-05':SHOW,'MJ-DSK-01':SHOW,'MJ-DSK-02':SHOW,'MJ-DSK-03':SHOW,'MJ-DSK-04':SHOW,'MJ-DSK-05':SHOW,'MJ-DSP-01':SHOW,'MJ-DSP-02':SHOW,'MJ-DSP-03':SHOW,'MJ-DSP-04':SHOW,'MJ-DSP-05':SHOW,'MJ-MBED-01':SHOW,'MJ-MBED-02':SHOW,'MJ-MBED-03':SHOW,'MJ-MBED-04':SHOW,'MJ-MBED-05':SHOW,'MJ-MCAF-01':SHOW,'MJ-MCAF-02':SHOW,'MJ-MCAF-03':SHOW,'MJ-MCAF-04':SHOW,'MJ-MCAF-05':SHOW,'MJ-MCFC-01':SHOW,'MJ-MCFC-02':SHOW,'MJ-MCFC-03':SHOW,'MJ-MCFC-04':SHOW,'MJ-MCFC-05':SHOW,'MJ-MCON-01':SHOW,'MJ-MCON-02':SHOW,'MJ-MCON-03':SHOW,'MJ-MCON-04':SHOW,'MJ-MCON-05':SHOW,'MJ-MCTB-01':SHOW,'MJ-MCTB-02':SHOW,'MJ-MCTB-03':SHOW,'MJ-MCTB-04':SHOW,'MJ-MCTB-05':SHOW,'MJ-MDIN-01':SHOW,'MJ-MDIN-02':SHOW,'MJ-MDIN-03':SHOW,'MJ-MDIN-04':SHOW,'MJ-MDIN-05':SHOW,'MJ-MDSK-01':SHOW,'MJ-MDSK-02':SHOW,'MJ-MDSK-03':SHOW,'MJ-MDSK-04':SHOW,'MJ-MDSK-05':SHOW,'MJ-MDSP-01':SHOW,'MJ-MDSP-02':SHOW,'MJ-MDSP-03':SHOW,'MJ-MDSP-04':SHOW,'MJ-MDSP-05':SHOW,'MJ-MPUF-01':SHOW,'MJ-MPUF-02':SHOW,'MJ-MPUF-03':SHOW,'MJ-MPUF-04':SHOW,'MJ-MPUF-05':SHOW,'MJ-MSTS-01':SHOW,'MJ-MSTS-02':SHOW,'MJ-MSTS-03':SHOW,'MJ-MSTS-04':SHOW,'MJ-MSTS-05':SHOW,'MJ-MTVU-01':SHOW,'MJ-MTVU-02':SHOW,'MJ-MTVU-03':SHOW,'MJ-MTVU-04':SHOW,'MJ-MTVU-05':SHOW,'MJ-MVAN-01':SHOW,'MJ-MVAN-02':SHOW,'MJ-MVAN-03':SHOW,'MJ-MVAN-04':SHOW,'MJ-MVAN-05':SHOW,'MJ-MVCH-01':SHOW,'MJ-MVCH-02':SHOW,'MJ-MVCH-03':SHOW,'MJ-MVCH-04':SHOW,'MJ-MVCH-05':SHOW,'MJ-MWRD-01':SHOW,'MJ-MWRD-02':SHOW,'MJ-MWRD-03':SHOW,'MJ-MWRD-04':SHOW,'MJ-MWRD-05':SHOW,'MJ-PUF-01':SHOW,'MJ-PUF-02':SHOW,'MJ-PUF-03':SHOW,'MJ-PUF-04':SHOW,'MJ-PUF-05':SHOW,'MJ-STS-01':SHOW,'MJ-STS-02':SHOW,'MJ-STS-03':SHOW,'MJ-STS-04':SHOW,'MJ-STS-05':SHOW,'MJ-TVU-01':SHOW,'MJ-TVU-02':SHOW,'MJ-TVU-03':SHOW,'MJ-TVU-04':SHOW,'MJ-TVU-05':SHOW,'MJ-VAN-01':SHOW,'MJ-VAN-02':SHOW,'MJ-VAN-03':SHOW,'MJ-VAN-04':SHOW,'MJ-VAN-05':SHOW,'MJ-VCH-01':SHOW,'MJ-VCH-03':SHOW,'MJ-VCH-04':SHOW,'MJ-VCH-05':SHOW,'MJ-WRD-01':SHOW,'MJ-WRD-02':SHOW,'MJ-WRD-03':SHOW,'MJ-WRD-04':SHOW,'MJ-WRD-05':SHOW};
const COLL={Victoria:'فيكتوريا',Louis:'لويس',Windsor:'وندسور',Regency:'ريجنسي',Garden:'الحديقة',Fluto:'فلوتو',Arco:'آركو',Oslo:'أوسلو',Linea:'لينيا',Kyoto:'كيوتو'};
const coll=it=>{const w=it.e.split(' ')[0];return COLL[w]?w:null};
const NOCUSTOM={bed:1,chair:1,sideset:1};
const WA='';// رقم واتساب المنجرة بصيغة دولية بدون + مثل 9665XXXXXXXX (أو يُضبط من الخادم PUBLIC_WA)
const SHEEN={matte:'مطفي',satin:'نصف لامع',gloss:'لامع'};
const CITIES=['الرياض','جدة','مكة المكرمة','المدينة المنورة','الدمام','الخبر','الظهران','الأحساء','القطيف','الجبيل','حفر الباطن','الطائف','تبوك','بريدة','عنيزة','حائل','أبها','خميس مشيط','جازان','نجران','الباحة','سكاكا','عرعر','ينبع','القريات'];
/* خادم الطلبات: إذا الموقع منشور مع لوحة المنجرة يتفعّل الطلب المباشر، وإلا يرجع الطلب عبر واتساب */
let API=null;
const apiReady=(async()=>{try{const c=new AbortController(),t=setTimeout(()=>c.abort(),4000);const r=await fetch('/api/health',{cache:'no-store',signal:c.signal});clearTimeout(t);if(r.ok){const j=await r.json();if(j&&j.ok)API=j}}catch(e){}return API})();
async function api(p,o={}){let r;try{r=await fetch('/api/'+p,{...o,headers:{'content-type':'application/json'}})}catch(e){throw new Error('ما فيه اتصال بالإنترنت، حاول مرة ثانية')}let j={};try{j=await r.json()}catch(e){}if(!r.ok)throw new Error(j.error||'تعذر الاتصال، حاول مرة ثانية');return j}
const waNum=()=>API&&API.wa||WA;
const dims=it=>it.custom?['مقاس خاص',it.custom.W,it.custom.D,it.custom.H]:it.s[it.si];
const vi=it=>it.custom?Object.assign(Object.create(it),{s:[dims(it)],si:0}):it;
function price(it){const [,W,D,H]=dims(it),m=it.s[Math.floor((it.s.length-1)/2)];
  const p=(BASE[it.sec]||BASE[it.cat])*Math.pow((W*D*H)/(m[1]*m[2]*m[3]),.55)*(PAINT[it.cur]||1)*(it.custom?1.12:1);return Math.round(p/50)*50}
const fromPrice=it=>Math.min(...it.s.map((_,i)=>price({...it,si:i,custom:null,cur:it.fin})));
const PHOTO=new Set(["MJ-BED-01", "MJ-BED-02", "MJ-BED-03", "MJ-BED-04", "MJ-BED-05", "MJ-CON-01", "MJ-CON-02", "MJ-CON-03", "MJ-CON-04", "MJ-CON-05", "MJ-CTB-01", "MJ-CTB-02", "MJ-CTB-03", "MJ-CTB-04", "MJ-CTB-05", "MJ-DSK-01", "MJ-DSK-02", "MJ-DSK-03", "MJ-DSK-04", "MJ-STS-01", "MJ-STS-02", "MJ-STS-03", "MJ-STS-04", "MJ-STS-05", "MJ-VAN-01", "MJ-VAN-02", "MJ-VAN-03", "MJ-VAN-04", "MJ-VAN-05", "MJ-WRD-01", "MJ-WRD-02", "MJ-WRD-03", "MJ-WRD-04", "MJ-WRD-05"]);// الصور الحقيقية المرفوعة في مجلد photos
/* صور الألوان مدموجة في ملف واحد لكل قطعة photos/s/SKU.jpg (5 لقطات أفقية بترتيب SHOW) وتُقص في المتصفح */
const SPR={},SPRP={},BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const sprKey=(s,f)=>s+'|'+f;
function sprLoad(s){if(SPRP[s])return SPRP[s];return SPRP[s]=new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const w=im.naturalWidth/5,h=im.naturalHeight;const ps=SHOW.map((f,i)=>new Promise(r=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,i*w,0,w,h,0,0,w,h);c.toBlob(b=>{SPR[sprKey(s,f)]=URL.createObjectURL(b);r()},'image/jpeg',.9)}));Promise.all(ps).then(ok)};im.onerror=no;im.src=`photos/s/${s}.jpg`})}
function sprFill(root=document){root.querySelectorAll('img[data-spr]').forEach(el=>{const k=el.dataset.spr;if(SPR[k]){if(el.src!==SPR[k])el.src=SPR[k];return}const s=k.split('|')[0];sprLoad(s).then(()=>{if(el.dataset.spr===k)el.src=SPR[k]}).catch(()=>{})})}
new MutationObserver(()=>sprFill()).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['data-spr']});
const sprSrc=(s,f)=>`spr:${s}|${f}`;
const photoFor=it=>GEN[it.sku]&&GEN[it.sku].includes(it.cur)?sprSrc(it.sku,it.cur):PHOTO.has(it.sku)&&it.cur===it.of?`photos/${it.sku}.jpg`:null;
const anyPhoto=it=>GEN[it.sku]?sprSrc(it.sku,GEN[it.sku].includes(it.cur)?it.cur:GEN[it.sku][0]):PHOTO.has(it.sku)?`photos/${it.sku}.jpg`:null;
/* يحوّل مرجع spr: إلى خصائص img */
const srcAttr=u=>u&&u.startsWith('spr:')?(k=>`src="${SPR[k]||BLANK}" data-spr="${k}"`)(u.slice(4)):`src="${u}"`;
const setImg=(el,u)=>{if(u&&u.startsWith('spr:')){const k=u.slice(4);el.dataset.spr=k;el.src=SPR[k]||BLANK;sprFill(el.parentNode||document)}else{delete el.dataset.spr;el.src=u}};
const hasPhoto=it=>!it.custom&&!!photoFor(it);
const img=(it,cls='img')=>hasPhoto(it)?`<div class="${cls} ph"><img ${srcAttr(photoFor(it))} alt="${esc(it.n)}" loading="lazy"></div>`:`<div class="${cls}">${svgFor(vi(it),false)}</div>`;

/* ---------- cart ---------- */
let CART=[];try{CART=JSON.parse(localStorage.getItem('mj-cart')||'[]')}catch(e){CART=[]}
CART.forEach(l=>{const it=BY[l.sku];if(l.si==null&&!l.custom)l.si=it?Math.max(0,it.s.findIndex(r=>r[0]===l.lab)):0;l.sheen=l.sheen||'matte';l.note=l.note||''});
const save=()=>{try{localStorage.setItem('mj-cart',JSON.stringify(CART))}catch(e){}badge()};
function badge(){const n=CART.reduce((a,l)=>a+l.q,0);$('#cartN').textContent=n;$('#cartN').hidden=!n}
let AUTO=0;// نسبة الخصم التلقائي الفعّال (من الخادم)
const dp=v=>Math.round(v*(1-AUTO/100));
const prH=v=>AUTO?`<b>${fmt(dp(v))}</b> <s class="was">${fmt(v)}</s>`:`<b>${fmt(v)}</b>`;
function totals(){const byC={};CART.forEach(l=>{const c=coll(BY[l.sku]);if(c){byC[c]=byC[c]||new Set();byC[c].add(l.sku)}});
  let sub=0,disc=0;CART.forEach(l=>{const t=l.unit*l.q;sub+=t;const c=coll(BY[l.sku]);if(c&&byC[c].size>=3)disc+=t*.1});disc=Math.round(disc);const ad=AUTO?Math.round((sub-disc)*AUTO/100):0;return{sub,disc,ad,tot:sub-disc-ad}}
function addToCart(it,q){const [lab,W,D,H]=dims(it),sh=it.sheen||'matte',key=[it.sku,it.cur,sh,W,D,H].join('|');const ex=CART.find(l=>l.key===key);
  if(ex)ex.q+=q;else CART.push({key,sku:it.sku,cur:it.cur,sheen:sh,lab,W,D,H,si:it.custom?null:it.si,custom:!!it.custom,unit:price(it),q,note:''});save();toast(`انضافت ${it.n} للسلة`)}
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),2200)}

/* ---------- light ---------- */
function setLight(k){LIGHT=k;document.documentElement.style.setProperty('--lt',LIGHTS[k].c);document.documentElement.style.setProperty('--ltbg',LIGHTS[k].bg);
  $$('[data-light]').forEach(b=>b.classList.toggle('on',b.dataset.light===k));$$('.lhint').forEach(e=>e.textContent=LIGHTS[k].hint);V3.light();try{localStorage.setItem('mj-light',k)}catch(e){}}
const lightBtns=()=>Object.entries(LIGHTS).map(([k,v])=>`<button data-light="${k}" class="${k===LIGHT?'on':''}"><i style="background:${v.c}"></i>${v.n}<small>${v.k}</small></button>`).join('');
const finBtns=it=>SHOW.map(k=>`<button data-fin="${k}" title="${FIN[k].n}" aria-label="${FIN[k].n}" class="${k===it.cur?'on':''}" style="background:${FIN[k].w}"></button>`).join('');

/* ---------- views ---------- */
const main=()=>$('#main');
function card(it){return `<article class="card" data-sku="${it.sku}"><a href="#p-${it.sku}" class="ca">${img(it)}<h3>${esc(it.n)}</h3><p class="mut">${esc(it.d)}</p><p class="pr">من ${prH(fromPrice(it))} ر.س</p></a><div class="sw">${finBtns(it)}</div></article>`}
function viewHome(){
 const VIC=['MJ-VAN-01','MJ-WRD-01','MJ-CFC-01','MJ-DIN-01','MJ-TVU-01','MJ-CTB-01'].filter(k=>BY[k]);
 const st={i:0,f:'vgreen'};const pc=k=>Object.assign(Object.create(BY[k]),{cur:st.f});
 main().innerHTML=`<section class="mh"><div class="mhw">
 <div class="mtx"><p class="kick">مجموعة فيكتوريا</p><h1>إرثٌ يُصنع<br>على مقاس بيتك</h1>
 <p class="lead">نقوش تُنحت باليد، وأقواس ناعمة، وتشطيب تختاره بنفسك. قطع تُصنع لك وحدك، وتبقى جيلًا بعد جيل.</p>
 <div class="row"><a class="btn solid" id="vGo">اكتشف القطعة</a><a class="btn" href="#s-classic">كل قطع الكلاسيك</a></div>
 <div class="mfin"><div class="sw" id="vFin"></div><span>خمسة تشطيبات لكل قطعة</span></div></div>
 <div class="mstage"><div class="mimg" id="vImg"></div>
  <div class="mcap"><b id="vName"></b><span id="vPr"></span></div>
  <div class="vthumbs" id="vTh" role="group" aria-label="قطع مجموعة فيكتوريا">${VIC.map((k,i)=>`<button data-v="${i}" aria-label="${esc(BY[k].n)}">${img(pc(k))}</button>`).join('')}</div></div>
 </div></section>
 <section class="band"><div class="sh"><h2>تسوّق حسب الغرفة</h2><div class="ttabs" id="stT"><button data-st="classic" class="on">الكلاسيك</button><button data-st="modern">المودرن</button></div></div><div class="rooms" id="rooms"></div></section>
 <section class="mcraft"><div class="mcw"><a class="mcph" href="#p-MJ-BED-01">${img(Object.assign(Object.create(BY['MJ-BED-01']),{cur:'walnut'}))}</a>
 <div class="mct"><p class="kick">صنعة يدوية</p><h2>كل نقشةٍ تُنحت بحب</h2><p>ما عندنا خط إنتاج. كل قطعة يبدأ حرفي المنجرة بنحتها بعد ما تأكد طلبك، وتُحفر نقوشها وتُشطَّب بيد صبورة تحب الصنعة.</p>
 <ul><li><b>خشب حقيقي</b>يُختار لوحًا لوحًا، وتعرّقه يختلف من قطعة لقطعة.</li><li><b>نقش يدوي</b>الزخارف تُحفر وتُذهَّب يدويًا، فلكل قطعة روحها.</li><li><b>بمقاسك</b>تحدد الطول والعرض والارتفاع، ونصنعها لك أنت.</li></ul>
 <p class="tiny">لأن العمل يدوي، ممكن تلاحظ فرقًا بسيطًا في درجة اللون أو تفاصيل النقش عن الصور. <a href="#policy">تفاصيل أكثر</a></p></div></div></section>
 <section class="band"><div class="sh"><h2>الأكثر طلبًا</h2><p>قطع اختارها عملاؤنا هذا الموسم</p></div><div class="grid g4">${['MJ-BED-02','MJ-CFC-01','MJ-MCON-01','MJ-WRD-02','MJ-MDIN-02','MJ-DSP-02','MJ-MBED-05','MJ-CAF-02'].filter(s=>BY[s]).map(s=>card(BY[s])).join('')}</div><p class="more"><a class="btn" href="#shop">كل القطع</a></p></section>
 <section class="band soft"><div class="sh"><h2>المجموعات</h2><p>كل مجموعة بنفس الخشب والنقشة. ثلاث قطع أو أكثر من نفس المجموعة عليها خصم 10%.</p></div>
 <div class="colls">${Object.entries(COLL).map(([k,n])=>{const its=ALL.filter(i=>coll(i)===k);return its.length?`<a class="coll" href="#p-${its[0].sku}"><div class="trio">${its.slice(0,3).map(i=>img(i)).join('')}</div><b>مجموعة ${n}</b><span>${its.length} قطع</span></a>`:''}).join('')}</div></section>
 <section class="svc"><div><h3>من 30 إلى 50 يومًا</h3><p>مدة التصنيع والتوصيل من تأكيد الطلب، وقد تزيد في القطع الكبيرة أو المقاسات الخاصة. <a href="#policy">سياسة التوصيل</a></p></div>
 <div><h3>قسّطها على 4 دفعات</h3><p>ادفع مع تابي أو تمارا بدون فوائد.</p></div>
 <div><h3>على مقاس بيتك</h3><p>120 أو 160 أو 180 سم، أو مقاسك الخاص من صفحة القطعة.</p></div></section>`;
 const show=()=>{const k=VIC[st.i],it=pc(k),a=$('#vImg');a.classList.add('ld');a.innerHTML=img(it,'img');const im=$('img',a);const done=()=>requestAnimationFrame(()=>a.classList.remove('ld'));if(im){im.addEventListener('load',done,{once:true});setTimeout(done,600)}else done();
  $('#vName').textContent=BY[k].n;$('#vPr').innerHTML='من '+prH(fromPrice(BY[k]))+' ر.س';$('#vGo').href='#p-'+k;
  $('#vFin').innerHTML=finBtns(it);$$('#vTh button').forEach((b,i)=>{b.classList.remove('on');if(i===st.i){void b.offsetWidth;b.classList.add('on')}})};
 const rooms=s=>{$('#rooms').innerHTML=CATS.filter(c=>c.st===s).map(c=>`<a class="room" href="#c-${c.id}">${img(c.items[0])}<b>${esc(c.n)}</b><span>${c.items.length} قطع</span></a>`).join('');$$('#stT button').forEach(b=>b.classList.toggle('on',b.dataset.st===s))};
 /* تشغيل تلقائي: تنتقل القطعة كل 5 ثوانٍ، ويتوقف مؤقتًا عند تفاعل العميل أو إذا طلب الجهاز تقليل الحركة */
 const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;let hold=0;clearInterval(window.__vt);
 if(!RM)window.__vt=setInterval(()=>{const a=$('#vImg');if(!a){clearInterval(window.__vt);return}if(document.hidden||Date.now()<hold||$('.mstage:hover'))return;st.i=(st.i+1)%VIC.length;show()},5000);
 main().onpointerdown=()=>{hold=Date.now()+15000};
 main().onclick=e=>{const v=e.target.closest('[data-v]');if(v){st.i=+v.dataset.v;show();return}
  const f=e.target.closest('#vFin [data-fin]');if(f){st.f=f.dataset.fin;show();$$('#vTh button').forEach((b,i)=>b.innerHTML=img(pc(VIC[i])));return}
  const t=e.target.closest('#stT [data-st]');if(t)rooms(t.dataset.st)};
 show();rooms('classic')}

/* ---------- إتمام الطلب (يرسل الطلب مباشرة للوحة المنجرة) ---------- */
const sumBox=T=>`<div class="sum"><h3>ملخص الطلب</h3>${CART.map(l=>`<p><span>${esc(BY[l.sku].n)} × ${l.q}<small class="mut tiny">${FIN[l.cur].n}، ${SHEEN[l.sheen]} · ${l.W}×${l.D}×${l.H} سم</small></span><b>${fmt(l.unit*l.q)}</b></p>`).join('')}
 <p class="sub2"><span>المجموع</span><b>${fmt(T.sub)} ر.س</b></p>${T.disc?`<p class="ok"><span>خصم الطقم 10%</span><b>−${fmt(T.disc)} ر.س</b></p>`:''}${T.ad?`<p class="ok"><span>خصم لفترة محدودة ${AUTO}%</span><b>−${fmt(T.ad)} ر.س</b></p>`:''}<p class="tot"><span>الإجمالي</span><b>${fmt(T.tot)} ر.س</b></p><p class="mut tiny">رسوم التوصيل والتركيب تتحدد حسب مدينتك ونبلغك فيها قبل التأكيد.</p></div>`;
function viewCheckout(){if(!CART.length){location.hash='#cart';return}if(!API){viewCart();return}const T=totals();let cu={};try{cu=JSON.parse(localStorage.getItem('mj-cust')||'{}')}catch(e){}
 const f=(n,l,a='',x='')=>`<label>${l}<input name="${n}" value="${esc(cu[n]||'')}" ${a}></label>${x}`;
 main().innerHTML=`<section class="band cartv"><p class="crumb"><a href="#cart">السلة</a> / إتمام الطلب</p><h1>إتمام الطلب</h1><div class="cgrid"><form class="ckf" id="ck" novalidate>
 <fieldset><legend>بياناتك</legend>${f('name','الاسم','required autocomplete="name" maxlength="80"')}${f('phone','رقم الجوال','required inputmode="tel" autocomplete="tel" placeholder="05XXXXXXXX" dir="ltr"')}${f('email','البريد الإلكتروني <small>(اختياري)</small>','type="email" autocomplete="email" dir="ltr"')}</fieldset>
 <fieldset><legend>عنوان التوصيل</legend>${f('city','المدينة','required list="cities" autocomplete="address-level2"','<datalist id="cities">'+CITIES.map(c=>`<option value="${c}">`).join('')+'</datalist>')}${f('district','الحي','autocomplete="address-level3"')}
 <label>العنوان أو العنوان الوطني<textarea name="address" rows="2" maxlength="300">${esc(cu.address||'')}</textarea></label>${f('preferred','وقت يناسبك للتوصيل <small>(اختياري)</small>','placeholder="مثال: بعد منتصف فبراير، مساءً" maxlength="120"')}</fieldset>
 <fieldset><legend>ملاحظات على الطلب</legend><textarea name="notes" rows="3" maxlength="1000" placeholder="أي تفاصيل تهم المنجرة، مثل مكان القطعة أو تخصيص إضافي"></textarea></fieldset>
 <input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
 <label class="agree"><input type="checkbox" name="agree"><span>قرأت <a href="#policy" target="_blank">السياسات</a>، وأعرف أن القطع تُصنع يدويًا خلال 30 إلى 50 يومًا من التأكيد، وأنه لا يمكن الإلغاء أو الاسترداد بعد تأكيد الطلب.</span></label>
 <p class="err" id="ckErr" role="alert" hidden></p><button class="btn solid wide" id="ckGo">أرسل الطلب</button>
 <p class="mut tiny">بعد الإرسال نراجع طلبك ونتواصل معك لتأكيده وتحديد رسوم التوصيل. التصنيع يبدأ بعد التأكيد.</p></form>${sumBox(T)}</div></section>`;
 $('#ck').onsubmit=async e=>{e.preventDefault();const F=new FormData(e.target),g=k=>String(F.get(k)||'').trim(),er=$('#ckErr');
  const fail=(m,n)=>{er.textContent=m;er.hidden=false;if(n){const el=e.target.elements[n];el.focus();el.setAttribute('aria-invalid','true')}};er.hidden=true;$$('#ck [aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));
  if(g('name').length<2)return fail('اكتب اسمك','name');
  const ph=g('phone').replace(/[^\d]/g,'');if(!/^(05\d{8}|5\d{8}|9665\d{8})$/.test(ph))return fail('اكتب رقم الجوال مثل 05XXXXXXXX','phone');
  if(g('city').length<2)return fail('اكتب مدينتك','city');if(!F.get('agree'))return fail('وافق على السياسات حتى نرسل الطلب','agree');
  const c={name:g('name'),phone:ph,email:g('email'),city:g('city'),district:g('district'),address:g('address')};
  const b=$('#ckGo');b.disabled=true;b.textContent='جاري الإرسال...';
  try{const r=await api('orders',{method:'POST',body:JSON.stringify({customer:c,notes:g('notes'),preferred:g('preferred'),agree:true,website:g('website'),
    lines:CART.map(l=>({sku:l.sku,fin:l.cur,sheen:l.sheen,q:l.q,note:l.note,...(l.custom?{custom:{W:l.W,D:l.D,H:l.H}}:{si:l.si})}))})});
   try{localStorage.setItem('mj-cust',JSON.stringify(c));localStorage.setItem('mj-last',JSON.stringify({no:r.no,phone:ph}))}catch(x){}
   CART=[];save();viewDone(r.no)}
  catch(x){fail(x.message);b.disabled=false;b.textContent='أرسل الطلب'}}}
function viewDone(no){window.scrollTo(0,0);main().innerHTML=`<section class="band"><div class="done"><span class="seal" aria-hidden="true">✓</span><h1>وصل طلبك للمنجرة</h1><p class="ono">رقم طلبك <b>#${no}</b></p>
 <p>نراجع التفاصيل ونتواصل معك على جوالك لتأكيد الطلب ورسوم التوصيل. بعد التأكيد يبدأ التصنيع، وتقدر تتابع كل مرحلة من صفحة تتبع الطلب.</p>
 <div class="row"><a class="btn solid" href="#track-${no}">تابع طلبك</a>${waNum()?`<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${waNum()}?text=${encodeURIComponent(`السلام عليكم، أرسلت طلب رقم #${no} من المتجر`)}">راسلنا على واتساب</a>`:''}</div></div></section>`}
const FLOW=[['new','استلمنا الطلب'],['confirmed','تم التأكيد'],['production','قيد التصنيع'],['finishing','التشطيب'],['ready','جاهز للتسليم'],['delivered','تم التسليم']];
const dAr=d=>d?new Date(d).toLocaleDateString('ar-SA-u-ca-gregory',{day:'numeric',month:'long',year:'numeric'}):'';
function viewTrack(no){if(!API){main().innerHTML=`<section class="band"><div class="done"><h1>تتبع الطلب</h1><p>تتبع الطلبات يشتغل في نسخة المتجر المنشورة مع لوحة المنجرة. حاليًا تقدر تسأل عن طلبك على واتساب.</p>${waNum()?`<a class="btn solid" target="_blank" rel="noopener" href="https://wa.me/${waNum()}">راسلنا على واتساب</a>`:''}</div></section>`;return}
 let last={};try{last=JSON.parse(localStorage.getItem('mj-last')||'{}')}catch(e){}
 const n=no||last.no||'',ph=String(no)===String(last.no)||!no?last.phone||'':'';
 main().innerHTML=`<section class="band"><div class="trk"><h1>تتبع طلبك</h1><form id="tf" class="tf"><label>رقم الطلب<input name="no" inputmode="numeric" value="${esc(n)}" dir="ltr" required></label><label>رقم الجوال<input name="phone" inputmode="tel" value="${esc(ph)}" placeholder="05XXXXXXXX" dir="ltr" required></label><button class="btn solid">اعرض الحالة</button></form><p class="err" id="tErr" role="alert" hidden></p><div id="tOut"></div></div></section>`;
 const go=async(no,phone)=>{const er=$('#tErr');er.hidden=true;$('#tOut').innerHTML='<p class="mut">جاري التحميل...</p>';
  try{const d=await api(`track?no=${encodeURIComponent(no)}&phone=${encodeURIComponent(phone)}`);try{localStorage.setItem('mj-last',JSON.stringify({no:d.no,phone}))}catch(x){}renderTrack(d)}catch(x){$('#tOut').innerHTML='';er.textContent=x.message;er.hidden=false}};
 $('#tf').onsubmit=e=>{e.preventDefault();const F=new FormData(e.target);go(String(F.get('no')).replace(/\D/g,''),String(F.get('phone')))};
 if(n&&ph)go(n,ph)}
function renderTrack(d){const ix=FLOW.findIndex(f=>f[0]===d.status),at=s=>(d.history.filter(h=>h.status===s).pop()||{}).at;
 $('#tOut').innerHTML=`<div class="tcard"><div class="thd"><div><h2>طلب #${d.no}</h2><p class="mut tiny">أُرسل ${dAr(d.createdAt)}</p></div><span class="pill s-${d.status}">${esc(d.statusName)}</span></div>
 ${d.status==='cancelled'?'<p class="pnote">هذا الطلب ملغي. لأي استفسار تواصل معنا على واتساب.</p>':`<ol class="steps">${FLOW.map(([k,t],i)=>`<li class="${i<ix?'done':i===ix?'cur':''}"><b>${t}</b>${at(k)?`<small>${dAr(at(k))}</small>`:''}</li>`).join('')}</ol>
 <p class="eta">${d.status==='delivered'?'وصلتك القطعة، نتمنى تعجبك.':`موعد التسليم المتوقع: <b>${dAr(d.dueDate)}</b>${d.status==='new'?' (تقديري، يتحدد بعد التأكيد)':''}`}</p>`}
 <div class="lines">${d.lines.map(l=>{const it=BY[l.sku];const v=it?Object.assign(Object.create(it),{cur:l.fin,s:[[l.size,l.W,l.D,l.H]],si:0}):null;return `<div class="line">${v?img(v):''}<div><b>${esc(l.name)}</b><p class="mut tiny">${esc(l.finName)}، ${esc(l.sheenName)} · ${esc(l.size)} ${l.W}×${l.D}×${l.H} سم · الكمية ${l.q}</p></div><div class="lp"><b>${fmt(l.total)}</b> ر.س</div></div>`}).join('')}</div>
 <div class="sum"><p><span>المجموع</span><b>${fmt(d.sub)} ر.س</b></p>${d.disc?`<p class="ok"><span>خصم الطقم</span><b>−${fmt(d.disc)} ر.س</b></p>`:''}${d.autoDisc?`<p class="ok"><span>خصم لفترة محدودة ${d.autoPct}%</span><b>−${fmt(d.autoDisc)} ر.س</b></p>`:''}${d.deliveryFee?`<p><span>التوصيل والتركيب</span><b>${fmt(d.deliveryFee)} ر.س</b></p>`:''}<p class="tot"><span>الإجمالي</span><b>${fmt(d.total+d.deliveryFee)} ر.س</b></p>
 <p><span>حالة الدفع</span><b>${esc(d.payName)}</b></p>${d.paidAmount?`<p><span>المدفوع</span><b>${fmt(d.paidAmount)} ر.س</b></p>`:''}
 ${d.canPay?`<button class="btn solid wide" id="payB">ادفع ${fmt(d.due)} ر.س الآن</button><p class="mut tiny">مدى، Apple Pay، البطاقات الائتمانية، وSTC Pay.</p><div class="mysr-form" id="payF"></div>`:d.status==='new'?'<p class="mut tiny">الدفع يتاح بعد ما نأكد طلبك ورسوم التوصيل.</p>':''}</div></div>`;
 if($('#payB'))$('#payB').onclick=()=>payNow(d)}
function loadMoyasar(){if(window.Moyasar)return Promise.resolve();return new Promise((ok,no)=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://cdn.moyasar.com/mpf/1.15.0/moyasar.css';document.head.appendChild(l);const sc=document.createElement('script');sc.src='https://cdn.moyasar.com/mpf/1.15.0/moyasar.js';sc.onload=ok;sc.onerror=()=>no(new Error('تعذر تحميل بوابة الدفع'));document.head.appendChild(sc)})}
async function payNow(d){const b=$('#payB');b.disabled=true;try{await loadMoyasar();b.hidden=true;
 Moyasar.init({element:'#payF',amount:Math.round(d.due*100),currency:'SAR',description:`طلب منجرة #${d.no}`,publishable_api_key:API.moyasarKey,
  callback_url:`${location.origin}${location.pathname}?pay=1&no=${d.no}`,methods:['creditcard','stcpay','applepay'],supported_networks:['mada','visa','mastercard'],
  apple_pay:{country:'SA',label:'منجرة',validate_merchant_url:'https://api.moyasar.com/v1/applepay/initiate'},metadata:{order:String(d.no)}})}
 catch(x){b.disabled=false;toast(x.message)}}
async function payReturn(){const q=new URLSearchParams(location.search);if(!q.get('pay'))return false;const no=q.get('no'),id=q.get('id');history.replaceState(null,'',location.pathname+'#track-'+no);
 await apiReady;viewTrack(no);if(!id||!API)return true;
 try{const r=await api('pay/verify',{method:'POST',body:JSON.stringify({no,id})});if(r.ok){toast('تم الدفع، شكرًا لك');if($('#tOut'))renderTrack(r)}else toast(r.message||'لم تكتمل عملية الدفع')}catch(x){toast(x.message)}return true}
function viewPolicy(anchor){
 main().innerHTML=`<section class="band"><div class="pol"><h1>السياسات</h1><p class="mut">اقرأها قبل تأكيد طلبك، ولأي سؤال تواصل معنا على واتساب.</p>
 <section id="handmade"><h2>قطع مصنوعة يدويًا</h2><p>كل قطعة في منجرة تُصنع يدويًا من الصفر بعد تأكيد طلبك، وكل نقشة تُنحت وتُشطَّب بيد حرفي يحب صنعته.</p>
 <p>لهذا ممكن تلاحظ فرقًا بسيطًا بين القطعة والصور في درجة لون الخشب أو تعرّقه أو تفاصيل النقش. هذا من طبيعة الخشب الحقيقي والعمل اليدوي، ويعطي كل قطعة طابعها الخاص، ولا يُعتبر عيبًا في التصنيع.</p>
 <p>ألوان الصور تقريبية، وتختلف حسب إضاءة المكان وشاشة جهازك.</p></section>
 <section id="shipping"><h2>مدة التصنيع والتوصيل</h2><p>تحتاج القطعة من <b>30 إلى 50 يومًا</b> من تاريخ تأكيد الطلب حتى تصلك.</p>
 <p>ممكن تزيد المدة في بعض الحالات، مثل القطع الكبيرة، أو المقاسات الخاصة، أو النقوش الكثيرة، أو مواسم الضغط. إذا تغيّر الموعد نبلغك على واتساب.</p>
 <p>قبل التوصيل نتواصل معك لتحديد اليوم المناسب. رسوم التوصيل والتركيب تتحدد حسب مدينتك.</p></section>
 <section id="refund"><h2>تأكيد الطلب والإلغاء والاسترداد</h2><p>قبل تأكيد الطلب تقدر تعدّل القطعة أو المقاس أو اللون أو تلغي الطلب بحرية.</p>
 <p>يُعتبر الطلب <b>مؤكدًا (معمّدًا)</b> بعد ما تعتمد تفاصيله معنا على واتساب. من هذي اللحظة نبدأ تجهيز الخشب وتصنيع قطعتك خصيصًا لك.</p>
 <p>لذلك <b>لا يمكن إلغاء الطلب ولا استرداد المبلغ بعد تأكيده</b>، لأن كل قطعة تُصنع بمقاسك ولونك ولا تُباع لعميل غيرك.</p></section>
 <section id="pay"><h2>الدفع</h2><p>تقدر تدفع كامل المبلغ أو تقسّطه على 4 دفعات مع تابي أو تمارا.</p></section></div></section>`;
 if(anchor){const el=document.getElementById(anchor);if(el)setTimeout(()=>el.scrollIntoView(),0)}}
function viewShop(id,st){st=st||(id?CAT[id].st:'');const pool=st?CATS.filter(c=>c.st===st):CATS,cs=id?[CAT[id]]:pool;
 main().innerHTML=`<section class="band"><nav class="chips">${[['','الكل','shop'],['classic','كلاسيك','s-classic'],['modern','مودرن','s-modern']].map(([k,t,h])=>`<a href="#${h}" class="${!id&&st===k?'on':''}"><b>${t}</b></a>`).join('')}</nav><nav class="chips">${pool.map(c=>`<a href="#c-${c.id}" class="${c.id===id?'on':''}">${esc(c.n)}</a>`).join('')}</nav>
 ${cs.map(c=>`<div class="hd"><h2>${esc(c.n)}</h2><p class="mut">${esc(c.sub)}</p></div><div class="grid">${c.items.map(card).join('')}</div>`).join('')}</section>`}
function viewProduct(it){it.sheen=it.sheen||'matte';const c=CAT[it.sec],cl=coll(it),set=cl?ALL.filter(i=>coll(i)===cl&&i!==it):[];
 const rng=k=>{const v=it.s.map(r=>r[k]);return[Math.max(20,Math.round(Math.min(...v)*.8/5)*5),Math.round(Math.max(...v)*1.25/5)*5]};
 main().innerHTML=`<section class="band pp"><p class="crumb"><a href="#home">الرئيسية</a> / <a href="#c-${c.id}">${esc(c.n)}</a> / ${esc(it.n)}</p>
 <div class="pg"><div class="view"><div class="tabs">${anyPhoto(it)?'<button data-tab="photo">الصورة الحقيقية</button><button data-tab="3d">مجسم 3D تقريبي</button>':'<button data-tab="3d">مجسم 3D تقريبي</button><button data-tab="draw">الرسم الأمامي</button>'}</div>
  <div class="vbox" id="vbox"><div id="v3"><p class="v3note">مجسم تقريبي لتوضيح الحجم والأبعاد فقط، ولا يعكس تفاصيل القطعة ونقوشها. التفاصيل الحقيقية في الصورة.</p></div><div id="vdraw" hidden></div>${anyPhoto(it)?`<figure id="vphoto" hidden><img ${srcAttr(anyPhoto(it))} alt="${esc(it.n)}"><figcaption id="phcap"></figcaption></figure>`:''}<p class="vmsg" id="vmsg" hidden></p></div>
  <div class="vtools"><div class="seg sm" id="vv"><button data-v="iso">زاوية</button><button data-v="front">أمام</button><button data-v="side">جانب</button><button data-v="top">فوق</button><button data-v="auto" class="on">دوران</button></div>
  <button class="btn sm" id="dimB">الأبعاد على المجسم</button><button class="btn sm solid" id="arB">جرّبها في غرفتك</button></div>
  <p class="mut tiny" id="vhint">اسحب للتدوير، وقرّب بإصبعين أو بعجلة الماوس.</p></div>
 <div class="info"><span class="sku">${it.sku}</span><h1>${esc(it.n)} <small>${esc(it.e)}</small></h1><p>${esc(it.d)}</p><div class="feat">${it.ft.map(x=>`<i>${esc(x)}</i>`).join('')}</div>
  <div class="opt"><span class="lbl">لون الخشب: <b id="finN">${FIN[it.cur].n}</b></span><div class="sw lg" id="fin">${finBtns(it)}</div></div>
  <div class="opt"><span class="lbl">درجة اللمعة: <b id="shN"></b></span><div class="sizes" id="shn">${Object.entries(SHEEN).map(([k,n])=>`<button data-sh="${k}">${n}</button>`).join('')}</div></div>
  <div class="opt"><span class="lbl">لون الإنارة في غرفتك</span><div class="seg" id="lts">${lightBtns()}</div><p class="mut tiny lhint">${LIGHTS[LIGHT].hint}</p></div>
  <div class="opt"><span class="lbl">المقاس</span><div class="sizes" id="sz">${it.s.map((r,i)=>`<button data-i="${i}">${esc(r[0])}</button>`).join('')}${NOCUSTOM[it.cat]?'':'<button data-i="c">مقاس خاص</button>'}</div>
  <div class="cust" id="cust" hidden>${[['W','العرض',1],['D','العمق',2],['H','الارتفاع',3]].map(([k,n,i])=>{const [a,b]=rng(i);return `<label>${n}<input type="range" id="r${k}" min="${a}" max="${b}" step="5"><output id="o${k}"></output> سم</label>`}).join('')}<p class="mut tiny">المقاس الخاص عليه 12% تكلفة تفصيل، ومدة تنفيذه أطول.</p></div>
  <div class="dim" id="dimt"></div></div>
  <div class="buy"><div><span class="price"><b id="pr"></b> ر.س <s class="was" id="prw"></s>${AUTO?`<em class="offb">خصم ${AUTO}%</em>`:''}</span><p class="mut tiny" id="inst"></p></div>
  <div class="row"><div class="qty"><button id="qm" aria-label="أقل">−</button><output id="qv">1</output><button id="qp" aria-label="أكثر">+</button></div><button class="btn solid grow" id="add">أضف للسلة</button></div><p class="pnote">تُصنع يدويًا بعد تأكيد طلبك وتوصلك خلال 30 إلى 50 يومًا. لا يمكن الإلغاء أو الاسترداد بعد التأكيد. <a href="#policy">السياسات</a></p>
  <a class="btn wa" id="wa" target="_blank" rel="noopener">استفسر عن القطعة على واتساب</a></div></div></div></section>
 ${set.length?`<section class="band alt"><div class="hd"><h2>أكمل طقم ${COLL[cl]}</h2><p class="mut">ثلاث قطع أو أكثر من المجموعة عليها خصم 10% في السلة.</p></div><div class="grid">${set.map(card).join('')}</div></section>`:''}`;
 let q=1;
 const sync=(rebuild=true)=>{const [lab,W,D,H]=dims(it);$('#dimt').innerHTML=dimText(vi(it));$('#pr').textContent=fmt(dp(price(it)));$('#prw').textContent=AUTO?fmt(price(it)):'';
  $('#inst').textContent=`أو 4 دفعات × ${fmt(dp(price(it))*q/4)} ر.س مع تابي أو تمارا`;$('#finN').textContent=FIN[it.cur].n;
  $$('#sz button').forEach(b=>b.classList.toggle('on',it.custom?b.dataset.i==='c':+b.dataset.i===it.si));
  $$('#fin button').forEach(b=>b.classList.toggle('on',b.dataset.fin===it.cur));$$('#shn button').forEach(b=>b.classList.toggle('on',b.dataset.sh===it.sheen));$('#shN').textContent=SHEEN[it.sheen];$('#cust').hidden=!it.custom;
  if(it.custom)['W','D','H'].forEach(k=>{$('#r'+k).value=it.custom[k];$('#o'+k).textContent=it.custom[k]});
  $('#vdraw').innerHTML=`<div class="img">${svgFor(vi(it),false)}</div>`;if($('#vphoto')){const ph=photoFor(it);if(ph)setImg($('#vphoto img'),ph);$('#phcap').textContent=ph?`الصورة بتشطيب ${FIN[it.cur].n}${it.custom?'. المقاس الخاص يظهر في المجسم والرسم':''}`:`صورة ${FIN[it.cur].n} قيد التجهيز. اللون يظهر الحين في المجسم والرسم`}$('#wa').href=`https://wa.me/${waNum()}?text=${encodeURIComponent(`السلام عليكم، أبي أستفسر عن ${it.n} (${it.sku})\nالخشب: ${FIN[it.cur].n}\nالمقاس: ${W}×${D}×${H} سم\nالسعر المعروض: ${fmt(price(it))} ر.س`)}`;
  if(rebuild)V3.build(it)};
 $('#shn').onclick=e=>{const b=e.target.closest('[data-sh]');if(b){it.sheen=b.dataset.sh;sync(false)}};
 $('#fin').onclick=e=>{const b=e.target.closest('[data-fin]');if(b){it.cur=b.dataset.fin;sync()}};
 $('#sz').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.i==='c'){const [,W,D,H]=it.s[it.si];it.custom={W,D,H}}else{it.custom=null;it.si=+b.dataset.i}sync()};
 let pend=0;$('#cust').oninput=()=>{it.custom={W:+$('#rW').value,D:+$('#rD').value,H:+$('#rH').value};cancelAnimationFrame(pend);pend=requestAnimationFrame(()=>sync())};
 $('#qm').onclick=()=>{q=Math.max(1,q-1);$('#qv').textContent=q;sync(false)};$('#qp').onclick=()=>{q=Math.min(20,q+1);$('#qv').textContent=q;sync(false)};
 $('#add').onclick=()=>addToCart(it,q);
 const tab=t=>{$$('.tabs button').forEach(x=>x.classList.toggle('on',x.dataset.tab===t));$('#v3').hidden=t!=='3d';$('#vdraw').hidden=t!=='draw';if($('#vphoto'))$('#vphoto').hidden=t!=='photo';$('.vtools').style.visibility=$('#vhint').style.visibility=t==='3d'?'':'hidden'};
 $$('.tabs button').forEach(b=>b.onclick=()=>tab(b.dataset.tab));
 $('#vv').onclick=e=>{const b=e.target.closest('button');if(!b)return;V3.view(b.dataset.v);$$('#vv button').forEach(x=>x.classList.toggle('on',x.dataset.v==='auto'?V3.auto():false))};
 $('#dimB').onclick=()=>{$('#dimB').classList.toggle('solid',V3.dims())};
 $('#arB').onclick=()=>AR(it);
 const ok3=V3.mount($('#v3'));sync();
 if(anyPhoto(it))tab('photo');else if(ok3)tab('3d');else{tab('draw');$('#vmsg').hidden=false;$('#vmsg').textContent='المجسم يحتاج اتصال بالإنترنت لتحميل محرك العرض. هذا الرسم الأمامي للقطعة.'}}
function viewCart(){const T=totals();
 main().innerHTML=`<section class="band cartv"><h1>سلة الطلب</h1>${CART.length?`<div class="cgrid"><div class="lines">${CART.map((l,i)=>{const it=BY[l.sku],v=Object.assign(Object.create(it),{cur:l.cur,s:[[l.lab,l.W,l.D,l.H]],si:0});
  return `<div class="line">${img(v)}<div><a href="#p-${l.sku}"><b>${esc(it.n)}</b></a><p class="mut tiny">${FIN[l.cur].n}، ${SHEEN[l.sheen]} · ${l.custom?'مقاس خاص ':''}${l.W}×${l.D}×${l.H} سم</p><input class="lnote" data-note="${i}" maxlength="500" placeholder="تخصيص إضافي أو ملاحظة على القطعة (اختياري)" value="${esc(l.note||'')}"><div class="qty sm"><button data-q="${i}" data-d="-1" aria-label="أقل">−</button><output>${l.q}</output><button data-q="${i}" data-d="1" aria-label="أكثر">+</button></div></div><div class="lp"><b>${fmt(l.unit*l.q)}</b> ر.س<button class="x" data-rm="${i}">حذف</button></div></div>`}).join('')}</div>
 <div class="sum"><p><span>المجموع</span><b>${fmt(T.sub)} ر.س</b></p>${T.disc?`<p class="ok"><span>خصم الطقم 10%</span><b>−${fmt(T.disc)} ر.س</b></p>`:''}${T.ad?`<p class="ok"><span>خصم لفترة محدودة ${AUTO}%</span><b>−${fmt(T.ad)} ر.س</b></p>`:''}<p class="tot"><span>الإجمالي</span><b>${fmt(T.tot)} ر.س</b></p><p class="mut tiny">أو 4 دفعات × ${fmt(T.tot/4)} ر.س مع تابي أو تمارا. التوصيل والتركيب يتحدد حسب مدينتك.</p>
 <p class="pnote">بإرسال الطلب توافق على <a href="#policy">سياسة التصنيع والتوصيل</a> (30 إلى 50 يومًا) وعلى عدم إمكانية الإلغاء أو الاسترداد بعد تأكيد الطلب.</p>${API?'<a class="btn solid wide" href="#checkout">إتمام الطلب</a>':`<a class="btn solid wide" target="_blank" rel="noopener" href="https://wa.me/${waNum()}?text=${encodeURIComponent('طلب جديد من متجر منجرة\n'+CART.map(l=>`- ${BY[l.sku].n} (${l.sku}) × ${l.q} — ${FIN[l.cur].n}، ${SHEEN[l.sheen]} — ${l.W}×${l.D}×${l.H} سم — ${fmt(l.unit*l.q)} ر.س${l.note?`\n  ملاحظة: ${l.note}`:''}`).join('\n')+`\nالإجمالي: ${fmt(T.tot)} ر.س`)}">أرسل الطلب على واتساب</a>`}<button class="btn wide" id="clr">تفريغ السلة</button></div></div>`
 :`<div class="empty"><p>السلة فاضية.</p><a class="btn solid" href="#shop">تصفح القطع</a></div>`}</section>`;
 main().oninput=e=>{const n=e.target.closest('[data-note]');if(n){CART[+n.dataset.note].note=n.value.slice(0,500);try{localStorage.setItem('mj-cart',JSON.stringify(CART))}catch(x){}}};
 main().onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.q){const l=CART[+b.dataset.q];l.q=Math.max(1,l.q+ +b.dataset.d)}else if(b.dataset.rm)CART.splice(+b.dataset.rm,1);else if(b.id==='clr')CART=[];else return;save();viewCart()}}

/* ---------- geometry: faces -> triangles ---------- */
function newell(p){let x=0,y=0,z=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];x+=(a[1]-b[1])*(a[2]+b[2]);y+=(a[2]-b[2])*(a[0]+b[0]);z+=(a[0]-b[0])*(a[1]+b[1])}const l=Math.hypot(x,y,z);return l<1e-9?null:[x/l,y/l,z/l]}
function tri(poly,n){const N=poly.length;if(N===3)return[[0,1,2]];const ax=Math.abs(n[0]),ay=Math.abs(n[1]),az=Math.abs(n[2]);const[u,v]=ax>=ay&&ax>=az?[1,2]:ay>=az?[0,2]:[0,1];
 const p=poly.map(q=>[q[u],q[v]]);let A=0;for(let i=0;i<N;i++){const a=p[i],b=p[(i+1)%N];A+=a[0]*b[1]-b[0]*a[1]}const s=A>0?1:-1,cr=(a,b,c)=>((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))*s;
 const idx=[...Array(N).keys()],out=[];let g=0;
 while(idx.length>3&&g++<N*N){let hit=false;for(let i=0;i<idx.length;i++){const L=idx.length,i0=idx[(i+L-1)%L],i1=idx[i],i2=idx[(i+1)%L],a=p[i0],b=p[i1],c=p[i2];if(cr(a,b,c)<=1e-9)continue;
   let ok=true;for(const j of idx){if(j===i0||j===i1||j===i2)continue;const q=p[j];if(cr(a,b,q)>=0&&cr(b,c,q)>=0&&cr(c,a,q)>=0){ok=false;break}}
   if(ok){out.push([i0,i1,i2]);idx.splice(i,1);hit=true;break}}if(!hit)break}
 for(let i=1;i<idx.length-1;i++)out.push([idx[0],idx[i],idx[i+1]]);return out}
function groups(F){const G=new Map();for(const fc of F){const n=newell(fc.p);if(!n)continue;const key=fc.c+'|'+fc.k;let g=G.get(key);if(!g)G.set(key,g={c:fc.c,k:fc.k,pos:[],nor:[]});
  for(const t of tri(fc.p,n))for(const i of t){g.pos.push(...fc.p[i]);g.nor.push(...n)}}return[...G.values()]}
const MP={wood:{r:.66,m:0},fab:{r:.95,m:0},marble:{r:.3,m:0},metal:{r:.32,m:.6},mirror:{r:.05,m:.2},glass:{r:.05,m:0,o:.3},glaze:{r:.28,m:0},cane:{r:.85,m:0}};
const faces=it=>withStyle(it,()=>{const F=[],[,W,D,H]=dims(it);B[it.cat](F,it.p,W,D,H,FIN[it.cur]);return F});

/* ---------- 3D viewer (three.js) ---------- */
const V3=(()=>{let ren,scene,cam,L,ground,host,grp,dimG,yaw=-.55,pitch=.28,dist=1,ext=100,ty=60,auto=true,raf=0,showD=false,bb=null,cur=null,dirty=true;
 function init(){if(ren)return true;if(!window.THREE)return false;
  ren=new THREE.WebGLRenderer({antialias:true,alpha:true});ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1));ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.1;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(30,1,1,6000);
  L={hemi:new THREE.HemisphereLight(0xffffff,0x9a8670,.65),key:new THREE.DirectionalLight(0xffffff,1.1),fill:new THREE.DirectionalLight(0xffffff,.4),amb:new THREE.AmbientLight(0xffffff,.1)};
  L.key.castShadow=true;L.key.shadow.mapSize.set(2048,2048);L.key.shadow.bias=-.0004;L.key.shadow.normalBias=.6;scene.add(L.hemi,L.key,L.key.target,L.fill,L.amb);
  ground=new THREE.Mesh(new THREE.PlaneGeometry(4000,4000),new THREE.ShadowMaterial({opacity:.17}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const cv=ren.domElement,pts=new Map();let pd=0;cv.style.touchAction='none';
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(auto)toggleAuto(false)});
  cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const[px,py]=pts.get(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);
   if(pts.size===1){yaw-=(e.clientX-px)*.008;pitch=Math.max(-.1,Math.min(1.45,pitch+(e.clientY-py)*.006))}else if(pts.size===2){const[a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)dist=Math.max(.4,Math.min(2.2,dist*pd/d));pd=d}dirty=true});
  const up=e=>{pts.delete(e.pointerId);pd=0};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();dist=Math.max(.4,Math.min(2.2,dist*(1+e.deltaY*.001)));dirty=true},{passive:false});
  new ResizeObserver(()=>{dirty=true}).observe(cv);light();return true}
 function toggleAuto(v){auto=v;const b=$('#vv [data-v=auto]');if(b)b.classList.toggle('on',v)}
 function mount(el){if(!init())return false;host=el;el.appendChild(ren.domElement);yaw=-.55;pitch=.28;dist=1;toggleAuto(true);light();cancelAnimationFrame(raf);loop();return true}
 function stop(){cancelAnimationFrame(raf);host=null}
 function light(){if(!ren)return;const c=new THREE.Color(LIGHTS[LIGHT].c).convertSRGBToLinear();['hemi','key','fill','amb'].forEach(k=>L[k].color.copy(c));dirty=true}
 function build(it){if(!ren)return;cur=it;if(grp){scene.remove(grp);grp.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}
  grp=new THREE.Group();const box=new THREE.Box3();
  for(const g of groups(faces(it))){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(g.pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(g.nor,3));
   const mp=MP[g.k]||MP.wood,mat=new THREE.MeshStandardMaterial({color:new THREE.Color(g.c).convertSRGBToLinear(),roughness:mp.r,metalness:mp.m,side:THREE.DoubleSide,transparent:!!mp.o,opacity:mp.o||1,depthWrite:!mp.o});
   const m=new THREE.Mesh(geo,mat);m.castShadow=!mp.o;m.receiveShadow=!mp.o&&g.k!=='mirror';grp.add(m);geo.computeBoundingBox();box.union(geo.boundingBox)}
  scene.add(grp);bb=box;const s=box.getSize(new THREE.Vector3());ext=Math.max(Math.hypot(s.x,s.y,s.z)*.55,40);ty=s.y/2;
  const k=L.key;k.position.set(-.45*ext*3,.95*ext*3,.6*ext*3);k.target.position.set(0,ty*.6,0);const sc=k.shadow.camera;sc.left=sc.bottom=-ext*1.6;sc.right=sc.top=ext*1.6;sc.near=1;sc.far=ext*8;sc.updateProjectionMatrix();
  L.fill.position.set(ext*2,ext,ext*1.2);dimsBuild();dirty=true}
 function label(t){const c=document.createElement('canvas');c.width=320;c.height=110;const x=c.getContext('2d');x.fillStyle='rgba(251,247,241,.95)';x.strokeStyle='#3B2414';x.lineWidth=4;
  x.beginPath();x.roundRect?x.roundRect(6,10,308,90,45):x.rect(6,10,308,90);x.fill();x.stroke();x.fillStyle='#3B2414';x.font='600 54px Mada, Tahoma, sans-serif';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText(t,160,58);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));sp.renderOrder=10;sp.scale.set(ext*.32,ext*.11,1);return sp}
 function dimsBuild(){if(dimG){scene.remove(dimG);dimG=null}if(!showD||!bb||!cur)return;const[,W,D,H]=dims(cur),a=bb.min,b=bb.max,o=ext*.08;dimG=new THREE.Group();
  const mat=new THREE.LineBasicMaterial({color:0x3B2414,depthTest:false});const ln=(...p)=>{const g=new THREE.BufferGeometry().setFromPoints(p.map(q=>new THREE.Vector3(...q)));const l=new THREE.Line(g,mat);l.renderOrder=9;dimG.add(l)};
  const z=b.z+o,x=b.x+o;ln([a.x,.5,z],[b.x,.5,z]);ln([a.x,.5,z-o*.4],[a.x,.5,z+o*.4]);ln([b.x,.5,z-o*.4],[b.x,.5,z+o*.4]);
  ln([x,0,b.z],[x,b.y,b.z]);ln([x-o*.4,b.y,b.z],[x+o*.4,b.y,b.z]);ln([x,.5,a.z],[x,.5,b.z]);
  const s1=label(`${cur.cat==='sideset'?'القطعة ':''}${W} سم`);s1.position.set((a.x+b.x)/2,ext*.07,z+o);dimG.add(s1);
  const s2=label(`${H} سم`);s2.position.set(x+o*1.6,b.y/2,b.z);dimG.add(s2);const s3=label(`${D} سم`);s3.position.set(x+o*1.6,ext*.07,(a.z+b.z)/2);dimG.add(s3);scene.add(dimG);dirty=true}
 function loop(){raf=requestAnimationFrame(loop);if(!host)return;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  const cv=ren.domElement;if(cv.width!==Math.round(w*ren.getPixelRatio())||cv.height!==Math.round(h*ren.getPixelRatio())){ren.setSize(w,h,false);cv.style.width=w+'px';cv.style.height=h+'px';cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true}
  if(auto){yaw+=.0035;dirty=true}if(!dirty)return;dirty=false;
  const d=ext*2.9*dist*(cam.aspect<1?1.35:1),cp=Math.cos(pitch);cam.position.set(d*cp*Math.sin(yaw),ty+d*Math.sin(pitch),d*cp*Math.cos(yaw));cam.lookAt(0,ty,0);ren.render(scene,cam)}
 function view(v){if(v==='auto'){toggleAuto(!auto);return}toggleAuto(false);const s={front:[0,.1],side:[-Math.PI/2,.1],top:[0,1.4],iso:[-.55,.28]}[v];if(s){yaw=s[0];pitch=s[1];dist=1;dirty=true}}
 return{mount,stop,build,light,view,auto:()=>auto,dims:()=>{showD=!showD;dimsBuild();dirty=true;return showD}}})();

/* ---------- GLB export + AR (model-viewer) ---------- */
function glb(it){const G=groups(faces(it)),views=[],acc=[],prims=[],mats=[],bins=[];let off=0;
 const lin=h=>[1,3,5].map(i=>{const c=parseInt(h.slice(i,i+2),16)/255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)});
 G.forEach((g,gi)=>{const pos=new Float32Array(g.pos.map(v=>v/100)),nor=new Float32Array(g.nor),n=pos.length/3,mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
  for(let i=0;i<pos.length;i++){const j=i%3;mn[j]=Math.min(mn[j],pos[i]);mx[j]=Math.max(mx[j],pos[i])}
  [pos,nor].forEach((a,ai)=>{views.push({buffer:0,byteOffset:off,byteLength:a.byteLength,target:34962});off+=a.byteLength;bins.push(a);acc.push(Object.assign({bufferView:views.length-1,componentType:5126,count:n,type:'VEC3'},ai?{}:{min:mn,max:mx}))});
  const mp=MP[g.k]||MP.wood;mats.push(Object.assign({pbrMetallicRoughness:{baseColorFactor:[...lin(g.c),mp.o||1],metallicFactor:mp.m,roughnessFactor:mp.r},doubleSided:true},mp.o?{alphaMode:'BLEND'}:{}));
  prims.push({attributes:{POSITION:gi*2,NORMAL:gi*2+1},material:gi})});
 const json={asset:{version:'2.0',generator:'Manjara'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name:it.sku}],meshes:[{primitives:prims}],materials:mats,accessors:acc,bufferViews:views,buffers:[{byteLength:off}]};
 let js=new TextEncoder().encode(JSON.stringify(json));const jl=Math.ceil(js.length/4)*4,bl=Math.ceil(off/4)*4,out=new Uint8Array(12+8+jl+8+bl),dv=new DataView(out.buffer);
 dv.setUint32(0,0x46546C67,true);dv.setUint32(4,2,true);dv.setUint32(8,out.length,true);dv.setUint32(12,jl,true);dv.setUint32(16,0x4E4F534A,true);out.fill(32,20,20+jl);out.set(js,20);
 dv.setUint32(20+jl,bl,true);dv.setUint32(24+jl,0x004E4942,true);let p=28+jl;bins.forEach(a=>{out.set(new Uint8Array(a.buffer),p);p+=a.byteLength});return out}
let mvLoad=null;
function AR(it){const note=(t)=>{const m=$('#vmsg');if(m){m.hidden=false;m.textContent=t;clearTimeout(AR.t);AR.t=setTimeout(()=>m.hidden=true,7000)}};
 note('نجهّز المجسم بمقاسه الحقيقي…');
 mvLoad=mvLoad||new Promise((ok,no)=>{if(customElements.get('model-viewer'))return ok();const s=document.createElement('script');s.type='module';s.src='https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js';s.onerror=no;document.head.appendChild(s);customElements.whenDefined('model-viewer').then(ok)});
 const fail=()=>note('التجربة في غرفتك تشتغل من جوالك على رابط المتجر الفعلي. داخل هذه المعاينة الكاميرا غير متاحة.');
 Promise.race([mvLoad,new Promise((_,no)=>setTimeout(no,9000))]).then(()=>{let mv=$('#mv');if(!mv){mv=document.createElement('model-viewer');mv.id='mv';mv.setAttribute('ar','');mv.setAttribute('ar-modes','webxr scene-viewer quick-look');mv.setAttribute('ar-scale','fixed');mv.style.cssText='position:fixed;width:2px;height:2px;opacity:0;pointer-events:none;bottom:0;left:0';document.body.appendChild(mv)}
  const url=URL.createObjectURL(new Blob([glb(it)],{type:'model/gltf-binary'}));mv.src=url;
  const t=setTimeout(fail,8000);mv.addEventListener('load',()=>{clearTimeout(t);if(mv.canActivateAR){mv.activateAR().catch(fail);$('#vmsg').hidden=true}else fail()},{once:true});mv.addEventListener('error',()=>{clearTimeout(t);fail()},{once:true})}).catch(fail)}

/* ---------- router & global events ---------- */
function route(){const h=location.hash.slice(1)||'home';V3.stop();main().onclick=null;
 if(h.startsWith('p-')&&BY[h.slice(2)])viewProduct(BY[h.slice(2)]);else if(h.startsWith('c-')&&CAT[h.slice(2)])viewShop(h.slice(2));else if(h==='shop')viewShop();else if(h==='s-classic'||h==='s-modern')viewShop(null,h.slice(2));else if(h==='cart')viewCart();else if(h==='checkout')viewCheckout();else if(h==='track'||h.startsWith('track-'))viewTrack(h.slice(6));else if(h.startsWith('policy'))viewPolicy(h==='policy-refund'?'refund':null);else viewHome();
 $$('.nav a').forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+h||(h.startsWith('policy')&&a.getAttribute('href')==='#policy')||(h.startsWith('c-')&&CAT[h.slice(2)]&&a.getAttribute('href')==='#s-'+CAT[h.slice(2)].st)));if(h!=='policy-refund')window.scrollTo(0,0)}
document.addEventListener('click',e=>{const lb=e.target.closest('[data-light]');if(lb){setLight(lb.dataset.light);return}
 const fb=e.target.closest('.card [data-fin]');if(fb){const c=fb.closest('.card'),it=BY[c.dataset.sku];it.cur=fb.dataset.fin;$('.img',c).outerHTML=img(it);$$('[data-fin]',c).forEach(x=>x.classList.toggle('on',x===fb))}});
$('#hdrLight').innerHTML=lightBtns();
try{const l=localStorage.getItem('mj-light');if(LIGHTS[l])LIGHT=l}catch(e){}
window.addEventListener('hashchange',route);setLight(LIGHT);badge();
if(new URLSearchParams(location.search).get('pay'))payReturn();else route();
apiReady.then(a=>{if(a)loadPromo();});
/* شريط الإعلان: نصه ورابطه ولونه من لوحة المنجرة */
async function loadPromo(){try{const r=await fetch('/api/settings',{cache:'no-store'});if(!r.ok)return;let{promo:p,auto:au}=await r.json();
 if(au&&au.pct>0&&new Date(au.until)>new Date()){AUTO=au.pct;const h=location.hash.slice(1);if(!/^(checkout|track)/.test(h))route();
  if(!(p&&p.on&&p.text))p={on:true,style:'red',text:`خصم ${au.pct}% على كل القطع لفترة محدودة، حتى ${new Date(au.until).toLocaleDateString('ar-SA-u-ca-gregory',{day:'numeric',month:'long'})}`,link:'#shop',linkText:'تسوّق الآن'}}
 if(!p||!p.on||!p.text||(p.until&&new Date(p.until+'T23:59:59')<new Date()))return;const k='mj-promo-x:'+p.text;try{if(sessionStorage.getItem(k))return}catch(e){}
 const el=$('#promo');el.className='promo '+(p.style||'gold');$('#promoT').textContent=p.text;const a=$('#promoA');
 if(p.link&&/^(#|https:\/\/)/.test(p.link)){a.href=p.link;a.textContent=p.linkText||'تسوّق الآن';a.hidden=false;if(p.link.startsWith('https://')){a.target='_blank';a.rel='noopener'}}
 $('#promoX').onclick=()=>{el.hidden=true;try{sessionStorage.setItem(k,'1')}catch(e){}};el.hidden=false}catch(e){}}
apiReady.then(a=>{$$('[data-api]').forEach(e=>e.hidden=!a);if(a){const h=location.hash.slice(1);if(/^(cart|checkout|track)/.test(h)&&!new URLSearchParams(location.search).get('pay'))route()}});
}
