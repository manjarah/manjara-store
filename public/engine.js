/* Manjara furniture engine: catalog, 2D drawings and 3D geometry (from the classic catalog) */
const FIN={
 walnut:{n:'جوزي',w:'#5d3824',d:'#3a2216',l:'#7b4c31',hw:'#c9a35b'},
 espresso:{n:'إسبريسو',w:'#3d2b22',d:'#20150f',l:'#544033',hw:'#c2a062'},
 oak:{n:'بلوط طبيعي',w:'#bb8c58',d:'#7f5a33',l:'#d6ae7b',hw:'#8c6a3a'},
 ivory:{n:'عاجي وذهبي',w:'#efe7d6',d:'#b9aa8c',l:'#fbf7ee',hw:'#c4a04a'},
 sage:{n:'أخضر زيتي',w:'#a4b096',d:'#6f7c63',l:'#c0cab3',hw:'#c4a04a'},
 white:{n:'أبيض كلاسيكي',w:'#f7f5f0',d:'#bdb6aa',l:'#ffffff',hw:'#b8954a'}
};
const FAB='#efe6d6',FABD='#c9b99d';
const f=n=>Math.round(n*10)/10;
const R=(x,y,w,h,fill,st,sw=1,rx=0)=>`<rect x="${f(x)}" y="${f(y)}" width="${f(Math.max(0,w))}" height="${f(Math.max(0,h))}" rx="${rx}" fill="${fill}" stroke="${st}" stroke-width="${sw}"/>`;
const L=(x1,y1,x2,y2,st,sw=1)=>`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${st}" stroke-width="${sw}"/>`;
const P=(d,fill,st,sw=1)=>`<path d="${d}" fill="${fill}" stroke="${st}" stroke-width="${sw}" stroke-linejoin="round"/>`;
const E=(cx,cy,rx,ry,fill,st,sw=1)=>`<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" stroke="${st}" stroke-width="${sw}"/>`;

function panel(x,y,w,h,c,inset=true){
  let s=R(x,y,w,h,c.w,c.d,1);
  if(inset&&w>12&&h>9){const m=Math.min(4,w*.1,h*.16);
    s+=R(x+m,y+m,w-2*m,h-2*m,'none',c.d,.7)+L(x+m+1,y+m+1.2,x+w-m-1,y+m+1.2,c.l,.8);}
  return s;}
function knob(cx,cy,c,r=2.3){return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${r}" fill="${c.hw}" stroke="#7d5f2a" stroke-width=".5"/><circle cx="${f(cx-r*.3)}" cy="${f(cy-r*.3)}" r="${f(r*.35)}" fill="#f5e6bd" opacity=".85"/>`}
function drawer(x,y,w,h,c){let s=panel(x,y,w,h,c);
  if(w>h*3&&w>42)s+=knob(x+w*.25,y+h/2,c)+knob(x+w*.75,y+h/2,c);else s+=knob(x+w/2,y+h/2,c);return s}
function archD(x,y,w,h,kind,a){ // closed path, bottom flat
  const yb=y+h; a=a||Math.min(h*.3,w*.35);
  if(kind==='round'){const r=w/2;return `M${f(x)} ${f(yb)}L${f(x)} ${f(y+r)}A${f(r)} ${f(r)} 0 0 1 ${f(x+w)} ${f(y+r)}L${f(x+w)} ${f(yb)}Z`}
  if(kind==='ogee'){return `M${f(x)} ${f(yb)}L${f(x)} ${f(y+a)}C${f(x+w*.14)} ${f(y+a)} ${f(x+w*.2)} ${f(y+a*.55)} ${f(x+w*.3)} ${f(y+a*.48)}C${f(x+w*.43)} ${f(y+a*.42)} ${f(x+w*.42)} ${f(y)} ${f(x+w/2)} ${f(y)}C${f(x+w*.58)} ${f(y)} ${f(x+w*.57)} ${f(y+a*.42)} ${f(x+w*.7)} ${f(y+a*.48)}C${f(x+w*.8)} ${f(y+a*.55)} ${f(x+w*.86)} ${f(y+a)} ${f(x+w)} ${f(y+a)}L${f(x+w)} ${f(yb)}Z`}
  if(kind==='bow'){return `M${f(x)} ${f(yb)}L${f(x)} ${f(y+a)}Q${f(x+w/2)} ${f(y-a*.6)} ${f(x+w)} ${f(y+a)}L${f(x+w)} ${f(yb)}Z`}
  if(kind==='scallop'){const n=3,sw=w/n;let d=`M${f(x)} ${f(yb)}L${f(x)} ${f(y+a)}`;
    for(let i=0;i<n;i++){const h2=i===1?0:a*.45;d+=`Q${f(x+sw*i+sw/2)} ${f(y+h2-a*.35)} ${f(x+sw*(i+1))} ${f(y+a)}`}
    return d+`L${f(x+w)} ${f(yb)}Z`}
  if(kind==='sideL'){return `M${f(x)} ${f(yb)}L${f(x)} ${f(y+a)}C${f(x)} ${f(y+a*.3)} ${f(x+w*.5)} ${f(y)} ${f(x+w)} ${f(y)}L${f(x+w)} ${f(yb)}Z`}
  if(kind==='sideR'){return `M${f(x)} ${f(yb)}L${f(x)} ${f(y)}C${f(x+w*.5)} ${f(y)} ${f(x+w)} ${f(y+a*.3)} ${f(x+w)} ${f(y+a)}L${f(x+w)} ${f(yb)}Z`}
  return `M${f(x)} ${f(yb)}L${f(x)} ${f(y)}L${f(x+w)} ${f(y)}L${f(x+w)} ${f(yb)}Z`;}
function glassStreaks(x,y,w,h){return L(x+w*.25,y+h*.35,x+w*.55,y+h*.18,'#fff',1.4)+L(x+w*.3,y+h*.45,x+w*.62,y+h*.27,'#fff',.8)}

/* ================= LEGS / FEET ================= */
function profile(cx,y,h,w,pr,c){let a=[],b=[];
  pr.forEach(([u,v])=>{a.push(`${f(cx-u*w)} ${f(y+v*h)}`);b.unshift(`${f(cx+u*w)} ${f(y+v*h)}`)});
  return P('M'+a.join('L')+'L'+b.join('L')+'Z',c.w,c.d,.9)}
function leg(cx,y,h,w,style,c,dir=1){
  if(h<=1)return'';
  if(style==='turned')return profile(cx,y,h,w,[[.5,0],[.5,.14],[.32,.17],[.42,.23],[.28,.29],[.23,.76],[.33,.8],[.35,.84],[.21,.88],[.17,1]],c);
  if(style==='tapered')return profile(cx,y,h,w,[[.5,0],[.5,.12],[.36,.15],[.2,1]],c);
  if(style==='fluted')return profile(cx,y,h,w,[[.5,0],[.5,.12],[.38,.15],[.36,.18],[.22,.94],[.26,.96],[.2,1]],c)+L(cx-w*.1,y+h*.22,cx-w*.06,y+h*.88,c.d,.5)+L(cx+w*.1,y+h*.22,cx+w*.06,y+h*.88,c.d,.5);
  if(style==='cabriole'){const m=(u,v)=>`${f(cx+u*w*dir)} ${f(y+v*h)}`;
    return P(`M${m(-.5,0)}L${m(.5,0)}C${m(.95,.22)} ${m(.18,.55)} ${m(.14,.86)}Q${m(.55,.92)} ${m(.48,1)}L${m(-.22,1)}C${m(-.16,.72)} ${m(-.08,.42)} ${m(-.5,.14)}Z`,c.w,c.d,.9)+`<circle cx="${f(cx+.15*w*dir)}" cy="${f(y+h*.1)}" r="${f(w*.12)}" fill="${c.hw}" opacity=".8"/>`}
  if(style==='bun')return E(cx,y+h/2,w*.62,h/2,c.w,c.d,.9)+L(cx-w*.5,y+h*.5,cx+w*.5,y+h*.5,c.l,.6);
  if(style==='bracket'){const m=(u,v)=>`${f(cx+u*w*dir)} ${f(y+v*h)}`;return P(`M${m(-1.2,0)}L${m(.5,0)}L${m(.5,1)}L${m(-.1,1)}Q${m(-.2,.35)} ${m(-1.2,.3)}Z`,c.w,c.d,.9)}
  if(style==='ball')return profile(cx,y,h,w,[[.5,0],[.5,.2],[.3,.25],[.25,.6],[.45,.8],[.3,1]],c);
  return R(cx-w/2,y,w,h,c.w,c.d,.9);}
function legs4(x,w,y,h,lw,style,c){ // visible front pair + hint of back pair
  return leg(x+lw/2,y,h,lw,style,c,-1)+leg(x+w-lw/2,y,h,lw,style,c,1)}
function crown(x,y,w,c,big=1){ // y = top of carcass, returns svg; crown above
  return R(x-3*big,y-3*big,w+6*big,3*big,c.w,c.d,.8)+R(x-6*big,y-6*big,w+12*big,3*big,c.l,c.d,.8)+R(x-8*big,y-8.5*big,w+16*big,2.5*big,c.w,c.d,.8)}
function base(x,y,w,c){return R(x-3,y,w+6,3,c.w,c.d,.8)}

/* ================= MIRROR ================= */
function mirror(o){const {cx,yt,yb,w,shape,c}=o;const h=yb-yt,x=cx-w/2,t=o.t||4,fr=o.frame||c.w;let s='';
  const pane=(d,bx,by,bw,bh)=>P(d,'url(#glass)',fr,t)+P(d,'none',c.d,.5)+glassStreaks(bx,by,bw,bh);
  if(shape==='trifold'){const g=3,sw=(w-2*g)*.28,mw=w-2*g-2*sw,drop=h*.1;
    s+=pane(archD(x,yt+drop,sw,h-drop,'ogee',h*.14),x,yt+drop,sw,h-drop);
    s+=pane(archD(x+sw+g,yt,mw,h,'ogee',h*.2),x+sw+g,yt,mw,h);
    s+=pane(archD(x+sw+mw+2*g,yt+drop,sw,h-drop,'ogee',h*.14),x+sw+mw+2*g,yt+drop,sw,h-drop);return s}
  if(shape==='trifoldRect'){const g=3,sw=(w-2*g)*.27,mw=w-2*g-2*sw,drop=h*.12;
    s+=pane(archD(x,yt+drop,sw,h-drop,'sideL',h*.12),x,yt+drop,sw,h-drop);
    s+=pane(archD(x+sw+g,yt,mw,h,'scallop',h*.12),x+sw+g,yt,mw,h);
    s+=pane(archD(x+sw+mw+2*g,yt+drop,sw,h-drop,'sideR',h*.12),x+sw+mw+2*g,yt+drop,sw,h-drop);return s}
  if(shape==='oval'){s+=E(cx,yt+h/2,w/2,h/2,'url(#glass)',fr,t+1)+E(cx,yt+h/2,w/2-t,h/2-t,'none',c.hw,.8)+glassStreaks(x,yt,w,h);
    s+=P(`M${f(cx-w*.22)} ${f(yt+2)}Q${f(cx-w*.1)} ${f(yt-12)} ${f(cx)} ${f(yt-6)}Q${f(cx+w*.1)} ${f(yt-12)} ${f(cx+w*.22)} ${f(yt+2)}Q${f(cx)} ${f(yt-3)} ${f(cx-w*.22)} ${f(yt+2)}Z`,c.hw,'#8a6a2e',.6)+`<circle cx="${f(cx)}" cy="${f(yt-6)}" r="3" fill="${c.hw}" stroke="#8a6a2e" stroke-width=".5"/>`;return s}
  if(shape==='round'){const r=Math.min(w,h)/2;s+=`<circle cx="${f(cx)}" cy="${f(yt+h/2)}" r="${f(r)}" fill="url(#glass)" stroke="${fr}" stroke-width="${t+1}"/>`+`<circle cx="${f(cx)}" cy="${f(yt+h/2)}" r="${f(r-t)}" fill="none" stroke="${c.d}" stroke-width=".6"/>`+glassStreaks(cx-r,yt+h/2-r,2*r,2*r);return s}
  if(shape==='sunburst'){const r=Math.min(w,h)/2*.62,cy=yt+h/2;let rays='';
    for(let i=0;i<36;i++){const a=i*Math.PI/18,R2=Math.min(w,h)/2*(i%2?.86:1);rays+=L(cx+Math.cos(a)*r,cy+Math.sin(a)*r,cx+Math.cos(a)*R2,cy+Math.sin(a)*R2,o.c.hw,i%2?1.6:2.4)}
    return rays+`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#glass)" stroke="${c.hw}" stroke-width="3"/>`+glassStreaks(cx-r,cy-r,2*r,2*r)}
  if(shape==='rectCrown'){s+=pane(archD(x,yt+8,w,h-8,'rect'),x,yt+8,w,h-8)+crown(x-2,yt+6,w+4,c,.8);
    s+=P(`M${f(cx-14)} ${f(yt-1)}Q${f(cx)} ${f(yt-14)} ${f(cx+14)} ${f(yt-1)}Z`,c.hw,'#8a6a2e',.5);return s}
  return pane(archD(x,yt,w,h,shape,h*.22),x,yt,w,h);}

/* ================= TABLE BODY (vanity / desk / console / coffee) ================= */
function table(o){const {x,w,yb,ht,c}=o;let s='';const topH=Math.max(3,Math.min(6,ht*.045)),yT=yb-ht,bT=yT+topH;
  const lw=o.lw||Math.max(6,Math.min(11,w*.045));
  if(o.ped&&o.ped!=='none'){const pw=w*(o.pedW||.28),legH=o.plinth?ht*.07:ht*(o.legF||.22),pB=yb-legH,pH=pB-bT,n=o.pedN||3;
    const peds=o.ped==='left'?[x+2]:[x+2,x+w-2-pw];
    const unit=pH/(n+.4);
    peds.forEach(px=>{let yy=bT;for(let i=0;i<n;i++){const hh=i===n-1?unit*1.4:unit;s+=drawer(px,yy,pw,hh,c);yy+=hh}
      if(o.plinth)s+=R(px-1,pB,pw+2,legH,c.d,c.d,.8)+leg(px+5,yb-2,2,8,'bun',c)+leg(px+pw-5,yb-2,2,8,'bun',c);
      else s+=leg(px+lw/2+1,pB,legH,lw,o.leg,c,-1)+leg(px+pw-lw/2-1,pB,legH,lw,o.leg,c,1);});
    const cx0=peds[0]+pw,cx1=o.ped==='left'?x+w-2:peds[1];
    s+=drawer(cx0,bT,cx1-cx0,unit,c);
    if(o.ped==='left'){s+=R(cx1-lw,bT,lw,unit,c.w,c.d,.8)+leg(cx1-lw/2,bT+unit,yb-bT-unit,lw,o.leg,c,1)}
  }else if(o.bureau){const legH=ht*(o.legF||.25),cB=yb-legH,slH=(cB-bT)*.38;
    s+=P(`M${f(x+2)} ${f(bT+slH)}L${f(x+2)} ${f(bT)}L${f(x+w-2)} ${f(bT)}L${f(x+w-2)} ${f(bT+slH)}Z`,c.l,c.d,1)+R(x+8,bT+5,w-16,slH-10,'none',c.d,.7)+knob(x+w/2,bT+slH/2,c,2.6);
    const n=3,u=(cB-bT-slH)/n;for(let i=0;i<n;i++)s+=drawer(x+2,bT+slH+u*i,w-4,u,c);
    s+=legs4(x+4,w-8,cB,legH,lw,o.leg,c);
  }else{const aH=ht*(o.apronF||.17),n=o.apronN||1,lx=x+(o.inset||3),lw2=w-2*(o.inset||3);
    s+=R(lx,bT,lw,aH,c.w,c.d,.8)+R(lx+lw2-lw,bT,lw,aH,c.w,c.d,.8);
    const dw=(lw2-2*lw)/n;for(let i=0;i<n;i++)s+=o.apronN?drawer(lx+lw+dw*i,bT,dw,aH,c):panel(lx+lw+dw*i,bT,dw,aH,c);
    if(o.shelf)s+=R(lx+lw*.3,yb-ht*.22,lw2-lw*.6,Math.max(3,ht*.04),c.l,c.d,.8);
    s+=leg(lx+lw/2,bT+aH,yb-bT-aH,lw,o.leg,c,-1)+leg(lx+lw2-lw/2,bT+aH,yb-bT-aH,lw,o.leg,c,1);
    if(o.midLegs){s+=leg(lx+lw2*.33,bT+aH,yb-bT-aH,lw*.85,o.leg,c,1)+leg(lx+lw2*.67,bT+aH,yb-bT-aH,lw*.85,o.leg,c,-1)}
    if(o.apron==='scallop')s+=P(`M${f(lx+lw)} ${f(bT+aH)}Q${f(x+w/2)} ${f(bT+aH*1.7)} ${f(lx+lw2-lw)} ${f(bT+aH)}Z`,c.w,c.d,.8);
  }
  s+=R(x-3,yT,w+6,topH,o.top==='marble'?'url(#marble)':c.l,c.d,1);
  if(o.top==='marble')s+=L(x+w*.2,yT+topH*.5,x+w*.45,yT+topH*.3,'#cdbfae',.5);
  return s;}
function pedestalTable(o){const {cx,yb,ht,w,c}=o;const topH=Math.max(3,ht*.06),yT=yb-ht;let s='';
  const cw=Math.max(8,w*.1);s+=profile(cx,yT+topH,ht*.72,cw*2,[[.25,0],[.4,.06],[.2,.12],[.18,.6],[.32,.75],[.22,.88],[.5,1]],c);
  s+=P(`M${f(cx-w*.32)} ${f(yb)}Q${f(cx-w*.18)} ${f(yb-ht*.22)} ${f(cx-cw*.6)} ${f(yb-ht*.3)}L${f(cx+cw*.6)} ${f(yb-ht*.3)}Q${f(cx+w*.18)} ${f(yb-ht*.22)} ${f(cx+w*.32)} ${f(yb)}L${f(cx+w*.24)} ${f(yb)}Q${f(cx+w*.1)} ${f(yb-ht*.13)} ${f(cx)} ${f(yb-ht*.13)}Q${f(cx-w*.1)} ${f(yb-ht*.13)} ${f(cx-w*.24)} ${f(yb)}Z`,c.w,c.d,.9);
  s+=R(cx-w/2,yT,w,topH,o.top==='marble'?'url(#marble)':c.l,c.d,1)+R(cx-w/2+3,yT+topH,w-6,topH*.7,c.w,c.d,.7);return s}

/* ================= CASE PIECES ================= */
function doorPanel(x,y,w,h,c,o={}){let s=R(x,y,w,h,c.w,c.d,1);const m=Math.min(6,w*.13,h*.08),ix=x+m,iy=y+m,iw=w-2*m,ih=h-2*m;
  if(o.mirror)s+=P(archD(ix,iy,iw,ih,o.arch||'rect',iw*.35),'url(#glass)',c.d,.7)+glassStreaks(ix,iy,iw,ih);
  else if(o.cane)s+=P(archD(ix,iy,iw,ih,o.arch||'rect',iw*.35),'url(#cane)',c.d,.8);
  else if(o.glass)s+=P(archD(ix,iy,iw,ih,o.arch||'rect',iw*.4),'rgba(225,235,238,.45)',c.d,.8)+mullions(ix,iy,iw,ih,c,o.arch);
  else if(o.open)s+=R(ix,iy,iw,ih,'#2a1c14',c.d,.6);
  else{const d=archD(ix,iy,iw,ih,o.arch||'rect',iw*.38);s+=P(d,c.w,c.d,.8);
    s+=P(archD(ix+3,iy+3,iw-6,ih-6,o.arch||'rect',(iw-6)*.38),'none',c.l,.6);}
  if(o.knob!=='none'){const kx=o.knob==='l'?x+w-4.5:x+4.5;s+=knob(kx,y+h*.5,c,2)}
  return s}
function mullions(x,y,w,h,c,arch){let s='';const st=c.w;
  s+=L(x+w/2,y+(arch?w*.2:0),x+w/2,y+h,st,1.6);
  for(let i=1;i<4;i++)s+=L(x,y+h*i/4,x+w,y+h*i/4,st,1.6);return s}
function interior(x,y,w,h,c,kind){ // shelves + objects inside glass
  let s=R(x,y,w,h,'#f4efe7','none');const n=4,u=h/n;
  for(let i=1;i<=n;i++){const yy=y+u*i;s+=R(x,yy-2,w,2,c.l,c.d,.4);
    const k=(i+kind)%3;const cnt=Math.max(1,Math.floor(w/22));
    for(let j=0;j<cnt;j++){const ox=x+w*(j+.5)/cnt;
      if(k===0)s+=`<circle cx="${f(ox)}" cy="${f(yy-2-Math.min(9,u*.35))}" r="${f(Math.min(9,u*.35))}" fill="#fff" stroke="#9fb3bd" stroke-width=".8"/><circle cx="${f(ox)}" cy="${f(yy-2-Math.min(9,u*.35))}" r="${f(Math.min(5,u*.2))}" fill="none" stroke="#9fb3bd" stroke-width=".5"/>`;
      else if(k===1)s+=P(`M${f(ox-4)} ${f(yy-2)}Q${f(ox-7)} ${f(yy-u*.4)} ${f(ox-2)} ${f(yy-u*.55)}L${f(ox+2)} ${f(yy-u*.55)}Q${f(ox+7)} ${f(yy-u*.4)} ${f(ox+4)} ${f(yy-2)}Z`,j%2?'#d9c7a3':'#e9eef0','#a59275',.6);
      else s+=R(ox-5,yy-2-u*.45,3,u*.45,'#8c5a3c','#5b3a26',.4)+R(ox-2,yy-2-u*.5,3,u*.5,'#7d8f78','#566451',.4)+R(ox+1,yy-2-u*.42,3,u*.42,'#c9a35b','#8a6a2e',.4);}}
  return s}

/* ================= CATEGORY RENDERERS ================= */
const G=300,CX=200;
const DRAW={
 vanity(p,W,D,H,k,c){const w=W*k,x=CX-w/2,th=78*k;let s=table({x,w,yb:G,ht:th,c,...p.t});
   s=mirror({cx:CX,yt:G-H*k,yb:G-th-1,w:w*(p.mw||.78),shape:p.mirror,c,frame:p.frame==='gold'?c.hw:c.w})+s;return s},
 console(p,W,D,H,k,c){const w=W*k,x=CX-w/2,th=82*k;const mh=(H-82-12)*k;
   return mirror({cx:CX,yt:G-H*k,yb:G-H*k+mh,w:Math.min(w*(p.mw||.8),p.mirror==='sunburst'||p.mirror==='round'?mh:9e9),shape:p.mirror,c,frame:p.frame==='gold'?c.hw:c.w,t:5})+table({x,w,yb:G,ht:th,c,...p.t})},
 coffee(p,W,D,H,k,c){const w=W*k;if(p.round)return pedestalTable({cx:CX,yb:G,ht:H*k,w,c,top:p.t.top});return table({x:CX-w/2,w,yb:G,ht:H*k,c,...p.t})},
 sideset(p,W,D,H,k,c){const w=W*k,gap=14;let s='';
   const w2=p.nest?w*.78:w,h2=p.nest?H*k*.88:H*k;
   const x1=CX-(w+w2+gap)/2;
   const one=(x,ww,hh)=>p.round?pedestalTable({cx:x+ww/2,yb:G,ht:hh,w:ww,c,top:p.t.top}):table({x,w:ww,yb:G,ht:hh,c,...p.t,lw:Math.max(5,ww*.08)});
   if(p.nest)return one(x1+w*.62,w2,h2)+one(x1,w,H*k);
   return one(x1,w,H*k)+one(x1+w+gap,w2,h2)},
 bed(p,W,D,H,k,c){const w=W*k,x=CX-w/2,yH=G-H*k,mt=G-58*k,rail=G-30*k;let s='';const fab=p.fabric||FAB,fd=p.fabricD||FABD;
   if(p.hb==='tufted'){s+=R(x,yH,w,mt-yH+10,fab,fd,1.2,14)+R(x+5,yH+5,w-10,mt-yH,fab,fd,.6,10);
     const cols=Math.round(w/16),rows=Math.max(2,Math.round((mt-yH)/16));for(let i=1;i<cols;i++)for(let j=1;j<rows;j++)s+=`<circle cx="${f(x+i*w/cols+(j%2?w/cols/2:0))}" cy="${f(yH+j*(mt-yH)/rows)}" r="1.1" fill="${fd}"/>`;}
   else if(p.hb==='carved'){s+=P(archD(x,yH,w,mt-yH+10,'ogee',(mt-yH)*.3),c.w,c.d,1.2);
     const n=3,pw=(w-24)/n;for(let i=0;i<n;i++)s+=P(archD(x+12+i*pw+3,yH+(i===1?14:24),pw-6,mt-yH-(i===1?20:30),'round'),c.w,c.l,.9)+P(archD(x+12+i*pw+6,yH+(i===1?17:27),pw-12,mt-yH-(i===1?26:36),'round'),'none',c.d,.6);
     s+=P(`M${f(CX-16)} ${f(yH+3)}Q${f(CX)} ${f(yH-10)} ${f(CX+16)} ${f(yH+3)}Q${f(CX)} ${f(yH-2)} ${f(CX-16)} ${f(yH+3)}Z`,c.hw,'#8a6a2e',.5);}
   else if(p.hb==='sleigh'){s+=P(`M${f(x)} ${f(mt+10)}L${f(x)} ${f(yH+14)}Q${f(x)} ${f(yH)} ${f(x+14)} ${f(yH+2)}Q${f(CX)} ${f(yH+16)} ${f(x+w-14)} ${f(yH+2)}Q${f(x+w)} ${f(yH)} ${f(x+w)} ${f(yH+14)}L${f(x+w)} ${f(mt+10)}Z`,c.w,c.d,1.2)+R(x+14,yH+22,w-28,mt-yH-24,'none',c.d,.7)+E(x+6,yH+10,6,6,c.l,c.d,.8)+E(x+w-6,yH+10,6,6,c.l,c.d,.8);}
   else if(p.hb==='poster'){const ph=G-H*k;s+=R(x+8,G-128*k,w-16,128*k-58*k+10,c.w,c.d,1)+R(x+16,G-120*k,w-32,(120-62)*k,'none',c.d,.7);
     s+=R(x-2,ph+6,w+4,5,c.l,c.d,.8)+R(x-4,ph+1,w+8,5,c.w,c.d,.8);}
   else if(p.hb==='cane'){s+=P(archD(x,yH,w,mt-yH+10,'bow',(mt-yH)*.25),c.w,c.d,1.2)+P(archD(x+10,yH+12,w-20,mt-yH-12,'bow',(mt-yH)*.22),'url(#cane)',c.d,.8);}
   // pillows
   const pn=W>150?2:1;for(let i=0;i<pn;i++){const pw=(w-30)/pn;s+=R(x+15+i*pw+3,mt-20,pw-6,24,'#fbf8f2','#d9cfbe',.8,10)}
   if(W>150)s+=R(CX-16,mt-14,32,18,p.fabric||'#e3d3b5','#c2ae8a',.8,8);
   // duvet
   s+=R(x+6,mt,w-12,rail-mt+12,'#f8f4ec','#d9cfbe',1,4)+R(x+6,mt+12,w-12,14,p.throwC||'#d8c3a0','#bda57f',.6)+L(x+30,mt+30,x+40,rail+8,'#e6ddcd',.8)+L(x+w-30,mt+30,x+w-40,rail+8,'#e6ddcd',.8);
   // footboard / rail
   if(p.foot){const fy=G-44*k;
     if(p.hb==='sleigh')s+=P(`M${f(x)} ${f(G-10*k)}L${f(x)} ${f(fy)}Q${f(CX)} ${f(fy+10)} ${f(x+w)} ${f(fy)}L${f(x+w)} ${f(G-10*k)}Z`,c.w,c.d,1.2)+R(x+12,fy+10,w-24,G-10*k-fy-16,'none',c.d,.7);
     else s+=R(x,fy,w,G-10*k-fy,c.w,c.d,1.2)+R(x+10,fy+6,w-20,G-10*k-fy-12,'none',c.d,.7)+L(x+10,fy+8,x+w-10,fy+8,c.l,.7);
     s+=leg(x+6,G-10*k,10*k,11,'bun',c)+leg(x+w-6,G-10*k,10*k,11,'bun',c);}
   else{s+=R(x,rail,w,12*k,p.hb==='tufted'?fab:c.w,p.hb==='tufted'?fd:c.d,1,2)+legs4(x+4,w-8,rail+12*k,G-rail-12*k,8,p.leg||'tapered',c);}
   if(p.hb==='poster'){const pw=9;[x-pw/2+2,x+w-pw/2-2].forEach(px=>{s+=profile(px+pw/2,G-H*k+6,H*k-6,pw,[[.35,0],[.35,.6],[.5,.62],[.32,.66],[.38,.9],[.5,.92],[.5,1]],c)+E(px+pw/2,G-H*k+2,4,5,c.hw,'#8a6a2e',.5)})}
   return s},
 wardrobe(p,W,D,H,k,c){const w=W*k,x=CX-w/2,fH=(p.feet==='plinth'?6:10)*k,cT=G-H*k+8*k,cB=G-fH;let s='';
   const n=W<=110?2:W<=165?3:W<=215?4:5;let dB=cB;
   if(p.drawers){const dh=(cB-cT)*.2;dB=cB-dh;s+=drawer(x,dB,w/2,dh,c)+drawer(x+w/2,dB,w/2,dh,c)}
   const dw=w/n;
   for(let i=0;i<n;i++){const mid=(n%2===1&&i===(n-1)/2)||(n%2===0&&(i===n/2-1||i===n/2));
     const kn=n===3&&i===1?'l':(i%2===0?'l':'r');
     s+=doorPanel(x+i*dw,cT,dw,dB-cT,c,{mirror:p.mirror&&mid,cane:p.cane,arch:p.arch,knob:kn});}
   if(p.pilaster)for(let i=0;i<=n;i+=(n%2?n:2)){const px=x+i*dw;s+=R(px-3,cT,6,dB-cT,c.l,c.d,.8)+L(px,cT+6,px,dB-6,c.d,.5)}
   s+=crown(x,cT,w,c,1.1);
   if(p.pediment)s+=P(`M${f(CX-w*.3)} ${f(cT-9)}Q${f(CX)} ${f(cT-30)} ${f(CX+w*.3)} ${f(cT-9)}Z`,c.w,c.d,1)+`<circle cx="${f(CX)}" cy="${f(cT-16)}" r="3.5" fill="${c.hw}"/>`;
   if(p.feet==='plinth')s+=R(x-3,cB,w+6,fH,c.w,c.d,1)+L(x-3,cB+2,x+w+3,cB+2,c.l,.7);
   else{s+=base(x,cB,w,c);s+=leg(x+7,cB+3,fH-3,14,p.feet,c,-1)+leg(x+w-7,cB+3,fH-3,14,p.feet,c,1);if(W>160)s+=leg(CX,cB+3,fH-3,12,p.feet==='cabriole'?'bun':p.feet,c)}
   return s},
 desk(p,W,D,H,k,c){const w=W*k,x=CX-w/2;let s='';
   if(p.gallery){const gw=w*.72,gh=24*k,gx=CX-gw/2,gy=G-H*k-gh+1;const n=5,u=gw/n;
     for(let i=0;i<n;i++)s+=i===2?doorPanel(gx+u*i,gy,u,gh,c,{open:true,knob:'none'}):drawer(gx+u*i,gy,u,gh,c);s+=R(gx-2,gy-3,gw+4,3,c.l,c.d,.8);}
   return s+table({x,w,yb:G,ht:H*k,c,...p.t})},
 display(p,W,D,H,k,c){const w=W*k,x=CX-w/2,fH=10*k,cT=G-H*k+(p.arch?0:8*k),cB=G-fH;let s='';
   const n=W<=60?1:W<=125?2:3,dw=w/n;let gB=cB;
   if(p.lower){const lh=(cB-cT)*.36;gB=cB-lh;for(let i=0;i<n;i++)s+=doorPanel(x+i*dw,gB+4,dw,lh-4,c,{knob:i%2?'r':'l'});s+=R(x-4,gB,w+8,4,c.l,c.d,.8)}
   if(p.arch){s+=P(archD(x,cT,w,gB-cT,'round'),c.w,c.d,1.2);const ix=x+6,iw=w-12;
     s+=interior(ix,cT+w*.25,iw,gB-cT-w*.25-6,c,p.v);s+=P(archD(ix,cT+6,iw,gB-cT-12,'round'),'rgba(225,235,238,.4)',c.d,.9);
     for(let i=1;i<n;i++)s+=L(x+i*dw,cT+w*.12,x+i*dw,gB-6,c.w,3);for(let j=1;j<4;j++)s+=L(ix,cT+w*.3+j*(gB-cT-w*.3)/4,ix+iw,cT+w*.3+j*(gB-cT-w*.3)/4,c.w,1.5);
     s+=`<circle cx="${f(CX)}" cy="${f(cT+w*.25)}" r="${f(w*.12)}" fill="none" stroke="${c.w}" stroke-width="1.5"/>`;}
   else{for(let i=0;i<n;i++){const gx=x+i*dw;s+=R(gx,cT,dw,gB-cT,c.w,c.d,1);s+=interior(gx+5,cT+5,dw-10,gB-cT-10,c,p.v+i);
       s+=P(archD(gx+5,cT+5,dw-10,gB-cT-10,p.doorArch||'rect',(dw-10)*.4),'rgba(225,235,238,.42)',c.d,.8);
       if(p.lattice)for(let j=1;j<5;j++)s+=L(gx+5,cT+5+j*(gB-cT-10)/5,gx+dw-5,cT+5+j*(gB-cT-10)/5,c.w,1.4);
       s+=knob(i%2?gx+4.5:gx+dw-4.5,cT+(gB-cT)*.55,c,2)}
     s+=crown(x,cT,w,c,1);if(p.pediment)s+=P(`M${f(x-6)} ${f(cT-8)}L${f(CX)} ${f(cT-24)}L${f(x+w+6)} ${f(cT-8)}Z`,c.w,c.d,1)+P(`M${f(x+8)} ${f(cT-10)}L${f(CX)} ${f(cT-19)}L${f(x+w-8)} ${f(cT-10)}Z`,'none',c.l,.7);}
   s+=base(x,cB,w,c);s+=leg(x+7,cB+3,fH-3,14,p.feet||'bun',c,-1)+leg(x+w-7,cB+3,fH-3,14,p.feet||'bun',c,1);
   if(p.arch)s+=`<circle cx="${f(CX)}" cy="${f(cT-3)}" r="4" fill="${c.hw}"/>`;
   return s},
 tv(p,W,D,H,k,c){const w=W*k,x=CX-w/2,fH=(p.legH||14)*k,cT=G-H*k+3,cB=G-fH;let s='';
   let lay=p.layout;const tot=lay.reduce((a,b)=>a+b[1],0);let xx=x;
   lay.forEach(([t,fr])=>{const ww=w*fr/tot;
     if(t==='door')s+=doorPanel(xx,cT,ww,cB-cT,c,{arch:p.arch,cane:p.cane,knob:xx<CX?'l':'r'});
     else if(t==='glass'){s+=R(xx,cT,ww,cB-cT,c.w,c.d,1)+interior(xx+5,cT+5,ww-10,cB-cT-10,c,1);s+=R(xx+5,cT+5,ww-10,cB-cT-10,'rgba(225,235,238,.42)',c.d,.8)+knob(xx+ww-4.5,cT+(cB-cT)/2,c,2)}
     else if(t==='drawers'){const n=p.dn||2,u=(cB-cT)/n;for(let i=0;i<n;i++)s+=drawer(xx,cT+u*i,ww,u,c)}
     else if(t==='open'){s+=R(xx,cT,ww,cB-cT,c.w,c.d,1)+R(xx+4,cT+4,ww-8,cB-cT-8,'#2c1e16',c.d,.6)+R(xx+4,cT+(cB-cT)/2,ww-8,2.5,c.l,c.d,.4)+R(xx+ww*.3,cT+(cB-cT)/2-9,ww*.4,6,'#5b5b5b','#333',.4);}
     xx+=ww});
   s+=R(x-3,cT-4,w+6,4,p.marble?'url(#marble)':c.l,c.d,1);
   if(p.drawerTop){}
   s+=base(x,cB,w,c);if(p.feet==='plinth')s+=R(x,cB+3,w,fH-3,c.d,c.d,.8);
   else{s+=legs4(x+4,w-8,cB+3,fH-3,p.lw||9,p.feet,c);if(W>170)s+=leg(CX,cB+3,fH-3,(p.lw||9)*.9,p.feet==='cabriole'?'bun':p.feet,c)}
   return s},
 chair(p,W,D,H,k,c){const w=W*k,x=CX-w/2,sh=(p.seat||47)*k;let s='';const fab=p.fabric||FAB,fd=FABD;
   if(p.type==='pouf'){const top=G-sh;s+=R(x,top,w,sh*.4,'url(#floral)',fd,1,10);let r='';const n=Math.round(w/6);
     for(let i=0;i<n;i++){const xx=x+i*w/n;r+=P(`M${f(xx)} ${f(top+sh*.38)}Q${f(xx+w/n/2)} ${f(top+sh*.45)} ${f(xx+w/n)} ${f(top+sh*.38)}L${f(xx+w/n+1)} ${f(G)}L${f(xx-1)} ${f(G)}Z`,'url(#floral)',fd,.5)}
     s+=r+E(CX,top,w/2,6,'url(#floral)',fd,1);if(H>60){s=P(archD(x+4,G-H*k,w-8,H*k-sh+4,'round'),'url(#floral)',fd,1)+s}return s}
   if(p.type==='stool'){const top=G-sh;s+=R(x,top+sh*.18,w,sh*.13,p.gold?c.hw:c.w,c.d,.8);s+=legs4(x+2,w-4,top+sh*.31,sh*.69,8,p.leg||'cabriole',c);
     s+=P(`M${f(x-2)} ${f(top+sh*.2)}Q${f(x-3)} ${f(top-4)} ${f(x+10)} ${f(top-6)}L${f(x+w-10)} ${f(top-6)}Q${f(x+w+3)} ${f(top-4)} ${f(x+w+2)} ${f(top+sh*.2)}Z`,fab,fd,1);
     for(let i=1;i<5;i++)s+=`<circle cx="${f(x+i*w/5)}" cy="${f(top+sh*.05)}" r="1.2" fill="${fd}"/>`;return s}
   if(p.type==='bench'){const top=G-sh;s+=R(x,top+sh*.16,w,sh*.14,c.w,c.d,.8);s+=legs4(x+2,w-4,top+sh*.3,sh*.7,9,p.leg||'turned',c);
     s+=R(x-2,top-4,w+4,sh*.22,fab,fd,1,6)+L(x+6,top+2,x+w-6,top+2,'#fff',.6);for(let i=1;i<8;i++)s+=`<circle cx="${f(x+i*w/8)}" cy="${f(top+sh*.07)}" r="1.1" fill="${fd}"/>`;
     if(p.rolls){s+=E(x-2,top+3,5,sh*.11,fab,fd,1)+E(x+w+2,top+3,5,sh*.11,fab,fd,1)}return s}
   // chair with back
   const top=G-sh,bt=G-H*k;s+=legs4(x+3,w-6,top+sh*.14,sh*.86,8,p.leg||'cabriole',c);
   if(p.type==='louis'){s+=E(CX,bt+(top-bt)*.48,w*.4,(top-bt)*.48,c.w,c.d,1)+E(CX,bt+(top-bt)*.48,w*.4-5,(top-bt)*.48-5,fab,fd,1);
     s+=P(`M${f(CX-8)} ${f(bt+2)}Q${f(CX)} ${f(bt-7)} ${f(CX+8)} ${f(bt+2)}Z`,c.hw,'#8a6a2e',.5);}
   else if(p.type==='cane'){s+=P(archD(x+5,bt,w-10,top-bt+2,'bow',12),c.w,c.d,1)+P(archD(x+11,bt+8,w-22,top-bt-12,'bow',10),'url(#cane)',c.d,.7);}
   else{s+=P(archD(x+4,bt,w-8,top-bt+2,'round'),fab,fd,1);for(let i=1;i<4;i++)for(let j=1;j<4;j++)s+=`<circle cx="${f(x+4+i*(w-8)/4)}" cy="${f(bt+(w-8)/2+j*(top-bt-(w-8)/2)/4)}" r="1.1" fill="${fd}"/>`;s+=P(archD(x+4,bt,w-8,top-bt+2,'round'),'none',c.w,1.5)}
   s+=R(x,top+sh*.02,w,sh*.13,c.w,c.d,.8)+R(x-2,top-6,w+4,9,fab,fd,1,4);return s},
 coffeecorner(p,W,D,H,k,c){const w=W*k,x=CX-w/2,lh=90*k,lT=G-lh,fH=8*k;let s='';
   // lower
   const n=W<=110?2:W<=135?3:4;const dw=w/n,dTop=lT+4,dh=(G-fH-dTop)*.22;
   for(let i=0;i<n;i++){s+=drawer(x+i*dw,dTop,dw,dh,c)+doorPanel(x+i*dw,dTop+dh,dw,G-fH-dTop-dh,c,{arch:p.arch,cane:p.cane,knob:i%2?'r':'l'})}
   s+=base(x,G-fH,w,c)+legs4(x+4,w-8,G-fH+3,fH-3,12,p.feet||'bun',c);
   s+=R(x-4,lT,w+8,5,'url(#marble)',c.d,1);
   // upper hutch
   const uT=G-H*k+8*k,uB=lT-14*k,sw=w*(p.sideW||.28);
   if(p.hutch==='open'){s+=R(x+2,uT,w-4,uB-uT,c.w,c.d,1)+R(x+8,uT+6,w-16,uB-uT-6,'#efe7da',c.d,.6);
     for(let j=1;j<3;j++)s+=R(x+8,uT+j*(uB-uT)/3,w-16,3,c.l,c.d,.5);}
   else{s+=R(x+2+sw,uT,w-4-2*sw,uB-uT,c.w,c.d,1);
     s+=P(archD(x+2+sw+5,uT+6,w-4-2*sw-10,uB-uT-6,p.niche||'round',w*.08),'#efe7da',c.d,.7);
     s+=R(x+2+sw+5,uT+(uB-uT)*.42,w-4-2*sw-10,3,c.l,c.d,.5);
     [x+2,x+w-2-sw].forEach((sx,i)=>{s+=R(sx,uT,sw,uB-uT,c.w,c.d,1);
        if(p.sideGlass){s+=interior(sx+5,uT+5,sw-10,uB-uT-10,c,i);s+=R(sx+5,uT+5,sw-10,uB-uT-10,'rgba(225,235,238,.42)',c.d,.8)+knob(i?sx+4.5:sx+sw-4.5,uT+(uB-uT)*.6,c,2)}
        else s+=doorPanel(sx,uT,sw,uB-uT,c,{arch:p.arch,cane:p.cane,knob:i?'r':'l'})})}
   // cups on shelf
   const sy=p.hutch==='open'?uT+(uB-uT)/3:uT+(uB-uT)*.42;const cx0=p.hutch==='open'?x+16:x+2+sw+12,cx1=p.hutch==='open'?x+w-16:x+w-2-sw-12;
   for(let xx=cx0;xx<cx1-6;xx+=13)s+=P(`M${f(xx)} ${f(sy-1)}L${f(xx-1)} ${f(sy-9)}L${f(xx+8)} ${f(sy-9)}L${f(xx+7)} ${f(sy-1)}Z`,'#fff','#9b8b78',.6)+P(`M${f(xx+8)} ${f(sy-7)}q3 0 3 2.5t-3 2.5`,'none','#9b8b78',.6);
   if(p.hutch==='open')for(let xx=x+18;xx<x+w-30;xx+=26)s+=R(xx,uT+(uB-uT)*2/3-14,4,14,'#8c5a3c','#5b3a26',.4)+R(xx+5,uT+(uB-uT)*2/3-11,8,11,'#e9e2d4','#a59275',.4);
   s+=crown(x+2,uT,w-4,c,1);
   if(p.top==='pediment')s+=P(`M${f(CX-w*.22)} ${f(uT-8)}Q${f(CX)} ${f(uT-26)} ${f(CX+w*.22)} ${f(uT-8)}Z`,c.w,c.d,1);
   // machine + kettle
   const my=lT;s+=R(CX-w*.12,my-26,w*.13,26,'#2f2f2f','#111',.8,2)+R(CX-w*.11,my-24,w*.11,6,'#555','#222',.4)+R(CX-w*.085,my-14,w*.06,4,'#888','#222',.4)+R(CX-w*.065,my-7,w*.02,6,'#fff','#999',.4);
   s+=P(`M${f(CX+w*.08)} ${f(my)}L${f(CX+w*.09)} ${f(my-16)}Q${f(CX+w*.12)} ${f(my-22)} ${f(CX+w*.15)} ${f(my-16)}L${f(CX+w*.16)} ${f(my)}Z`,'#d7c6a5','#9c855f',.6);
   return s}
};

/* ================= PRODUCT DATA ================= */
const S=(...a)=>a; // size rows: [label,W,D,H]
const CATS=[
 {id:'vanity',n:'تسريحات',sub:'تسريحات كلاسيكية مع مرايا — الارتفاع الكلي يشمل المرآة (ارتفاع الطاولة 78 سم)',items:[
  {n:'تسريحة فيكتوريا',e:'Victoria',fin:'walnut',d:'سطح رخام كريمي، مرآة ثلاثية قابلة للطي بقوس كلاسيكي، 7 أدراج وأرجل مخروطة.',ft:['رخام طبيعي','مرآة ثلاثية','7 أدراج'],p:{mirror:'trifold',t:{top:'marble',leg:'turned',ped:'both',pedN:3}},s:[['صغير',120,45,165],['وسط',150,45,175],['كبير',180,50,180]]},
  {n:'تسريحة لويس',e:'Louis',fin:'ivory',d:'طلاء عاجي بلمسات ذهبية، أرجل كابريول منحنية ومرآة بيضاوية بتاج مذهّب.',ft:['أرجل كابريول','مرآة بيضاوية','3 أدراج'],p:{mirror:'oval',mw:.5,frame:'gold',t:{top:'wood',leg:'cabriole',apronN:3,apronF:.2}},s:[['صغير',100,45,160],['وسط',120,45,170],['كبير',140,50,175]]},
  {n:'تسريحة وندسور',e:'Windsor',fin:'oak',d:'خشب بلوط طبيعي، وحدة أدراج جانبية، أرجل مضلعة ومرآة مقوسة واحدة.',ft:['بلوط','أرجل مضلعة','4 أدراج'],p:{mirror:'round',mw:.45,t:{top:'wood',leg:'fluted',ped:'left',pedN:3,pedW:.32}},s:[['صغير',110,45,160],['وسط',130,48,170],['كبير',150,50,175]]},
  {n:'تسريحة ريجنسي',e:'Regency',fin:'espresso',d:'قاعدة كاملة بأقدام كروية، مرآة مستطيلة بتاج منحوت وقبضات نحاسية.',ft:['قاعدة ثابتة','مرآة بتاج','7 أدراج'],p:{mirror:'rectCrown',mw:.55,t:{top:'marble',ped:'both',pedN:3,plinth:true}},s:[['صغير',120,48,170],['وسط',150,50,180],['كبير',170,50,185]]},
  {n:'تسريحة الحديقة',e:'Garden',fin:'sage',d:'طلاء أخضر زيتي ناعم، مرآة ثلاثية بحواف مموجة وأرجل مخروطة بسيطة.',ft:['مرآة ثلاثية','لون هادئ','2 أدراج'],p:{mirror:'trifoldRect',mw:.8,frame:'gold',t:{top:'wood',leg:'turned',apronN:2,apronF:.2,apron:'scallop'}},s:[['صغير',100,42,155],['وسط',120,45,165],['كبير',140,48,170]]}]},
 {id:'console',n:'طاولات استقبال بمرايا',sub:'كونسول مدخل مع مرآة جدارية مطابقة — الارتفاع الكلي يشمل المرآة',items:[
  {n:'كونسول شمس',e:'Soleil',fin:'ivory',d:'مرآة شمسية بأشعة ذهبية فوق كونسول عاجي بأرجل كابريول.',ft:['مرآة شمسية','درجين','ذهبي'],p:{mirror:'sunburst',frame:'gold',t:{top:'wood',leg:'cabriole',apronN:2}},s:[['صغير',100,38,190],['وسط',120,40,200],['كبير',140,40,210]]},
  {n:'كونسول أوكسفورد',e:'Oxford',fin:'walnut',d:'جوزي بسطح رخام، رف سفلي ومرآة مستطيلة بتاج كلاسيكي.',ft:['رخام','رف سفلي','مرآة بتاج'],p:{mirror:'rectCrown',mw:.7,t:{top:'marble',leg:'turned',apronN:2,shelf:true}},s:[['صغير',100,38,195],['وسط',120,40,205],['كبير',150,40,215]]},
  {n:'كونسول فلورنسا',e:'Firenze',fin:'espresso',d:'مرآة مقوسة طويلة وكونسول بثلاثة أدراج وأرجل مضلعة.',ft:['مرآة مقوسة','3 أدراج','أرجل مضلعة'],p:{mirror:'round',mw:.55,t:{top:'wood',leg:'fluted',apronN:3}},s:[['صغير',110,38,200],['وسط',130,40,210],['كبير',160,42,220]]},
  {n:'كونسول بيلا',e:'Bella',fin:'white',d:'أبيض كلاسيكي مع مرآة بيضاوية ذهبية وحافة سفلية مموجة.',ft:['مرآة بيضاوية','حافة مموجة','درج'],p:{mirror:'oval',mw:.5,frame:'gold',t:{top:'wood',leg:'cabriole',apronN:1,apron:'scallop'}},s:[['صغير',90,35,185],['وسط',110,38,195],['كبير',130,40,205]]},
  {n:'كونسول هاميلتون',e:'Hamilton',fin:'oak',d:'بلوط مع مرآة ثلاثية الأقواس ورف سفلي للسلال.',ft:['مرآة بأقواس','رف سفلي','بلوط'],p:{mirror:'ogee',mw:.6,t:{top:'wood',leg:'tapered',apronN:2,shelf:true}},s:[['صغير',100,38,195],['وسط',120,40,205],['كبير',140,42,215]]}]},
 {id:'coffee',n:'طاولات خدمة رئيسية',sub:'طاولات الوسط — كل طاولة لها طقم جانبي مطابق في القسم التالي',items:[
  {n:'طاولة وسط فيكتوريا',e:'Victoria',fin:'walnut',d:'سطح رخام وأرجل مخروطة مع درجين أماميين.',ft:['رخام','درجين'],p:{t:{top:'marble',leg:'turned',apronN:2,apronF:.25}},s:[['صغير',100,55,45],['وسط',120,60,45],['كبير',140,70,45]]},
  {n:'طاولة وسط لويس',e:'Louis',fin:'ivory',d:'عاجي بأرجل كابريول مذهّبة الأطراف وحافة مموجة.',ft:['كابريول','حافة مموجة'],p:{t:{top:'wood',leg:'cabriole',apronF:.22,apron:'scallop'}},s:[['صغير',100,55,45],['وسط',120,60,45],['كبير',130,70,45]]},
  {n:'طاولة وسط وندسور',e:'Windsor',fin:'oak',d:'بلوط طبيعي برف سفلي واسع للكتب والمجلات.',ft:['رف سفلي','بلوط'],p:{t:{top:'wood',leg:'fluted',apronF:.18,shelf:true}},s:[['صغير',100,55,45],['وسط',120,60,45],['كبير',140,70,45]]},
  {n:'طاولة وسط ريجنسي',e:'Regency',fin:'espresso',d:'إسبريسو بسطح رخام وثلاثة أدراج تخزين.',ft:['رخام','3 أدراج'],p:{t:{top:'marble',leg:'tapered',apronN:3,apronF:.3}},s:[['صغير',110,60,45],['وسط',130,65,45],['كبير',150,75,45]]},
  {n:'طاولة وسط الحديقة',e:'Garden',fin:'sage',d:'دائرية بقاعدة عمود منحوت وثلاثة أقدام.',ft:['دائرية','قاعدة عمود'],p:{round:true,t:{top:'wood'}},s:[['Ø80',80,80,45],['Ø90',90,90,45],['Ø100',100,100,46]]}]},
 {id:'sideset',n:'أطقم خدمة جانبية',sub:'كل طقم قطعتين، مطابق لطاولة الوسط بنفس الاسم — المقاس للقطعة الكبرى',items:[
  {n:'طقم جانبي فيكتوريا',e:'Victoria',fin:'walnut',d:'قطعتان بسطح رخام ودرج لكل قطعة.',ft:['قطعتين','رخام'],p:{t:{top:'marble',leg:'turned',apronN:1,apronF:.22}},s:[['صغير',45,45,55],['وسط',50,50,58],['كبير',55,55,60]]},
  {n:'طقم جانبي لويس',e:'Louis',fin:'ivory',d:'طقم متداخل (تعشيق) بقطعتين بأرجل كابريول.',ft:['متداخل','كابريول'],p:{nest:true,t:{top:'wood',leg:'cabriole',apronF:.18}},s:[['صغير',45,40,55],['وسط',50,45,58],['كبير',55,45,60]]},
  {n:'طقم جانبي وندسور',e:'Windsor',fin:'oak',d:'قطعتان برف سفلي وأرجل مضلعة.',ft:['قطعتين','رف سفلي'],p:{t:{top:'wood',leg:'fluted',apronF:.16,shelf:true}},s:[['صغير',45,45,55],['وسط',50,50,58],['كبير',55,55,60]]},
  {n:'طقم جانبي ريجنسي',e:'Regency',fin:'espresso',d:'متداخل بقطعتين وسطح رخام.',ft:['متداخل','رخام'],p:{nest:true,t:{top:'marble',leg:'tapered',apronF:.16}},s:[['صغير',45,40,55],['وسط',50,45,58],['كبير',55,50,60]]},
  {n:'طقم جانبي الحديقة',e:'Garden',fin:'sage',d:'قطعتان دائريتان بقاعدة عمود.',ft:['دائري','قطعتين'],p:{round:true,t:{top:'wood'}},s:[['Ø45',45,45,55],['Ø50',50,50,58],['Ø55',55,55,60]]}]},
 {id:'bed',n:'أسرّة نوم',sub:'المقاس حسب المرتبة — العرض الكلي للهيكل والارتفاع لظهر السرير',items:[
  {n:'سرير تشيسترفيلد',e:'Chesterfield',fin:'walnut',d:'ظهر منجّد كبير بتنجيد كابيتونيه وأرجل خشبية مخروطة.',ft:['تنجيد كابيتونيه','قماش قابل للتغيير'],p:{hb:'tufted',leg:'tapered'},s:[['120×200',132,212,140],['160×200',172,212,150],['180×200',192,212,155],['200×200',212,212,160]]},
  {n:'سرير رويال',e:'Royal',fin:'walnut',d:'ظهر خشبي بقوس ملكي وألواح منحوتة مع زخرفة ذهبية وطرف قدم مطابق.',ft:['نحت يدوي','طرف قدم'],p:{hb:'carved',foot:true},s:[['120×200',134,215,145],['160×200',174,215,155],['180×200',194,215,160],['200×200',214,215,165]]},
  {n:'سرير سليغ',e:'Sleigh',fin:'espresso',d:'تصميم الزلاجة الكلاسيكي بانحناءات ملفوفة في الرأس والقدم.',ft:['انحناءات ملفوفة','خشب صلب'],p:{hb:'sleigh',foot:true},s:[['160×200',176,220,130],['180×200',196,220,135],['200×200',216,220,140]]},
  {n:'سرير بأربعة أعمدة',e:'Four-Poster',fin:'oak',d:'أعمدة مخروطة بتيجان نحاسية وإطار علوي لتعليق الستائر.',ft:['4 أعمدة','إطار ستائر'],p:{hb:'poster',foot:true},s:[['160×200',176,215,210],['180×200',196,215,215],['200×200',216,215,220]]},
  {n:'سرير الخيزران',e:'Cane',fin:'ivory',d:'ظهر بقوس ناعم مع حشوة خيزران مضفّر وإطار عاجي.',ft:['خيزران مضفّر','إطار عاجي'],p:{hb:'cane',leg:'turned',throwC:'#c9d1bd'},s:[['120×200',130,210,130],['160×200',170,210,140],['180×200',190,210,145],['200×200',210,210,150]]}]},
 {id:'wardrobe',n:'دواليب ملابس',sub:'عدد الأبواب يتغير تلقائيًا حسب العرض',items:[
  {n:'دولاب فيكتوريا',e:'Victoria',fin:'walnut',d:'أبواب بحشوات مقوسة، تاج علوي وأقدام كروية.',ft:['حشوات مقوسة','تاج كلاسيكي'],p:{arch:'round',feet:'bun'},s:[['بابين',100,60,210],['3 أبواب',150,60,220],['4 أبواب',200,60,230],['5 أبواب',250,60,235]]},
  {n:'دولاب لويس بمرايا',e:'Louis Mirror',fin:'ivory',d:'عاجي بمرايا في الأبواب الوسطى وأقدام كابريول.',ft:['مرايا','كابريول'],p:{mirror:true,arch:'ogee',feet:'cabriole'},s:[['بابين',100,60,210],['3 أبواب',150,60,220],['4 أبواب',200,60,230]]},
  {n:'دولاب أرموار',e:'Armoire',fin:'oak',d:'دولاب فرنسي ببابين فوق درجين واسعين.',ft:['2 أدراج','بلوط'],p:{drawers:true,feet:'bracket'},s:[['بابين',100,58,200],['3 أبواب',140,60,210],['4 أبواب',180,60,220]]},
  {n:'دولاب جراند',e:'Grand',fin:'espresso',d:'أعمدة جانبية مضلعة وقوس علوي منحوت بقاعدة ثابتة.',ft:['أعمدة','قوس علوي'],p:{pilaster:true,pediment:true,feet:'plinth'},s:[['3 أبواب',150,62,225],['4 أبواب',200,62,235],['5 أبواب',250,62,240]]},
  {n:'دولاب الخيزران',e:'Cane',fin:'sage',d:'أبواب بحشوات خيزران مضفّر بقوس ناعم.',ft:['خيزران','تهوية طبيعية'],p:{cane:true,arch:'bow',feet:'turned'},s:[['بابين',100,58,205],['3 أبواب',150,60,215],['4 أبواب',200,60,225]]}]},
 {id:'desk',n:'مكاتب',sub:'مكاتب كلاسيكية للدراسة والعمل',items:[
  {n:'مكتب تنفيذي',e:'Executive',fin:'walnut',d:'وحدتا أدراج على الجانبين ودرج وسطي، بأرجل مخروطة.',ft:['7 أدراج','جوزي'],p:{t:{top:'wood',leg:'turned',ped:'both',pedN:3}},s:[['صغير',140,70,76],['وسط',160,75,76],['كبير',180,85,78]]},
  {n:'مكتب كتابة لويس',e:'Louis Writing',fin:'ivory',d:'مكتب كتابة بأرجل كابريول ورفّ أدراج صغير علوي.',ft:['رف علوي','كابريول'],p:{gallery:true,t:{top:'wood',leg:'cabriole',apronN:3}},s:[['صغير',100,50,76],['وسط',120,55,76],['كبير',140,60,76]]},
  {n:'مكتب وندسور',e:'Windsor',fin:'oak',d:'تصميم بسيط بدرجين وأرجل مضلعة.',ft:['درجين','بلوط'],p:{t:{top:'wood',leg:'fluted',apronN:2}},s:[['صغير',110,55,76],['وسط',130,60,76],['كبير',150,65,76]]},
  {n:'مكتب بيرو',e:'Bureau',fin:'espresso',d:'مكتب سكرتير بغطاء مائل ينفتح كسطح كتابة وثلاثة أدراج.',ft:['غطاء مائل','3 أدراج'],p:{t:{bureau:true,leg:'cabriole',legF:.2}},s:[['صغير',80,45,105],['وسط',95,48,110],['كبير',110,50,112]]},
  {n:'مكتب الشركاء',e:'Partners',fin:'walnut',d:'مكتب عريض بقاعدة ثابتة وأقدام كروية صغيرة.',ft:['قاعدة ثابتة','كبير'],p:{t:{top:'wood',ped:'both',pedN:3,pedW:.3,plinth:true}},s:[['صغير',150,80,76],['وسط',170,90,76],['كبير',190,100,78]]}]},
 {id:'display',n:'دواليب عرض',sub:'فترينات بزجاج لعرض الأواني والتحف',items:[
  {n:'فترينة القوس',e:'Arch',fin:'walnut',d:'زجاج بقوس دائري كامل وتقسيمات خشبية.',ft:['قوس علوي','4 رفوف'],p:{arch:true,v:0},s:[['صغير',80,40,190],['وسط',100,42,200],['كبير',120,45,210]]},
  {n:'بوفيه بفترينة',e:'China Hutch',fin:'ivory',d:'خزانة سفلية بأبواب وفترينة علوية زجاجية.',ft:['تخزين سفلي','زجاج علوي'],p:{lower:true,doorArch:'ogee',feet:'cabriole',v:1},s:[['صغير',100,45,195],['وسط',130,48,205],['كبير',160,50,210]]},
  {n:'فترينة شبكية',e:'Lattice',fin:'oak',d:'أبواب زجاج بتقسيمات أفقية وتاج مثلث.',ft:['تقسيمات','تاج مثلث'],p:{lattice:true,pediment:true,v:2},s:[['صغير',60,38,185],['وسط',90,40,195],['كبير',120,42,205]]},
  {n:'فترينة ريجنسي',e:'Regency',fin:'espresso',d:'زجاج مقوس الأطراف وأقدام كروية.',ft:['أبواب مقوسة','إسبريسو'],p:{doorArch:'round',v:0},s:[['صغير',80,40,190],['وسط',110,42,200],['كبير',140,45,210]]},
  {n:'فترينة الحديقة',e:'Garden',fin:'sage',d:'خزانة سفلية بأبواب خيزران وفترينة علوية مقوسة.',ft:['خيزران','زجاج'],p:{lower:true,doorArch:'bow',feet:'bun',v:1},s:[['صغير',90,42,190],['وسط',120,45,200],['كبير',150,48,205]]}]},
 {id:'tv',n:'طاولات تلفزيون',sub:'وحدات تلفزيون منخفضة بتخزين متنوع',items:[
  {n:'طاولة تلفزيون فيكتوريا',e:'Victoria',fin:'walnut',d:'بابان جانبيان وأدراج وسطية بسطح رخام.',ft:['رخام','أدراج وسطية'],p:{marble:true,layout:[['door',1],['drawers',1.2],['door',1]],feet:'turned'},s:[['160',160,45,60],['180',180,45,60],['200',200,50,62],['240',240,50,62]]},
  {n:'طاولة تلفزيون لويس',e:'Louis',fin:'ivory',d:'أبواب بحشوات مقوسة ورف مفتوح للأجهزة، بأرجل كابريول.',ft:['رف أجهزة','كابريول'],p:{arch:'ogee',layout:[['door',1],['open',1.3],['door',1]],feet:'cabriole',legH:16},s:[['160',160,45,62],['180',180,45,62],['200',200,48,64]]},
  {n:'طاولة تلفزيون وندسور',e:'Windsor',fin:'oak',d:'أربعة أدراج بقبضات نحاسية وأرجل مضلعة.',ft:['4 أدراج','بلوط'],p:{layout:[['drawers',1],['drawers',1]],dn:2,feet:'fluted'},s:[['160',160,45,58],['180',180,45,58],['200',200,48,60]]},
  {n:'طاولة تلفزيون ريجنسي',e:'Regency',fin:'espresso',d:'أبواب زجاجية جانبية للعرض ووسط مغلق بقاعدة ثابتة.',ft:['زجاج جانبي','قاعدة ثابتة'],p:{layout:[['glass',1],['door',1],['door',1],['glass',1]],feet:'plinth',legH:8},s:[['180',180,48,62],['200',200,48,62],['240',240,50,64]]},
  {n:'طاولة تلفزيون الحديقة',e:'Garden',fin:'sage',d:'أبواب خيزران مع رف مفتوح وأرجل مخروطة.',ft:['خيزران','رف مفتوح'],p:{cane:true,arch:'bow',layout:[['door',1],['door',1],['open',1.2],['door',1],['door',1]],feet:'turned'},s:[['180',180,45,60],['200',200,45,60],['240',240,48,62]]}]},
 {id:'chair',n:'كراسي تسريحة',sub:'كراسي ومقاعد مطابقة للتسريحات — الارتفاع الكلي',items:[
  {n:'كرسي لويس',e:'Louis',fin:'walnut',d:'ظهر بيضاوي منجّد وإطار خشبي بأرجل كابريول.',ft:['ظهر بيضاوي','تنجيد'],p:{type:'louis',seat:47},s:[['قياسي',48,50,88],['عريض',54,54,92]]},
  {n:'بوف بتنورة مزهّرة',e:'Floral Pouf',fin:'white',d:'مقعد دائري بقماش مزهّر وتنورة مكشكشة — بظهر أو بدون.',ft:['قماش مزهّر','تنورة'],p:{type:'pouf',seat:46},s:[['بدون ظهر',45,45,46],['بظهر قصير',50,50,75],['كبير بظهر',60,58,80]]},
  {n:'مقعد كابيتونيه',e:'Tufted Stool',fin:'ivory',d:'مقعد منجّد بكابيتونيه وحزام ذهبي وأرجل كابريول.',ft:['كابيتونيه','ذهبي'],p:{type:'stool',seat:46,gold:true},s:[['صغير',45,38,46],['وسط',55,40,47],['كبير',65,42,48]]},
  {n:'كنبة تسريحة',e:'Vanity Bench',fin:'walnut',d:'مقعد طويل بنهايات ملفوفة وأرجل مخروطة.',ft:['مقعد طويل','نهايات ملفوفة'],p:{type:'bench',seat:46,rolls:true},s:[['80',80,40,46],['100',100,40,46],['120',120,42,47]]},
  {n:'كرسي الخيزران',e:'Cane',fin:'oak',d:'ظهر خيزران مضفّر بقوس ومقعد منجّد.',ft:['خيزران','مقعد مريح'],p:{type:'cane',seat:47,leg:'tapered'},s:[['قياسي',46,48,85],['عريض',52,52,90]]}]},
 {id:'coffeecorner',n:'كوفي كورنر',sub:'ركن قهوة: خزانة سفلية بسطح رخام ووحدة علوية للعرض',items:[
  {n:'كوفي كورنر فيكتوريا',e:'Victoria',fin:'walnut',d:'خزائن جانبية زجاجية وتجويف وسطي مقوس للأكواب.',ft:['زجاج','تجويف مقوس','رخام'],p:{sideGlass:true,niche:'round',arch:'round'},s:[['صغير',100,45,200],['وسط',130,50,210],['كبير',160,50,220]]},
  {n:'كوفي كورنر لويس',e:'Louis',fin:'ivory',d:'رفوف علوية مفتوحة وتاج مقوس، أبواب بحشوات منحنية.',ft:['رفوف مفتوحة','تاج مقوس'],p:{hutch:'open',arch:'ogee',top:'pediment',feet:'bun'},s:[['صغير',100,45,200],['وسط',120,48,210],['كبير',150,50,215]]},
  {n:'كوفي كورنر وندسور',e:'Windsor',fin:'oak',d:'وحدة علوية بأبواب مقوسة وتجويف وسطي، بلوط طبيعي.',ft:['بلوط','تجويف وسطي'],p:{niche:'ogee',arch:'ogee',feet:'bracket'},s:[['صغير',100,45,200],['وسط',130,48,210],['كبير',160,50,220]]},
  {n:'كوفي كورنر ريجنسي',e:'Regency',fin:'espresso',d:'إسبريسو مع زجاج جانبي وتاج منحوت فوق التجويف.',ft:['زجاج','تاج منحوت'],p:{sideGlass:true,niche:'scallop',top:'pediment',sideW:.3},s:[['صغير',110,48,205],['وسط',140,50,215],['كبير',170,52,225]]},
  {n:'كوفي كورنر الحديقة',e:'Garden',fin:'sage',d:'أبواب خيزران مضفّر بأقواس ناعمة وتجويف مفتوح.',ft:['خيزران','تجويف مفتوح'],p:{cane:true,arch:'bow',niche:'bow'},s:[['صغير',100,45,200],['وسط',120,48,210],['كبير',150,50,215]]}]}
];
/* ================= NEW SECTIONS: MODERN + DINING + POUFS + CAFE CHAIRS ================= */
const MCOLL=[['Fluto','فلوتو'],['Arco','آركو'],['Oslo','أوسلو'],['Linea','لينيا'],['Kyoto','كيوتو']];
const MDESC={
 Fluto:['واجهات مضلّعة طوليًا بأسلوب الفلوت، مقابض نحاسية رفيعة وخطوط نظيفة.',['واجهة مضلّعة','مقابض رفيعة']],
 Arco:['أقواس دائرية ناعمة وحواف مدوّرة بروح عصرية دافئة.',['أقواس ناعمة','حواف مدوّرة']],
 Oslo:['طابع إسكندنافي بواجهات ملساء وأرجل خشبية مخروطة.',['إسكندنافي','أرجل مخروطة']],
 Linea:['تصميم بسيط بواجهات ملساء ومقابض مخفية وقاعدة غائرة.',['بسيط','مقابض مخفية']],
 Kyoto:['ستايل جابندي بحشوات خيزران مضفّر وإطارات نحيفة.',['خيزران','جابندي']]};
const MNAME={vanity:'تسريحة',console:'كونسول',coffee:'طاولة وسط',sideset:'طقم جانبي',bed:'سرير',wardrobe:'دولاب',desk:'مكتب',display:'فترينة',tv:'طاولة تلفزيون',chair:'كرسي تسريحة',coffeecorner:'كوفي كورنر',dining:'طاولة طعام'};
const MAPMIR={sunburst:'round',ogee:'round',rectCrown:'rectCrown',trifold:'trifoldRect',oval:'oval',round:'round',trifoldRect:'trifoldRect'};
const MCHAIR={louis:'shell',pouf:'mpouf',stool:'cube',bench:'bench',cane:'cane'};
const MBED=['channel','carved','slat','frame','cane'];
function modP(p,coll,base,i){p=JSON.parse(JSON.stringify(p));p.m=coll;const soft=coll==='Arco'||coll==='Kyoto';
 const walk=o=>{for(const k of Object.keys(o)){const v=o[k];
   if(v&&typeof v==='object'&&!Array.isArray(v))walk(v);
   else if((k==='arch'||k==='doorArch'||k==='niche')&&typeof v==='string')o[k]=soft?'round':'rect';
   else if(k==='apron'&&v==='scallop')delete o[k];
   else if(k==='mirror'&&typeof v==='string')o[k]=MAPMIR[v]||v;
   else if(k==='top'&&v==='pediment')delete o[k];
   else if((k==='pediment'||k==='pilaster'||k==='gallery')&&v===true)o[k]=false;}};
 walk(p);
 if(base==='bed'){p.hb=MBED[i];p.foot=p.hb==='carved'||p.hb==='slat';delete p.throwC}
 if(base==='chair')p.type=MCHAIR[p.type]||p.type;
 if(base==='display'&&coll!=='Arco')p.arch=false;
 if(base==='wardrobe'&&coll==='Kyoto')p.cane=true;
 if(coll==='Linea'&&p.feet&&p.feet!=='plinth')p.feet='plinth';
 return p}
const DIN=[
 {n:'طاولة طعام فيكتوريا',e:'Victoria',fin:'walnut',d:'سطح رخام كريمي على إطار جوزي وأرجل مخروطة منحوتة.',ft:['رخام','أرجل مخروطة'],p:{t:{top:'marble',leg:'turned',apronF:.1}},s:[['6 أشخاص',160,90,76],['8 أشخاص',180,95,76],['10 أشخاص',220,100,76]]},
 {n:'طاولة طعام لويس',e:'Louis',fin:'ivory',d:'أرجل كابريول منحنية وحافة مموّجة بلمسة فرنسية.',ft:['كابريول','حافة مموّجة'],p:{t:{top:'wood',leg:'cabriole',apronF:.12,apron:'scallop'}},s:[['6 أشخاص',160,90,76],['8 أشخاص',180,95,76],['10 أشخاص',220,100,76]]},
 {n:'طاولة طعام وندسور',e:'Windsor',fin:'oak',d:'بلوط طبيعي بأرجل مضلّعة وإطار بسيط أنيق.',ft:['بلوط','أرجل مضلّعة'],p:{t:{top:'wood',leg:'fluted',apronF:.1}},s:[['6 أشخاص',160,90,76],['8 أشخاص',180,95,76],['10 أشخاص',220,100,76]]},
 {n:'طاولة طعام ريجنسي',e:'Regency',fin:'espresso',d:'سطح رخام وأدراج خدمة صغيرة في الإطار وأرجل مستدقة.',ft:['رخام','أدراج خدمة'],p:{t:{top:'marble',leg:'tapered',apronN:2,apronF:.12}},s:[['6 أشخاص',160,90,76],['8 أشخاص',180,95,76],['10 أشخاص',220,100,76]]},
 {n:'طاولة طعام الحديقة',e:'Garden',fin:'sage',d:'حافة مموّجة ناعمة وأرجل مخروطة بروح ريفية هادئة.',ft:['ريفي','حافة مموّجة'],p:{t:{top:'wood',leg:'turned',apronF:.1,apron:'scallop'}},s:[['6 أشخاص',160,90,76],['8 أشخاص',180,95,76],['10 أشخاص',220,100,76]]}];
const PUF=[
 {n:'بف فيكتوريا',e:'Victoria',fin:'walnut',d:'بف دائري منجّد بكابيتونيه على حلقة خشبية وأقدام كروية.',ft:['كابيتونيه','أقدام كروية'],p:{type:'drum',seat:45},s:[['صغير',40,40,42],['وسط',50,50,45],['كبير',60,60,45]]},
 {n:'بف لويس',e:'Louis',fin:'ivory',d:'مقعد كابيتونيه بحزام ذهبي وأرجل كابريول.',ft:['كابيتونيه','كابريول'],p:{type:'stool',seat:45,gold:true},s:[['صغير',40,40,44],['وسط',50,42,45],['كبير',60,45,46]]},
 {n:'بف وندسور',e:'Windsor',fin:'oak',d:'بف مربع بإطار خشبي وأرجل مخروطة منحوتة.',ft:['مربع','أرجل مخروطة'],p:{type:'stool',seat:45,leg:'turned'},s:[['صغير',40,40,44],['وسط',50,50,45],['كبير',60,60,46]]},
 {n:'بف ريجنسي',e:'Regency',fin:'espresso',d:'بف أسطواني بشراشيب وحلقة خشبية وأقدام كروية.',ft:['شراشيب','حلقة خشبية'],p:{type:'drum',seat:45,fringe:true},s:[['صغير',40,40,42],['وسط',50,50,45],['كبير',60,60,45]]},
 {n:'بف الحديقة',e:'Garden',fin:'sage',d:'مقعد بإطار خيزران مضفّر وأرجل مخروطة.',ft:['خيزران','مقعد مريح'],p:{type:'stool',seat:45,leg:'turned',cane:true},s:[['صغير',40,40,44],['وسط',50,42,45],['كبير',60,45,46]]}];
const MPUF=[
 {n:'بف فلوتو',e:'Fluto',fin:'walnut',d:'بف دائري منجّد على قاعدة خشبية مضلّعة طوليًا.',ft:['قاعدة مضلّعة','دائري'],p:{type:'mpouf',seat:44,m:'Fluto'},s:[['صغير',40,40,40],['وسط',50,50,42],['كبير',60,60,44]]},
 {n:'بف آركو',e:'Arco',fin:'oak',d:'بف مدوّر ناعم بقماش بوكليه على قاعدة خشبية دائرية.',ft:['بوكليه','قاعدة دائرية'],p:{type:'mpouf',seat:44,m:'Arco'},s:[['صغير',40,40,40],['وسط',50,50,42],['كبير',60,60,44]]},
 {n:'بف أوسلو',e:'Oslo',fin:'oak',d:'بف دائري منجّد على أرجل خشبية مخروطة رفيعة.',ft:['أرجل رفيعة','إسكندنافي'],p:{type:'mpouf',seat:45,legs:true,m:'Oslo'},s:[['صغير',40,40,42],['وسط',50,50,45],['كبير',60,60,46]]},
 {n:'بف لينيا',e:'Linea',fin:'black',d:'بف مكعب منجّد داخل إطار خشبي بسيط.',ft:['مكعب','إطار خشبي'],p:{type:'cube',seat:45,m:'Linea'},s:[['صغير',40,40,42],['وسط',50,50,45],['كبير',60,60,45]]},
 {n:'بف كيوتو',e:'Kyoto',fin:'walnut',d:'مقعد بإطار خشبي وحزام خيزران مضفّر ووسادة منجّدة.',ft:['خيزران','جابندي'],p:{type:'cube',seat:45,cane:true,m:'Kyoto'},s:[['صغير',40,40,42],['وسط',50,42,45],['كبير',60,45,45]]}];
const CAF=[
 {n:'كرسي كافيه لويس',e:'Louis',fin:'walnut',d:'ظهر بيضاوي منجّد وإطار منحوت وأرجل كابريول.',ft:['ظهر بيضاوي','منجّد'],p:{type:'louis',seat:47},s:[['قياسي',48,50,90],['عريض',54,54,94]]},
 {n:'كرسي كافيه فيكتوريا',e:'Victoria',fin:'walnut',d:'ظهر مستطيل بإطار خشبي وحشوة منجّدة وأرجل مخروطة.',ft:['ظهر منجّد','أرجل مخروطة'],p:{type:'frame',seat:47,leg:'turned'},s:[['قياسي',46,50,92],['عريض',52,54,96]]},
 {n:'كرسي بيسترو',e:'Bistro',fin:'black',d:'كرسي المقاهي الكلاسيكي بخشب منحني ومقعد خيزران دائري.',ft:['خشب منحني','مقعد خيزران'],p:{type:'bistro',seat:46,leg:'tapered'},s:[['قياسي',42,48,86],['عريض',46,50,88]]},
 {n:'كرسي كافيه الحديقة',e:'Garden',fin:'sage',d:'ظهر خيزران مضفّر بقوس ومقعد منجّد.',ft:['خيزران','مقعد منجّد'],p:{type:'cane',seat:47,leg:'tapered'},s:[['قياسي',46,48,88],['عريض',52,52,92]]},
 {n:'كرسي كافيه ريجنسي',e:'Regency',fin:'espresso',d:'ظهر مقوّس منجّد بكابيتونيه وأرجل كابريول.',ft:['كابيتونيه','ظهر مقوّس'],p:{type:'round',seat:47},s:[['قياسي',48,50,92],['عريض',54,54,96]]}];
const MCAF=[
 {n:'كرسي كافيه فلوتو',e:'Fluto',fin:'walnut',d:'ظهر خشبي منحني كالصدفة ومقعد منجّد وأرجل مخروطة.',ft:['ظهر منحني','منجّد'],p:{type:'shell',seat:46,m:'Fluto'},s:[['قياسي',48,50,80],['عريض',54,54,82]]},
 {n:'كرسي كافيه آركو',e:'Arco',fin:'oak',d:'ظهر دائري منجّد بقماش بوكليه على أرجل رفيعة.',ft:['بوكليه','ظهر دائري'],p:{type:'round',seat:46,m:'Arco'},s:[['قياسي',48,50,82],['عريض',54,54,84]]},
 {n:'كرسي كافيه أوسلو',e:'Oslo',fin:'oak',d:'ظهر بشرائح خشبية عمودية ومقعد منجّد بطابع إسكندنافي.',ft:['شرائح خشب','إسكندنافي'],p:{type:'slat',seat:46,m:'Oslo'},s:[['قياسي',46,50,82],['عريض',50,52,84]]},
 {n:'كرسي كافيه لينيا',e:'Linea',fin:'black',d:'ظهر مستطيل بإطار نحيف وحشوة منجّدة بخطوط بسيطة.',ft:['بسيط','إطار نحيف'],p:{type:'frame',seat:46,m:'Linea'},s:[['قياسي',46,50,84],['عريض',52,54,86]]},
 {n:'كرسي كافيه كيوتو',e:'Kyoto',fin:'walnut',d:'ظهر خيزران مقوّس بإطار نحيف ومقعد منجّد.',ft:['خيزران','جابندي'],p:{type:'cane',seat:46,m:'Kyoto'},s:[['قياسي',46,48,84],['عريض',52,52,86]]}];
(function(){const classic=CATS.slice();classic.forEach(c=>c.st='classic');
 const mk=(id,base,n,sub,items,st)=>({id,base,n,sub,items,st});
 const modern=classic.map(c=>mk('m_'+c.id,c.id,c.n+' مودرن',c.sub,c.items.map((it,i)=>{const [e,an]=MCOLL[i],md=MDESC[e];
   return {n:`${MNAME[c.id]} ${an}`,e,fin:['walnut','oak','oak','black','walnut'][i],d:md[0],ft:md[1].concat(it.ft.filter(x=>!/كابريول|مموج|منحوت|تاج|ذهبي|عاجي|إسبريسو/.test(x)).slice(0,1)),p:modP(it.p,e,c.id,i),s:it.s}}),'modern'));
 const dining=mk('dining','coffee','طاولات طعام','طاولات طعام كلاسيكية بخشب صلب — الطول حسب عدد الأشخاص',DIN,'classic');
 const mdining=mk('m_dining','coffee','طاولات طعام مودرن','طاولات طعام عصرية بخطوط نظيفة',DIN.map((it,i)=>{const [e,an]=MCOLL[i];return {n:`طاولة طعام ${an}`,e,fin:['walnut','oak','oak','black','walnut'][i],d:MDESC[e][0],ft:MDESC[e][1],p:Object.assign(modP(it.p,e,'coffee',i),i===1?{round:true}:{}),s:it.s}}),'modern');
 CATS.push(dining,mk('pouf','chair','كراسي بف','بف ومقاعد صغيرة منجّدة بإطار خشبي',PUF,'classic'),mk('cafe','chair','كراسي كوفيهات','كراسي جانبية للمقاهي والمطاعم وركن القهوة',CAF,'classic'));
 CATS.push(...modern,mdining,mk('m_pouf','chair','كراسي بف مودرن','بف عصري بقماش ناعم وقاعدة خشبية',MPUF,'modern'),mk('m_cafe','chair','كراسي كوفيهات مودرن','كراسي مقاهي عصرية بخطوط بسيطة',MCAF,'modern'));})();

const CODES={vanity:'VAN',console:'CON',coffee:'CTB',sideset:'STS',bed:'BED',wardrobe:'WRD',desk:'DSK',display:'DSP',tv:'TVU',chair:'VCH',coffeecorner:'CFC',dining:'DIN',pouf:'PUF',cafe:'CAF'};
CATS.forEach(c=>{if(c.id.startsWith('m_'))CODES[c.id]='M'+CODES[c.id.slice(2)]});
CATS.forEach(c=>c.items.forEach((it,i)=>{it.sku=`MJ-${CODES[c.id]}-${String(i+1).padStart(2,'0')}`;it.cat=c.base||c.id;it.sec=c.id;it.st=c.st||'classic';it.si=Math.min(1,it.s.length-1);it.cur=it.fin}));

const PE={"VAN-01": "Victorian vanity dressing table with cream marble top, two pedestals with seven drawers and round brass knobs, turned legs, and a folding tri-fold mirror with ogee arched tops", "VAN-02": "Louis XV style vanity dressing table with curved cabriole legs, three apron drawers, and an oval wall mirror with a carved gilded crest", "VAN-03": "Windsor style vanity desk with a three-drawer side pedestal, fluted tapered legs, and a round framed mirror standing on top", "VAN-04": "Regency style vanity dressing table with full plinth base, two drawer pedestals, marble top, and a rectangular mirror with a crown cornice and gilded crest", "VAN-05": "garden cottage style vanity dressing table with two drawers, scalloped apron, turned legs, and a tri-fold mirror with scalloped tops and thin gold frames", "CON-01": "entryway console table with cabriole legs and two drawers, paired with a gold sunburst wall mirror above it", "CON-02": "entryway console table with marble top, two drawers, turned legs and a lower shelf, paired with a rectangular wall mirror with crown molding above it", "CON-03": "entryway console table with three drawers and fluted legs, paired with a round wooden framed wall mirror above it", "CON-04": "entryway console table with one drawer, scalloped apron and cabriole legs, paired with an oval gilded wall mirror with crest above it", "CON-05": "entryway console table with two drawers, tapered legs and lower shelf, paired with an ogee arched wall mirror above it", "CTB-01": "Victorian rectangular coffee table with cream marble top, two front drawers with brass knobs, and turned legs", "CTB-02": "Louis XV rectangular coffee table with scalloped apron and curved cabriole legs with gilded details", "CTB-03": "Windsor rectangular coffee table with fluted legs and a lower slatted shelf", "CTB-04": "Regency rectangular coffee table with cream marble top, three drawers with brass knobs, and tapered legs", "CTB-05": "round pedestal coffee table with a carved turned column and three curved splayed feet", "STS-01": "set of two matching square side tables, each with cream marble top, one drawer with brass knob, and turned legs", "STS-02": "set of two Louis XV nesting side tables with cabriole legs, the smaller one tucked under the larger", "STS-03": "set of two matching square side tables with fluted legs and a lower shelf", "STS-04": "set of two nesting side tables with cream marble tops and tapered legs, the smaller one tucked under the larger", "STS-05": "set of two matching round pedestal side tables with turned column and tripod feet", "BED-01": "Chesterfield bed with a tall upholstered headboard in cream fabric with diamond button tufting, tapered wooden legs, made with white bedding", "BED-02": "royal classic bed with a tall carved wooden headboard with ogee arched top, three arched raised panels, gilded carved crest, and matching paneled footboard on bun feet, made with white bedding", "BED-03": "classic sleigh bed with scrolled curved headboard and footboard, solid wood, made with white bedding", "BED-04": "classic four-poster canopy bed with tall turned posts, brass finials, top canopy frame, paneled headboard and footboard, made with white bedding", "BED-05": "classic bed with gently bowed arched headboard with woven rattan cane panel, turned legs, made with white bedding", "WRD-01": "classic wardrobe armoire with arched raised-panel doors, brass knobs, crown molding cornice and bun feet", "WRD-02": "Louis XV wardrobe armoire with ogee arched panel doors, mirrored center doors, crown molding and cabriole feet", "WRD-03": "French armoire wardrobe with paneled doors above two wide drawers, crown molding and bracket feet", "WRD-04": "grand classic wardrobe with fluted pilasters, paneled doors, arched carved pediment with brass rosette, and plinth base", "WRD-05": "classic wardrobe with bow-arched woven rattan cane door panels, crown molding and turned feet", "DSK-01": "classic executive pedestal desk with two three-drawer pedestals, center drawer, brass knobs and turned legs", "DSK-02": "Louis XV writing desk with cabriole legs, three apron drawers and a small gallery of little drawers on top", "DSK-03": "Windsor writing desk with two drawers and fluted tapered legs", "DSK-04": "classic secretary bureau desk with slant-front writing lid above three drawers, on cabriole legs", "DSK-05": "large classic partners desk with two drawer pedestals, center drawer, on a plinth base with small bun feet", "DSP-01": "classic display cabinet with a fully arched glass front, wooden muntins, glass shelves with white porcelain plates and vases, bun feet", "DSP-02": "classic china hutch with lower paneled doors and upper ogee-arched glass display doors showing porcelain, cabriole feet", "DSP-03": "classic display cabinet with glass doors with horizontal muntins and a triangular pediment top, showing porcelain on shelves", "DSP-04": "Regency display cabinet with round-arched glass doors, crown molding, porcelain on shelves, bun feet", "DSP-05": "cottage style display hutch with lower cabinet doors and upper bow-arched glass doors, porcelain on shelves, bun feet", "TVU-01": "Victorian low TV console with cream marble top, two side paneled doors and center drawers with brass knobs, turned legs", "TVU-02": "Louis XV low TV console with ogee arched panel doors on both sides, open center media shelf, cabriole legs", "TVU-03": "Windsor low TV console with four wide drawers with brass knobs and fluted legs", "TVU-04": "Regency low TV console with glass display doors at both ends and paneled center doors, on a plinth base", "TVU-05": "cottage style low TV console with bow-arched woven rattan cane doors, open center shelf, turned legs", "VCH-01": "Louis XVI medallion vanity chair with oval upholstered back in cream fabric, carved wooden frame and cabriole legs", "VCH-02": "round upholstered vanity pouf in cream floral fabric with pink and sage flowers and a gathered ruffled skirt to the floor", "VCH-03": "round button-tufted vanity stool in cream fabric with a gold apron band and cabriole legs", "VCH-04": "upholstered vanity bench in cream fabric with rolled bolster ends and turned wooden legs", "VCH-05": "classic vanity chair with arched woven rattan cane back, upholstered cream seat cushion and tapered legs", "CFC-01": "classic coffee bar hutch cabinet: lower cabinet with drawers and arched doors and cream marble counter, upper hutch with glass side cabinets and an arched center niche with cups, espresso machine on the counter", "CFC-02": "classic coffee bar hutch cabinet: lower cabinet with drawers and ogee paneled doors and cream marble counter, upper open shelves with cups and jars under an arched pediment, espresso machine on the counter", "CFC-03": "classic coffee bar hutch cabinet: lower cabinet with drawers and ogee paneled doors and cream marble counter, upper side cabinets with arched panel doors and center open niche with cups, bracket feet, espresso machine on the counter", "CFC-04": "Regency coffee bar hutch cabinet: lower cabinet with drawers and doors and cream marble counter, upper glass side cabinets, scalloped center niche with cups, carved arched pediment, espresso machine on the counter", "CFC-05": "cottage style coffee bar hutch cabinet with bow-arched woven rattan cane doors, cream marble counter, open bow-arched center niche with cups, espresso machine on the counter"};
const FIN_EN={walnut:'rich medium walnut wood with visible grain',espresso:'dark espresso-stained solid wood',oak:'natural light oak wood with visible grain',ivory:'antique ivory painted finish with gold leaf accents',sage:'soft sage green painted finish with brass accents',white:'classic white painted finish with gold accents'};
function promptFor(it){const [lab,W,D,H]=it.s[it.si];
 return `Professional e-commerce studio product photo of a ${PE[it.sku.slice(3)]}, in ${FIN_EN[it.cur]}, high-end handcrafted classic furniture. Real proportions: ${W} cm wide × ${D} cm deep × ${H} cm tall. Straight-on front view, camera at mid height, the whole piece in frame and centered. Pure white seamless background (#FFFFFF), soft even studio lighting, soft natural contact shadow on the floor, photorealistic, sharp detail, realistic wood grain and hardware. No room, no props, no people, no text, no watermark. Aspect ratio 4:3.`}
/* ================= RENDER ================= */
let showDims=false,PHOTOS={},ASSETS=null,DB=null;
const DEFS=`<defs><linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef3f5"/><stop offset=".55" stop-color="#d9e3e8"/><stop offset="1" stop-color="#f3f6f7"/></linearGradient>
<linearGradient id="marble" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1ebe2"/><stop offset=".5" stop-color="#e6dccd"/><stop offset="1" stop-color="#f3eee6"/></linearGradient>
<pattern id="cane" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#e4cf9f"/><path d="M0 0L5 5M5 0L0 5" stroke="#b08d55" stroke-width=".55"/><circle cx="2.5" cy="2.5" r=".8" fill="#f6ecd2"/></pattern>
<pattern id="floral" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#f5efe4"/><circle cx="3" cy="3" r="1.8" fill="#e59ab0"/><circle cx="9" cy="8" r="1.5" fill="#9fc0b8"/><circle cx="8" cy="2" r=".8" fill="#e8d27a"/><circle cx="2" cy="9" r=".9" fill="#7f9a6e"/><circle cx="3" cy="3" r=".6" fill="#fff"/></pattern></defs>`;
function extentW(cat,W){return cat==='sideset'?W*2.15:W}
function svgFor(it,withDims=showDims){
  const c=FIN[it.cur],[lab,W,D,H]=it.s[it.si];
  const mW=Math.max(...it.s.map(r=>extentW(it.cat,r[1]))),mH=Math.max(...it.s.map(r=>r[3]));
  const k=Math.min(330/mW,(it.cat==='bed'||it.cat==='wardrobe'||it.cat==='display'?255:250)/mH,it.cat==='chair'||it.cat==='sideset'?3.2:9);
  let body=DRAW[it.cat](it.p,W,D,H,k,c);
  let dims='';
  if(withDims){const ew=extentW(it.cat,W)*k*(it.cat==='sideset'?1:1),x0=CX-ew/2,x1=CX+ew/2,yt=G-H*k;const dc='#7a6a5a';
    dims+=L(x0,G+14,x1,G+14,dc,.8)+L(x0,G+9,x0,G+19,dc,.8)+L(x1,G+9,x1,G+19,dc,.8)+`<text x="${CX}" y="${G+30}" font-size="11" text-anchor="middle" fill="${dc}" font-family="Mada,sans-serif">${it.cat==='sideset'?'كل قطعة '+W:W} سم</text>`;
    const hx=Math.max(14,x0-14);dims+=L(hx,yt,hx,G,dc,.8)+L(hx-5,yt,hx+5,yt,dc,.8)+L(hx-5,G,hx+5,G,dc,.8)+`<text x="${hx-4}" y="${(yt+G)/2}" font-size="11" text-anchor="middle" fill="${dc}" font-family="Mada,sans-serif" transform="rotate(-90 ${hx-4} ${(yt+G)/2})">${H} سم</text>`;}
  const shadow=`<ellipse cx="${CX}" cy="${G+2}" rx="${f(Math.min(190,extentW(it.cat,W)*k*.58))}" ry="5" fill="#000" opacity=".07"/>`;
  const dy=Math.max(0,f(G-mH*k/2-(withDims?160:168)));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 345"><rect width="400" height="345" fill="#fff"/>${DEFS}<g transform="translate(0 ${-dy})">${shadow}${body}${dims}</g></svg>`;}
function dimText(it){const [lab,W,D,H]=it.s[it.si];
  if(it.cat==='bed')return `مرتبة <b>${lab}</b> · الهيكل <b>${W}×${D}</b> سم · ارتفاع الظهر <b>${H}</b> سم`;
  if(lab.startsWith('Ø'))return `القطر <b>${W}</b> سم · الارتفاع <b>${H}</b> سم`;
  return `العرض <b>${W}</b> × العمق <b>${D}</b> × الارتفاع <b>${H}</b> سم`;}
/* ---- 3D geometry ---- */
const MAR='#ebe4d8',GLS='#cfe0e6',MIR='#d3e1e6',CAN='#dcc38f',INN='#efe7da',DUV='#f8f4ec';
function box(F,x0,y0,z0,x1,y1,z1,c,k){if(x0>x1)[x0,x1]=[x1,x0];if(y0>y1)[y0,y1]=[y1,y0];if(z0>z1)[z0,z1]=[z1,z0];
  const v=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];
  [[0,1,2,3],[4,5,6,7],[0,1,5,4],[3,2,6,7],[0,3,7,4],[1,2,6,5]].forEach(q=>F.push({p:q.map(i=>v[i]),c,k}));}
function lathe(F,cx,cz,y0,prof,c,k,seg=14,rot=0){ // prof: [r,y,dx,dz]
  const rings=prof.map(([r,y,dx=0,dz=0])=>{const a=[];for(let i=0;i<seg;i++){const t=rot+i*2*Math.PI/seg;a.push([cx+dx+Math.cos(t)*r,y0+y,cz+dz+Math.sin(t)*r])}return a});
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<seg;i++){const n=(i+1)%seg;F.push({p:[rings[j][i],rings[j][n],rings[j+1][n],rings[j+1][i]],c,k})}
  if(prof[0][0]>0)F.push({p:rings[0].slice(),c,k});if(prof[prof.length-1][0]>0)F.push({p:rings[rings.length-1].slice(),c,k});}
function extrude(F,pts,z0,z1,c,k){F.push({p:pts.map(([x,y])=>[x,y,z1]),c,k});F.push({p:pts.map(([x,y])=>[x,y,z0]),c,k});
  for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];F.push({p:[[a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],[a[0],a[1],z1]],c,k})}}
function xform(F,from,fn){for(let i=from;i<F.length;i++)F[i].p=F[i].p.map(fn)}
function rotY(cx,cz,a){const C=Math.cos(a),S=Math.sin(a);return([x,y,z])=>[cx+(x-cx)*C+(z-cz)*S,y,cz-(x-cx)*S+(z-cz)*C]}
function rotZ(cx,cy,a){const C=Math.cos(a),S=Math.sin(a);return([x,y,z])=>[cx+(x-cx)*C-(y-cy)*S,cy+(x-cx)*S+(y-cy)*C,z]}
// 2D outline sampler: points in a box x..x+w, top yt (y up), height h
function bez(p0,p1,p2,p3,n=8){const o=[];for(let i=1;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]])}return o}
function qb(p0,p1,p2,n=8){return bez(p0,[p0[0]+2/3*(p1[0]-p0[0]),p0[1]+2/3*(p1[1]-p0[1])],[p2[0]+2/3*(p1[0]-p2[0]),p2[1]+2/3*(p1[1]-p2[1])],p2,n)}
function shape(kind,x,yt,w,h,a){ // returns polygon, y up; a = arch depth
  const yb=yt-h;a=a||Math.min(h*.3,w*.35);const D=(u,v)=>[x+u,yt-v];let P=[D(0,h)];
  if(kind==='round'){const r=w/2;P.push(D(0,r));for(let i=1;i<16;i++){const t=Math.PI-i*Math.PI/16;P.push([x+r+Math.cos(t)*r,yt-r+Math.sin(t)*r])}P.push(D(w,r))}
  else if(kind==='ogee'){P.push(D(0,a));let cur=D(0,a);
    const seg=(c1,c2,e)=>{const pts=bez(cur,D(...c1),D(...c2),D(...e));P.push(...pts);cur=D(...e)};
    seg([w*.14,a],[w*.2,a*.55],[w*.3,a*.48]);seg([w*.43,a*.42],[w*.42,0],[w/2,0]);seg([w*.58,0],[w*.57,a*.42],[w*.7,a*.48]);seg([w*.8,a*.55],[w*.86,a],[w,a])}
  else if(kind==='bow'){P.push(D(0,a));P.push(...qb(D(0,a),D(w/2,-a*.6),D(w,a),12))}
  else if(kind==='scallop'){P.push(D(0,a));let cur=D(0,a);for(let i=0;i<3;i++){const h2=i===1?0:a*.45;const e=D(w/3*(i+1),a);P.push(...qb(cur,D(w/3*i+w/6,h2-a*.35),e,6));cur=e}}
  else if(kind==='sideL'){P.push(D(0,a));P.push(...bez(D(0,a),D(0,a*.3),D(w*.5,0),D(w,0)))}
  else if(kind==='sideR'){P.push(D(0,0));P.push(...bez(D(0,0),D(w*.5,0),D(w,a*.3),D(w,a)))}
  else if(kind==='ellipse'){P=[];for(let i=0;i<28;i++){const t=i*2*Math.PI/28;P.push([x+w/2+Math.cos(t)*w/2,yt-h/2+Math.sin(t)*h/2])}return P}
  else if(kind==='rrect'){P=[];const r=Math.min(14,w*.12);const cs=[[x+w-r,yt-r,0],[x+r,yt-r,Math.PI/2]];
    P.push([x,yb]);cs.slice().reverse().forEach(([cx,cy,s])=>{});for(let i=0;i<=6;i++){const t=Math.PI-i*Math.PI/12;P.push([x+r+Math.cos(t)*r,yt-r+Math.sin(t)*r])}
    for(let i=0;i<=6;i++){const t=Math.PI/2-i*Math.PI/12;P.push([x+w-r+Math.cos(t)*r,yt-r+Math.sin(t)*r])}P.push([x+w,yb]);return P}
  else{P.push(D(0,0),D(w,0))}
  P.push(D(w,h));return P}

/* ---------- parts ---------- */
function knob3(F,x,y,z,c,r=1.2){lathe(F,x,y,z,[[0,0],[r*.5,0],[r*.4,r*.6],[r,r*1.2],[r*.8,r*2],[0,r*2.2]],c.hw,'metal',8);
  const s=F.length-8*6-2;xform(F,Math.max(0,s),([px,py,pz])=>[px,py,pz])} // lathe built along y: remap below
function knobZ(F,x,y,z,c,r=1.3){const s=F.length;lathe(F,0,0,0,[[0,0],[r*.5,0],[r*.4,r*.6],[r,r*1.2],[r*.8,r*2],[0,r*2.2]],c.hw,'metal',8);
  xform(F,s,([px,py,pz])=>[x+px,y+pz,z+py]);}
function drawer3(F,x0,x1,y0,y1,z,c){const m=Math.min(2.2,(x1-x0)*.08,(y1-y0)*.15);
  box(F,x0+.25,y0+.25,z,x1-.25,y1-.25,z+1.8,c.w,'wood');box(F,x0+m,y0+m,z+1.8,x1-m,y1-m,z+2.3,c.l,'wood');
  const w=x1-x0,h=y1-y0;if(w>h*3&&w>40){knobZ(F,x0+w*.25,y0+h/2,z+2.3,c);knobZ(F,x0+w*.75,y0+h/2,z+2.3,c)}else knobZ(F,x0+w/2,y0+h/2,z+2.3,c);}
function door3(F,x0,x1,y0,y1,z,c,o={}){const w=x1-x0,h=y1-y0,m=Math.min(4,w*.13,h*.08);
  box(F,x0+.25,y0+.25,z,x1-.25,y1-.25,z+(o.glass||o.open?.01:2),c.w,'wood');
  const ix=x0+m,iw=w-2*m,ih=h-2*m,it=y1-m;
  if(o.glass){const s=shape(o.arch||'rect',ix,it,iw,ih,iw*.4);
     // stiles
     box(F,x0,y0,z,x0+m,y1,z+2,c.w,'wood');box(F,x1-m,y0,z,x1,y1,z+2,c.w,'wood');box(F,x0,y0,z,x1,y0+m,z+2,c.w,'wood');box(F,x0,y1-m,z,x1,y1,z+2,c.w,'wood');
     if(o.arch)extrude(F,[[ix,it],[ix+iw,it],...s.slice(1,-1).reverse()],z,z+2,c.w,'wood');
     extrude(F,s,z+.9,z+1.1,GLS,'glass');
     for(let i=1;i<4;i++)box(F,ix,y0+m+ih*i/4-.4,z+.8,ix+iw,y0+m+ih*i/4+.4,z+1.6,c.w,'wood');if(iw>18)box(F,ix+iw/2-.4,y0+m,z+.8,ix+iw/2+.4,y1-m-(o.arch?iw*.2:0),z+1.6,c.w,'wood');}
  else if(o.mirror)extrude(F,shape(o.arch||'rect',ix,it,iw,ih,iw*.35),z+2,z+2.3,MIR,'mirror');
  else if(o.cane)extrude(F,shape(o.arch||'rect',ix,it,iw,ih,iw*.35),z+1.2,z+2.1,CAN,'cane');
  else{extrude(F,shape(o.arch||'rect',ix,it,iw,ih,iw*.38),z+2,z+2.6,c.l,'wood');extrude(F,shape(o.arch||'rect',ix+2,it-2,iw-4,ih-4,(iw-4)*.38),z+2.6,z+3,c.w,'wood');}
  if(o.knob!=='none')knobZ(F,o.knob==='l'?x1-3:x0+3,y0+h*.5,z+2,c,1.1);}
function leg3(F,x,z,y0,h,w,style,c,dx=0,dz=0){if(h<=.5)return;const r=w/2;
  const P=pr=>pr.map(([u,v,o=0])=>[u*w,h*(1-v),o*w*dx,o*w*dz]).reverse();
  if(style==='turned'){box(F,x-r,y0+h*.86,z-r,x+r,y0+h,z+r,c.w,'wood');lathe(F,x,z,y0,P([[.42,.14],[.32,.17],[.42,.23],[.28,.29],[.23,.76],[.33,.8],[.35,.84],[.21,.88],[.17,1]]),c.w,'wood',12)}
  else if(style==='tapered'||style==='fluted')lathe(F,x,z,y0,P([[.5*1.41,0],[.5*1.41,.12],[.36*1.41,.15],[.2*1.41,1]]),c.w,'wood',4,Math.PI/4);
  else if(style==='cabriole')lathe(F,x,z,y0,P([[.5,0],[.48,.12,.25],[.34,.3,.2],[.22,.55,-.05],[.17,.82,0],[.22,.9,.12],[.3,.96,.2],[.25,1,.2]]),c.w,'wood',10);
  else if(style==='bun')lathe(F,x,z,y0,[[0,0],[r*.8,h*.1],[r*1.1,h*.5],[r*.9,h*.85],[r*.6,h]],c.w,'wood',12);
  else if(style==='ball')lathe(F,x,z,y0,P([[.5,0],[.5,.2],[.3,.25],[.25,.6],[.45,.8],[.3,1]]),c.w,'wood',12);
  else box(F,x-r,y0,z-r,x+r,y0+h,z+r,c.w,'wood');}
function legs3(F,W,D,y0,h,w,style,c,x0=0,z0=0,inset=0){const hx=W/2-w/2-inset,hz=D/2-w/2-inset;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>leg3(F,x0+sx*hx,z0+sz*hz,y0,h,w,style,c,sx*.7,sz*.7));}
function crown3(F,W,D,y,c,x0=0,z0=0){box(F,x0-W/2-1,y,z0-D/2,x0+W/2+1,y+2.5,z0+D/2+1,c.w,'wood');box(F,x0-W/2-2.5,y+2.5,z0-D/2,x0+W/2+2.5,y+5,z0+D/2+2.5,c.l,'wood');box(F,x0-W/2-3.5,y+5,z0-D/2,x0+W/2+3.5,y+7,z0+D/2+3.5,c.w,'wood');}

/* ---------- table ---------- */
function table3(F,o){const {W,D,ht,c}=o,x0=o.x0||0,z0=o.z0||0,X=x=>x0+x,Z=z=>z0+z,topT=3,bT=ht-topT,fz=D/2-1.5;
  const lw=o.lw||Math.max(3.5,Math.min(6,W*.045));
  if(!o.bureau)box(F,X(-W/2-1.5),bT,Z(-D/2-1.5),X(W/2+1.5),ht,Z(D/2+1.5),o.top==='marble'?MAR:c.l,o.top==='marble'?'marble':'wood');
  else box(F,X(-W/2),bT,Z(-D/2),X(W/2),ht,Z(-D/2+D*.45),c.l,'wood');
  if(o.ped&&o.ped!=='none'){const pw=W*(o.pedW||.28),legH=o.plinth?ht*.07:ht*(o.legF||.22),pB=legH,n=o.pedN||3,unit=(bT-pB)/(n+.4);
    const peds=o.ped==='left'?[-W/2+1]:[-W/2+1,W/2-1-pw];
    peds.forEach(px=>{box(F,X(px),pB,Z(-D/2+1),X(px+pw),bT,Z(fz),c.w,'wood');let yy=bT;
      for(let i=0;i<n;i++){const hh=i===n-1?unit*1.4:unit;drawer3(F,X(px),X(px+pw),yy-hh,yy,Z(fz),c);yy-=hh}
      if(o.plinth){box(F,X(px-.5),2,Z(-D/2+.5),X(px+pw+.5),pB,Z(fz+.5),c.d,'wood');[px+3,px+pw-3].forEach(bx=>[-D/2+4,fz-3].forEach(bz=>leg3(F,X(bx),Z(bz),0,2,5,'bun',c)))}
      else [px+lw/2+.5,px+pw-lw/2-.5].forEach(lx=>[-D/2+lw/2+1,fz-lw/2].forEach(lz=>leg3(F,X(lx),Z(lz),0,legH,lw,o.leg,c)))});
    const c0=peds[0]+pw,c1=o.ped==='left'?W/2-1:peds[1];
    box(F,X(c0),bT-unit,Z(-D/2+1),X(c1),bT,Z(fz),c.w,'wood');drawer3(F,X(c0),X(c1),bT-unit,bT,Z(fz),c);
    if(o.ped==='left')[-D/2+lw/2+1,fz-lw/2].forEach(lz=>leg3(F,X(W/2-1-lw/2),Z(lz),0,bT,lw,o.leg,c));
    return}
  if(o.bureau){const legH=ht*(o.legF||.25),slH=(bT-legH)*.38,cb=legH;
    box(F,X(-W/2+1),cb,Z(-D/2+1),X(W/2-1),bT-slH,Z(fz),c.w,'wood');
    const s=F.length;extrude(F,[[-D/2+1,bT-slH],[fz,bT-slH],[-D/2+D*.45,bT],[-D/2+1,bT]],-W/2+1,W/2-1,c.w,'wood');xform(F,s,([a,b,cc])=>[X(cc),b,Z(a)]);
    const s2=F.length;extrude(F,[[fz,bT-slH],[fz+.6,bT-slH+.4],[-D/2+D*.45+.6,bT+.4],[-D/2+D*.45,bT]],-W/2+1,W/2-1,c.l,'wood');xform(F,s2,([a,b,cc])=>[X(cc),b,Z(a)]);
    const n=3,u=(bT-slH-cb)/n;for(let i=0;i<n;i++)drawer3(F,X(-W/2+1),X(W/2-1),cb+u*i,cb+u*(i+1),Z(fz),c);
    legs3(F,W-2,D-2,0,legH,lw,o.leg,c,x0,z0);return}
  const aH=ht*(o.apronF||.17),n=o.apronN||0;
  box(F,X(-W/2+lw*.6),bT-aH,Z(-D/2+lw*.6),X(W/2-lw*.6),bT,Z(fz-.2),c.w,'wood');
  if(n){const dw=(W-2*lw)/n;for(let i=0;i<n;i++)drawer3(F,X(-W/2+lw+dw*i),X(-W/2+lw+dw*(i+1)),bT-aH,bT,Z(fz-.2),c)}
  if(o.apron==='scallop'){const s=F.length;extrude(F,qb([-W/2+lw,0],[0,-aH*1.4],[W/2-lw,0],12).concat([[-W/2+lw,0]]),fz-1.2,fz-.2,c.w,'wood');xform(F,s,([a,b,cc])=>[X(a),bT-aH+b,Z(cc)])}
  if(o.shelf)box(F,X(-W/2+lw),ht*.18,Z(-D/2+lw),X(W/2-lw),ht*.18+2,Z(D/2-lw),c.l,'wood');
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>{const lx=X(sx*(W/2-lw/2)),lz=Z(sz*(D/2-lw/2-.5));
    if(o.leg!=='cabriole'&&o.leg!=='bun')box(F,lx-lw/2,bT-aH,lz-lw/2,lx+lw/2,bT,lz+lw/2,c.w,'wood');
    leg3(F,lx,lz,0,bT-aH,lw,o.leg,c,sx*.7,sz*.7)});}
function pedestal3(F,o){const {W,ht,c}=o,x0=o.x0||0,z0=o.z0||0,R=W/2;
  lathe(F,x0,z0,ht-3,[[0,3],[R,3],[R,0],[R-2,0],[0,0]].reverse().map(([r,y])=>[r,y]),o.top==='marble'?MAR:c.l,'wood',28);
  lathe(F,x0,z0,0,[[R*.12,ht*.2],[R*.18,ht*.3],[R*.1,ht*.42],[R*.09,ht*.75],[R*.14,ht*.82],[R*.1,ht*.9],[R*.2,ht-3]],c.w,'wood',14);
  for(let i=0;i<3;i++){const s=F.length;const L=R*.7;extrude(F,[[0,ht*.3],[L*.4,ht*.18],[L,2],[L,0],[L*.85,0],[L*.35,ht*.08],[0,ht*.12]],-1.8,1.8,c.w,'wood');xform(F,s,rotY(0,0,i*2*Math.PI/3+Math.PI/2));xform(F,s,([a,b,cc])=>[x0+a,b,z0+cc])}}

/* ---------- mirror ---------- */
function mirror3(F,o){const {cx,y0,y1,w,shape:sh,c}=o,z=o.z,h=y1-y0,x=cx-w/2,t=3.5,fr=o.frame||c.w;
  const pane=(kind,px,pw,ph,a)=>{extrude(F,shape(kind,px,y0+ph,pw,ph,a),z,z+2.5,fr,'wood');extrude(F,shape(kind,px+t,y0+ph-t,pw-2*t,ph-2*t,a*.85),z+2.5,z+2.8,MIR,'mirror')};
  if(sh==='trifold'||sh==='trifoldRect'){const g=1,sw=(w-2*g)*.28,mw=w-2*g-2*sw,dr=h*.1;
    const s0=F.length;pane(sh==='trifold'?'ogee':'sideL',x,sw,h-dr,h*.14);xform(F,s0,rotY(x+sw,z,-.45));
    pane(sh==='trifold'?'ogee':'scallop',x+sw+g,mw,h,h*.2);
    const s1=F.length;pane(sh==='trifold'?'ogee':'sideR',x+sw+mw+2*g,sw,h-dr,h*.14);xform(F,s1,rotY(x+sw+mw+2*g,z,.45));return}
  if(sh==='oval'){extrude(F,shape('ellipse',x,y1,w,h),z,z+2.5,fr,'wood');extrude(F,shape('ellipse',x+t,y1-t,w-2*t,h-2*t),z+2.5,z+2.8,MIR,'mirror');
    extrude(F,qb([cx-w*.22,y1-1],[cx,y1+12],[cx+w*.22,y1-1],10),z+1,z+2.6,c.hw,'metal');return}
  if(sh==='round'||sh==='sunburst'){const d=Math.min(w,h),r=sh==='sunburst'?d*.31:d/2,cy=y0+h/2;
    extrude(F,shape('ellipse',cx-r,cy+r,2*r,2*r),z,z+2.5,sh==='sunburst'?c.hw:fr,sh==='sunburst'?'metal':'wood');extrude(F,shape('ellipse',cx-r+t,cy+r-t,2*r-2*t,2*r-2*t),z+2.5,z+2.8,MIR,'mirror');
    if(sh==='sunburst')for(let i=0;i<24;i++){const s=F.length;const L=d/2*(i%2?.86:1);box(F,cx+r,cy-.5,z+.5,cx+L,cy+.5,z+1.6,c.hw,'metal');xform(F,s,rotZ(cx,cy,i*Math.PI/12))}
    return}
  if(sh==='rectCrown'){pane('rect',x,w,h-6,0);box(F,x-2,y1-6,z-1,x+w+2,y1-3,z+4,c.w,'wood');box(F,x-3,y1-3,z-1,x+w+3,y1,z+5,c.l,'wood');
    extrude(F,qb([cx-9,y1],[cx,y1+10],[cx+9,y1],8),z+1,z+3,c.hw,'metal');return}
  pane(sh,x,w,h,h*.22);}

/* ---------- interiors ---------- */
function shelfObjs(F,x0,x1,y,z0,z1,c,kind,u){const cnt=Math.max(1,Math.floor((x1-x0)/14));
  for(let j=0;j<cnt;j++){const ox=x0+(x1-x0)*(j+.5)/cnt,oz=(z0+z1)/2,k=(kind+j)%3;
    if(k===0){const r=Math.min(9,u*.38);const s=F.length;lathe(F,0,0,0,[[0,0],[r*.6,0],[r,.6],[r,1],[0,1]],'#fbfbf8','glaze',16);xform(F,s,([a,b,cc])=>[ox+a,y+r+cc,z0+3+b])}
    else if(k===1)lathe(F,ox,oz,y,[[0,0],[2.5,0],[4,u*.2],[3.5,u*.4],[1.6,u*.5],[2.2,u*.55],[0,u*.55]],j%2?'#d9c7a3':'#e9eef0','glaze',12);
    else{box(F,ox-5,y,oz-4,ox-3,y+u*.5,oz+4,'#8c5a3c','wood');box(F,ox-3,y,oz-4,ox-1,y+u*.55,oz+4,'#7d8f78','wood');box(F,ox-1,y,oz-4,ox+1,y+u*.45,oz+4,'#c9a35b','wood')}}}
function cup3(F,x,y,z){lathe(F,x,z,y,[[0,0],[2.2,0],[3,4],[3.2,6],[0,6]],'#ffffff','glaze',12)}

/* ---------- category builders ---------- */
const B={
 vanity(F,p,W,D,H,c){table3(F,{W,D,ht:78,c,...p.t});mirror3(F,{cx:0,y0:79,y1:H,w:W*(p.mw||.78),shape:p.mirror,c,frame:p.frame==='gold'?c.hw:c.w,z:-D/2+3})},
 console(F,p,W,D,H,c){table3(F,{W,D,ht:82,c,...p.t});const mh=H-94,mw=p.mirror==='sunburst'||p.mirror==='round'?Math.min(W*(p.mw||.8),mh):W*(p.mw||.8);
   mirror3(F,{cx:0,y0:94,y1:H,w:mw,shape:p.mirror,c,frame:p.frame==='gold'?c.hw:c.w,z:-D/2-3})},
 coffee(F,p,W,D,H,c){if(p.round)pedestal3(F,{W,ht:H,c,top:p.t.top});else table3(F,{W,D,ht:H,c,...p.t})},
 sideset(F,p,W,D,H,c){const w2=p.nest?W*.78:W,h2=p.nest?H*.86:H,d2=p.nest?D*.8:D;
   const one=(x0,z0,ww,dd,hh)=>p.round?pedestal3(F,{W:ww,ht:hh,c,top:p.t.top,x0,z0}):table3(F,{W:ww,D:dd,ht:hh,c,...p.t,x0,z0,lw:Math.max(3,ww*.08)});
   if(p.nest){one(-W*.25,0,W,D,H);one(W*.15,-1,w2,d2,h2)}else{one(-W/2-6,0,W,D,H);one(W/2+6,0,W,D,H)}},
 bed(F,p,W,D,H,c){const zb=-D/2,fab=p.fabric||FAB;const hbT=6;
   if(p.hb==='tufted'){extrude(F,shape('rrect',-W/2,H,W,H-20),zb,zb+hbT+4,fab,'fab');for(let i=1;i<Math.round(W/16);i++)for(let j=1;j<5;j++){const bx=-W/2+i*W/Math.round(W/16),by=58+j*(H-62)/5;box(F,bx-.6,by-.6,zb+hbT+4,bx+.6,by+.6,zb+hbT+4.6,FABD,'fab')}}
   else if(p.hb==='carved'){extrude(F,shape('ogee',-W/2,H,W,H-20,(H-58)*.3),zb,zb+hbT,c.w,'wood');const n=3,pw=(W-20)/n;for(let i=0;i<n;i++)extrude(F,shape('round',-W/2+10+i*pw+3,H-(i===1?12:20),pw-6,H-62-(i===1?12:20)),zb+hbT,zb+hbT+1.5,c.l,'wood');
     extrude(F,qb([-14,H-2],[0,H+12],[14,H-2],8),zb+hbT,zb+hbT+2,c.hw,'metal')}
   else if(p.hb==='sleigh'){extrude(F,[[-W/2,20],[-W/2,H-10],...qb([-W/2,H-10],[0,H-26],[W/2,H-10],14),[W/2,20]],zb,zb+hbT,c.w,'wood');const s=F.length;lathe(F,0,0,0,[[0,0],[6,0],[6,W],[0,W]],c.l,'wood',14);xform(F,s,([a,b,cc])=>[-W/2+b,H-6+a,zb+4+cc])}
   else if(p.hb==='poster'){box(F,-W/2+5,58,zb,W/2-5,125,zb+4,c.w,'wood');box(F,-W/2+10,64,zb+4,W/2-10,118,zb+5.5,c.l,'wood');
     box(F,-W/2,H-8,zb,W/2,H-4,zb+3,c.w,'wood');box(F,-W/2,H-8,D/2-3,W/2,H-4,D/2,c.w,'wood');box(F,-W/2,H-8,zb,-W/2+3,H-4,D/2,c.w,'wood');box(F,W/2-3,H-8,zb,W/2,H-4,D/2,c.w,'wood');
     [[-1,zb+2],[1,zb+2],[-1,D/2-2],[1,D/2-2]].forEach(([sx,pz])=>{const px=sx*(W/2-2.5);lathe(F,px,pz,0,[[3.2,0],[3.2,30],[4.2,32],[2.6,36],[2.4,H*.6],[3.4,H*.62],[2.2,H*.66],[2.6,H-6],[3.2,H-4]],c.w,'wood',10);lathe(F,px,pz,H-4,[[2,0],[3,2],[0,7]],c.hw,'metal',10)})}
   else if(p.hb==='cane'){extrude(F,shape('bow',-W/2,H-8,W,H-28,(H-58)*.25),zb,zb+hbT,c.w,'wood');extrude(F,shape('bow',-W/2+8,H-18,W-16,H-62,(H-58)*.22),zb+hbT,zb+hbT+.6,CAN,'cane')}
   // frame + mattress
   const rz0=zb+hbT;box(F,-W/2,24,rz0,W/2,37,D/2-(p.foot?6:0),p.hb==='tufted'?fab:c.w,p.hb==='tufted'?'fab':'wood');
   box(F,-W/2+4,37,rz0+1,W/2-4,57,D/2-(p.foot?7:2),'#f3efe7','fab');
   box(F,-W/2+2,40,rz0+40,W/2-2,60,D/2-(p.foot?7:0),DUV,'fab');box(F,-W/2+1.8,47,rz0+60,W/2-1.8,60.4,rz0+82,p.throwC||'#d8c3a0','fab');
   const pn=W>150?2:1,pw=(W-16)/pn;for(let i=0;i<pn;i++)box(F,-W/2+8+i*pw+2,57,rz0+4,-W/2+8+(i+1)*pw-2,72,rz0+18,'#fbf8f2','fab');
   if(W>150)box(F,-15,58,rz0+18,15,70,rz0+24,p.fabric||'#e3d3b5','fab');
   if(p.foot){const fz=D/2-6;if(p.hb==='sleigh')extrude(F,[[-W/2,10],[-W/2,48],...qb([-W/2,48],[0,40],[W/2,48],12),[W/2,10]],fz,fz+6,c.w,'wood');
     else{box(F,-W/2,10,fz,W/2,46,fz+6,c.w,'wood');box(F,-W/2+8,15,fz+6,W/2-8,41,fz+7,c.l,'wood')}
     if(p.hb!=='poster')[[-1,zb+3],[1,zb+3],[-1,fz+3],[1,fz+3]].forEach(([sx,pz])=>leg3(F,sx*(W/2-4),pz,0,10,8,'bun',c))}
   else legs3(F,W-2,D-hbT,0,24,5,p.leg||'tapered',c,0,hbT/2)},
 wardrobe(F,p,W,D,H,c){const fH=p.feet==='plinth'?6:10,cT=H-8,fz=D/2-2;box(F,-W/2,fH,-D/2,W/2,cT,fz,c.w,'wood');
   const n=W<=110?2:W<=165?3:W<=215?4:5;let dB=fH;
   if(p.drawers){const dh=(cT-fH)*.2;dB=fH+dh;drawer3(F,-W/2,0,fH,dB,fz,c);drawer3(F,0,W/2,fH,dB,fz,c)}
   const dw=W/n;for(let i=0;i<n;i++){const mid=(n%2===1&&i===(n-1)/2)||(n%2===0&&(i===n/2-1||i===n/2));
     door3(F,-W/2+i*dw,-W/2+(i+1)*dw,dB,cT,fz,c,{mirror:p.mirror&&mid,cane:p.cane,arch:p.arch,knob:n===3&&i===1?'l':(i%2===0?'l':'r')})}
   if(p.pilaster)for(let i=0;i<=n;i+=(n%2?n:2)){const px=-W/2+i*dw;box(F,px-2.5,fH,fz,px+2.5,cT,fz+3,c.l,'wood')}
   crown3(F,W,D,cT,c);if(p.pediment)extrude(F,qb([-W*.3,H-1],[0,H+20],[W*.3,H-1],14),fz-4,fz+3,c.w,'wood');
   if(p.feet==='plinth')box(F,-W/2-1.5,0,-D/2,W/2+1.5,fH,fz+1.5,c.w,'wood');
   else{box(F,-W/2-1.5,fH-2,-D/2,W/2+1.5,fH,fz+1.5,c.w,'wood');legs3(F,W,D,0,fH-2,8,p.feet,c,0,-1,1)}},
 desk(F,p,W,D,H,c){table3(F,{W,D,ht:H,c,...p.t});
   if(p.gallery){const gw=W*.72,gh=24,gd=22,n=5,u=gw/n;box(F,-gw/2,H,-D/2+1,gw/2,H+gh,-D/2+1+gd,c.w,'wood');box(F,-gw/2-1,H+gh,-D/2,gw/2+1,H+gh+2,-D/2+gd+2,c.l,'wood');
     for(let i=0;i<n;i++)if(i!==2)drawer3(F,-gw/2+u*i,-gw/2+u*(i+1),H,H+gh,-D/2+1+gd,c)}},
 display(F,p,W,D,H,c){const fH=10,cT=H-(p.arch?14:8),fz=D/2-2;let gB=fH;
   if(p.lower){const lh=(cT-fH)*.36;gB=fH+lh;box(F,-W/2,fH,-D/2,W/2,gB,fz,c.w,'wood');const n=W<=125?2:3;for(let i=0;i<n;i++)door3(F,-W/2+i*W/n,-W/2+(i+1)*W/n,fH,gB-3,fz,c,{knob:i%2?'r':'l',cane:p.v===1&&p.doorArch==='bow'});box(F,-W/2-2,gB-3,-D/2,W/2+2,gB,fz+3,c.l,'wood')}
   // hollow carcass
   const t=2;box(F,-W/2,gB,-D/2,W/2,cT,-D/2+t,c.w,'wood');box(F,-W/2,gB,-D/2,-W/2+t,cT,fz,c.w,'wood');box(F,W/2-t,gB,-D/2,W/2,cT,fz,c.w,'wood');box(F,-W/2,cT-t,-D/2,W/2,cT,fz,c.w,'wood');box(F,-W/2,gB,-D/2,W/2,gB+t,fz,c.w,'wood');
   box(F,-W/2+t,gB+t,-D/2+t,W/2-t,cT-t,-D/2+t+.2,INN,'wood');
   const ns=4,u=(cT-gB-2*t)/ns;for(let i=0;i<ns;i++){const y=gB+t+u*i;if(i)box(F,-W/2+t,y-1,-D/2+t,W/2-t,y,fz-2,'#e7eef1','glass');shelfObjs(F,-W/2+t+2,W/2-t-2,y,-D/2+t,fz-3,c,i+(p.v||0),u)}
   const n=W<=60?1:W<=125?2:3;for(let i=0;i<n;i++)door3(F,-W/2+i*W/n,-W/2+(i+1)*W/n,gB,cT,fz,c,{glass:true,arch:p.doorArch,knob:i%2?'r':'l'});
   if(p.lattice)for(let i=0;i<n;i++)for(let j=1;j<5;j++){}
   if(p.arch)extrude(F,shape('round',-W/2,cT+W/2,W,W/2),fz-6,fz+2,c.w,'wood');
   else{crown3(F,W,D,cT,c);if(p.pediment)extrude(F,[[-W/2-4,H-1],[0,H+16],[W/2+4,H-1]],fz-3,fz+3.5,c.w,'wood')}
   box(F,-W/2-1.5,fH-2,-D/2,W/2+1.5,fH,fz+1.5,c.w,'wood');legs3(F,W,D,0,fH-2,8,p.feet||'bun',c,0,-1,1)},
 tv(F,p,W,D,H,c){const fH=p.legH||14,cT=H-3,fz=D/2-2;box(F,-W/2,fH,-D/2,W/2,cT,fz,c.w,'wood');
   const tot=p.layout.reduce((a,b)=>a+b[1],0);let xx=-W/2;
   p.layout.forEach(([t,fr])=>{const ww=W*fr/tot;
     if(t==='door')door3(F,xx,xx+ww,fH,cT,fz,c,{arch:p.arch,cane:p.cane,knob:xx<0?'l':'r'});
     else if(t==='glass'){box(F,xx+2,fH+2,fz-.5,xx+ww-2,cT-2,fz,INN,'wood');shelfObjs(F,xx+3,xx+ww-3,fH+(cT-fH)/2,fz-12,fz-1,c,1,(cT-fH)/2);door3(F,xx,xx+ww,fH,cT,fz,c,{glass:true,knob:'r'})}
     else if(t==='drawers'){const n=p.dn||2,u=(cT-fH)/n;for(let i=0;i<n;i++)drawer3(F,xx,xx+ww,fH+u*i,fH+u*(i+1),fz,c)}
     else if(t==='open'){box(F,xx+2,fH+2,fz-.3,xx+ww-2,cT-2,fz+.2,'#2c1e16','wood');box(F,xx+2,fH+(cT-fH)/2,fz-.2,xx+ww-2,fH+(cT-fH)/2+1.5,fz+.6,c.l,'wood');box(F,xx+ww*.3,fH+(cT-fH)/2+1.5,fz-10,xx+ww*.7,fH+(cT-fH)/2+6,fz+.4,'#4a4a4a','metal')}
     xx+=ww});
   box(F,-W/2-1.5,cT,-D/2-1,W/2+1.5,H,fz+1.5,p.marble?MAR:c.l,p.marble?'marble':'wood');
   if(p.feet==='plinth')box(F,-W/2+1,0,-D/2+1,W/2-1,fH,fz-1,c.d,'wood');else{legs3(F,W,D,0,fH,5.5,p.feet,c,0,-1,1);if(W>170){leg3(F,0,fz-4,0,fH,5,p.feet==='cabriole'?'bun':p.feet,c);leg3(F,0,-D/2+4,0,fH,5,p.feet==='cabriole'?'bun':p.feet,c)}}},
 chair(F,p,W,D,H,c){const sh=p.seat||47,fab=p.fabric||FAB;
   if(p.type==='pouf'){const R=W/2,seg=36,s=F.length;lathe(F,0,0,0,[[R+.5,0],[R+.2,sh*.3],[R,sh*.6],[R,sh-4],[R-3,sh],[0,sh]],'#f2e8e9','fab',seg);
     xform(F,s,([x,y,z])=>{if(y<sh*.62){const a=Math.atan2(z,x),k=1+.035*Math.sin(a*18)*(1-y/(sh*.62));return[x*k,y,z*k]}return[x,y,z]});
     if(H>60){const s2=F.length;extrude(F,shape('round',-R+3,H,W-6,H-sh+6),-2.5,2.5,'#f2e8e9','fab');xform(F,s2,([x,y,z])=>[x,y,z-R*.55])}return}
   if(p.type==='stool'){legs3(F,W,D,0,sh*.7,4.5,p.leg||'cabriole',c);box(F,-W/2,sh*.7,-D/2,W/2,sh*.82,D/2,p.gold?c.hw:c.w,p.gold?'metal':'wood');box(F,-W/2-1,sh*.82,-D/2-1,W/2+1,sh,D/2+1,fab,'fab');
     for(let i=1;i<5;i++)for(let j=1;j<4;j++)box(F,-W/2+i*W/5-.5,sh,-D/2+j*D/4-.5,-W/2+i*W/5+.5,sh+.4,-D/2+j*D/4+.5,FABD,'fab');return}
   if(p.type==='bench'){legs3(F,W,D,0,sh*.72,5,p.leg||'turned',c);box(F,-W/2,sh*.72,-D/2,W/2,sh*.84,D/2,c.w,'wood');box(F,-W/2,sh*.84,-D/2-1,W/2,sh,D/2+1,fab,'fab');
     if(p.rolls)[-1,1].forEach(sx=>{const s=F.length;lathe(F,0,0,0,[[0,0],[6,0],[6,D+2],[0,D+2]],fab,'fab',14);xform(F,s,([a,b,cc])=>[sx*(W/2+2)+cc*.4,sh+3+a,-D/2-1+b])});return}
   legs3(F,W,D,0,sh*.84,4.5,p.leg||'cabriole',c);box(F,-W/2,sh*.84,-D/2,W/2,sh*.94,D/2,c.w,'wood');box(F,-W/2-1,sh*.94,-D/2,W/2+1,sh+3,D/2+1,fab,'fab');
   const bz=-D/2+1,bh=H-sh;
   if(p.type==='louis'){extrude(F,shape('ellipse',-W*.4,H,W*.8,bh),bz,bz+3,c.w,'wood');extrude(F,shape('ellipse',-W*.4+3.5,H-3.5,W*.8-7,bh-7),bz+3,bz+5,fab,'fab');extrude(F,qb([-8,H-1],[0,H+8],[8,H-1],8),bz+1,bz+3.5,c.hw,'metal');
     box(F,-3,sh,bz,3,H-bh+3,bz+3,c.w,'wood')}
   else{extrude(F,shape('bow',-W/2+3,H,W-6,bh+3,10),bz,bz+3,c.w,'wood');extrude(F,shape('bow',-W/2+7,H-5,W-14,bh-6,8),bz+3,bz+3.5,CAN,'cane')}},
 coffeecorner(F,p,W,D,H,c){const lh=90,fH=8,fz=D/2-2,uD=Math.min(32,D*.65),uz=-D/2,ufz=uz+uD;
   box(F,-W/2,fH,-D/2,W/2,lh-3,fz,c.w,'wood');const n=W<=110?2:W<=135?3:4,dw=W/n,dh=(lh-3-fH)*.22;
   for(let i=0;i<n;i++){drawer3(F,-W/2+i*dw,-W/2+(i+1)*dw,lh-3-dh,lh-3,fz,c);door3(F,-W/2+i*dw,-W/2+(i+1)*dw,fH,lh-3-dh,fz,c,{arch:p.arch,cane:p.cane,knob:i%2?'r':'l'})}
   box(F,-W/2-2,lh-3,-D/2,W/2+2,lh,fz+2,MAR,'marble');box(F,-W/2-1,fH-2,-D/2,W/2+1,fH,fz+1,c.w,'wood');legs3(F,W,D,0,fH-2,8,p.feet||'bun',c,0,-1,1);
   const uB=lh+14,uT=H-8,sw=W*(p.sideW||.28);
   if(p.hutch==='open'){box(F,-W/2+1,lh,uz,W/2-1,uT,uz+2,INN,'wood');box(F,-W/2+1,uB,uz,-W/2+3,uT,ufz,c.w,'wood');box(F,W/2-3,uB,uz,W/2-1,uT,ufz,c.w,'wood');
     for(let j=0;j<3;j++){const y=uB+j*(uT-uB)/3;box(F,-W/2+3,y-1.5,uz,W/2-3,y,ufz,c.l,'wood');for(let xx=-W/2+10;xx<W/2-10;xx+=12)j===1?cup3(F,xx,y,uz+uD/2):j===2&&shelfObjs(F,xx-5,xx+5,y,uz,ufz,c,2,(uT-uB)/3)}
     box(F,-W/2+1,uT-2,uz,W/2-1,uT,ufz,c.w,'wood')}
   else{box(F,-W/2+sw,lh,uz,W/2-sw,uT,uz+2,INN,'wood');const ny=uB+(uT-uB)*.42;box(F,-W/2+sw,ny-1.5,uz,W/2-sw,ny,ufz-4,c.l,'wood');for(let xx=-W/2+sw+8;xx<W/2-sw-6;xx+=12)cup3(F,xx,ny,uz+uD/2-2);
     const top=shape(p.niche||'round',-W/2+sw,uT,W-2*sw,uT-uB,W*.08);extrude(F,[[-W/2+sw,uT],[W/2-sw,uT],...top.slice(1,-1).reverse()],ufz-4,ufz,c.w,'wood');box(F,-W/2+sw,lh,uz,-W/2+sw+2,uT,ufz,c.w,'wood');box(F,W/2-sw-2,lh,uz,W/2-sw,uT,ufz,c.w,'wood');
     [[-W/2,-W/2+sw],[W/2-sw,W/2]].forEach(([a,b],i)=>{box(F,a,uB,uz,b,uT,ufz,c.w,'wood');
       if(p.sideGlass){box(F,a+2,uB+2,ufz-.4,b-2,uT-2,ufz,INN,'wood');const u2=(uT-uB)/3;for(let j=0;j<3;j++){if(j)box(F,a+2,uB+u2*j-1,ufz-6,b-2,uB+u2*j,ufz-.5,'#e7eef1','glass');shelfObjs(F,a+3,b-3,uB+u2*j+.5,ufz-8,ufz-1,c,j,u2)}door3(F,a,b,uB,uT,ufz,c,{glass:true,knob:i?'r':'l'})}
       else door3(F,a,b,uB,uT,ufz,c,{arch:p.arch,cane:p.cane,knob:i?'r':'l'});
       box(F,a,lh,uz,b,uB,uz+2,c.w,'wood')})}
   crown3(F,W-2,uD,uT,c,0,uz+uD/2);if(p.top==='pediment')extrude(F,qb([-W*.22,H-1],[0,H+16],[W*.22,H-1],12),ufz-2,ufz+3.5,c.w,'wood');
   box(F,-W*.12,lh,-D/2+6,-W*.01,lh+26,-D/2+28,'#2f2f2f','metal');box(F,-W*.105,lh+6,-D/2+28,-W*.025,lh+8,-D/2+31,'#666','metal');cup3(F,-W*.065,lh,-D/2+26);
   lathe(F,W*.12,-D/2+14,lh,[[0,0],[5,0],[5.5,10],[3,15],[1,16],[0,16]],'#d7c6a5','glaze',12)}
};
/* ================= MODERN STYLE LAYER ================= */
var MOD=false,MV='';
function withStyle(it,fn){const a=MOD,b=MV;MOD=it.st==='modern';MV=MOD?((it.p&&it.p.m)||''):'';try{return fn()}finally{MOD=a;MV=b}}
const SOFT=()=>MV==='Arco'||MV==='Kyoto';
function reeds(x,y,w,h,c){let s='';const n=Math.max(2,Math.floor(w/3.2));for(let i=1;i<n;i++)s+=L(x+i*w/n,y+1.5,x+i*w/n,y+h-1.5,c.d,.45);return s}
function vbar(x,y,w,h,c,side){if(side==='none'||MV==='Linea')return'';const kx=side==='l'?x+w-4:x+4,L2=Math.min(22,h*.25);return R(kx-.8,y+h*.5-L2/2,1.6,L2,c.hw,'#7d5f2a',.4,.8)}
const _panel=panel;panel=function(x,y,w,h,c,inset=true){if(!MOD)return _panel(x,y,w,h,c,inset);let s=R(x,y,w,h,c.w,c.d,1);if(MV==='Fluto'&&w>8&&h>8)s+=reeds(x,y,w,h,c);return s};
const _knob=knob;knob=function(cx,cy,c,r=2.3){if(!MOD)return _knob(cx,cy,c,r);if(MV==='Linea')return R(cx-r*2.2,cy-.6,r*4.4,1.2,c.d,c.d,.3);return R(cx-r*2.6,cy-.8,r*5.2,1.6,c.hw,'#7d5f2a',.4,.8)};
const _drawer=drawer;drawer=function(x,y,w,h,c){if(!MOD)return _drawer(x,y,w,h,c);const b=Math.min(24,w*.44);
  return panel(x,y,w,h,c)+(MV==='Linea'?R(x+w*.15,y+1.2,w*.7,1.2,c.d,c.d,.3):R(x+w/2-b/2,y+h/2-.8,b,1.6,c.hw,'#7d5f2a',.4,.8))};
const _archD=archD;archD=function(x,y,w,h,kind,a){if(MOD&&kind&&kind!=='rect'){kind=SOFT()?'round':'rect';if(kind==='round'&&w/2>h*.8)kind='bow'}return _archD(x,y,w,h,kind,a)};
const _leg=leg;leg=function(cx,y,h,w,style,c,dir=1){if(!MOD)return _leg(cx,y,h,w,style,c,dir);if(h<=1)return'';
  if(style==='bun'||style==='bracket'||style==='ball')return R(cx-w*.35,y,w*.7,h,c.d,c.d,.6);
  if(MV==='Linea')return R(cx-w*.22,y,w*.44,h,c.w,c.d,.8);
  return profile(cx,y,h,w,[[.42,0],[.36,.5],[.24,1]],c)};
const _crown=crown;crown=function(x,y,w,c,big=1){if(!MOD)return _crown(x,y,w,c,big);return R(x-1.5*big,y-3*big,w+3*big,3*big,c.w,c.d,.8)};
const _doorPanel=doorPanel;doorPanel=function(x,y,w,h,c,o={}){if(!MOD)return _doorPanel(x,y,w,h,c,o);
  if(o.mirror||o.cane||o.glass||o.open)return _doorPanel(x,y,w,h,c,Object.assign({},o,{knob:'none'}))+vbar(x,y,w,h,c,o.knob||'r');
  let s=R(x,y,w,h,c.w,c.d,1);if(MV==='Fluto')s+=reeds(x,y,w,h,c);else if(SOFT()&&o.arch==='round')s+=P(archD(x+4,y+4,w-8,h-8,'round'),'none',c.d,.6);
  return s+vbar(x,y,w,h,c,o.knob||'r')};
/* 3D */
function reeds3(F,x0,x1,y0,y1,z,c){const n=Math.max(2,Math.floor((x1-x0)/2.4)),u=(x1-x0)/n;for(let i=0;i<n;i++)box(F,x0+i*u+.2,y0+.6,z,x0+(i+1)*u-.2,y1-.6,z+.5,c.l,'wood')}
const _knobZ=knobZ;knobZ=function(F,x,y,z,c,r=1.3){if(!MOD)return _knobZ(F,x,y,z,c,r);if(MV==='Linea')return;box(F,x-5,y-.4,z,x+5,y+.4,z+1,c.hw,'metal')};
const _drawer3=drawer3;drawer3=function(F,x0,x1,y0,y1,z,c){if(!MOD)return _drawer3(F,x0,x1,y0,y1,z,c);box(F,x0+.25,y0+.25,z,x1-.25,y1-.25,z+1.8,c.w,'wood');
  if(MV==='Fluto')reeds3(F,x0+.5,x1-.5,y0,y1,z+1.8,c);const b=Math.min(11,(x1-x0)*.22),mx=(x0+x1)/2,my=(y0+y1)/2;if(MV!=='Linea')box(F,mx-b,my-.4,z+1.8,mx+b,my+.4,z+2.8,c.hw,'metal')};
const _door3=door3;door3=function(F,x0,x1,y0,y1,z,c,o={}){if(!MOD||o.glass||o.mirror||o.cane||o.open)return _door3(F,x0,x1,y0,y1,z,c,o);
  box(F,x0+.25,y0+.25,z,x1-.25,y1-.25,z+2,c.w,'wood');if(MV==='Fluto')reeds3(F,x0+1,x1-1,y0+1,y1-1,z+2,c);
  if(o.knob!=='none'&&MV!=='Linea'){const kx=o.knob==='l'?x1-3:x0+3,L2=Math.min(22,(y1-y0)*.25),my=(y0+y1)/2;box(F,kx-.5,my-L2/2,z+2,kx+.5,my+L2/2,z+3.2,c.hw,'metal')}};
const _shape=shape;shape=function(kind,x,yt,w,h,a){if(MOD&&kind&&!['rect','ellipse','rrect'].includes(kind)){kind=SOFT()?'round':'rect';if(kind==='round'&&w/2>h*.8)kind='bow'}return _shape(kind,x,yt,w,h,a)};
const _leg3=leg3;leg3=function(F,x,z,y0,h,w,style,c,dx=0,dz=0){if(!MOD)return _leg3(F,x,z,y0,h,w,style,c,dx,dz);if(h<=.5)return;const r=w/2;
  if(style==='bun'||style==='ball'||style==='bracket'||MV==='Linea')return box(F,x-r*.6,y0,z-r*.6,x+r*.6,y0+h,z+r*.6,style==='bun'?c.d:c.w,'wood');
  return lathe(F,x,z,y0,[[0,0],[r*.5,0],[r*.85,h],[0,h]],c.w,'wood',10)};
const _crown3=crown3;crown3=function(F,W,D,y,c,x0=0,z0=0){if(!MOD)return _crown3(F,W,D,y,c,x0,z0);box(F,x0-W/2-1,y,z0-D/2,x0+W/2+1,y+3,z0+D/2+1,c.w,'wood')};
const _svgFor=svgFor;svgFor=function(it){const a=arguments;return withStyle(it,()=>_svgFor.apply(null,a))};

/* ---------- new chair / pouf types ---------- */
const NEWCH=['drum','cube','mpouf','shell','slat','frame','bistro','round'];
const _dChair=DRAW.chair;DRAW.chair=function(p,W,D,H,k,c){const T=p.type;
 if(T==='stool'&&p.cane){let s=_dChair(Object.assign({},p,{gold:false}),W,D,H,k,c);const w=W*k,x=CX-w/2,sh=(p.seat||47)*k,top=G-sh;return s+R(x+1,top+sh*.18,w-2,sh*.13,'url(#cane)',c.d,.7)}
 if(!NEWCH.includes(T)||T==='round')return _dChair(p,W,D,H,k,c);
 const w=W*k,x=CX-w/2,sh=(p.seat||47)*k,fab=p.fabric||FAB,fd=FABD,top=G-sh,bt=G-H*k;let s='';
 if(T==='drum'){const fh=6*k,rh=6*k;s+=leg(x+w*.2,G-fh,fh,w*.16,'bun',c)+leg(x+w*.8,G-fh,fh,w*.16,'bun',c)+R(x-1,G-fh-rh,w+2,rh,c.w,c.d,1,2);
   s+=R(x,top,w,sh-fh-rh+2,fab,fd,1,8)+E(CX,top+1,w/2,5,fab,fd,1);for(let i=1;i<5;i++)for(let j=1;j<3;j++)s+=`<circle cx="${f(x+i*w/5)}" cy="${f(top+j*(sh-fh-rh)/3)}" r="1.1" fill="${fd}"/>`;
   if(p.fringe)for(let xx=x+2;xx<x+w-1;xx+=3)s+=L(xx,G-fh-rh-.5,xx,G-fh-rh+4,c.hw,.8);return s}
 if(T==='mpouf'){const fh=p.legs?sh*.28:6*k;if(p.legs)s+=legs4(x+w*.12,w*.76,G-fh,fh,6,'tapered',c);else{s+=R(x+w*.08,G-fh,w*.84,fh,c.w,c.d,1,3);if(p.m==='Fluto')s+=reeds(x+w*.08,G-fh,w*.84,fh,c)}
   s+=R(x,top,w,sh-fh,fab,fd,1,Math.min(w*.22,(sh-fh)*.45))+L(x+4,top+(sh-fh)*.5,x+w-4,top+(sh-fh)*.5,fd,.5);return s}
 if(T==='cube'){const fh=sh*.22;s+=legs4(x+1,w-2,G-fh,fh,6,'tapered',c)+R(x,G-fh-sh*.14,w,sh*.14,p.cane?'url(#cane)':c.w,c.d,1)+R(x-1,top,w+2,sh*.64,fab,fd,1,5);return s}
 s+=legs4(x+3,w-6,top+sh*.14,sh*.86,7,p.leg||'tapered',c);const bh=top-bt;
 if(T==='shell'){s+=R(x+6,bt+bh*.3,4,bh*.75,c.w,c.d,.8)+R(x+w-10,bt+bh*.3,4,bh*.75,c.w,c.d,.8);
   s+=P(`M${f(x)} ${f(bt+10)}Q${f(CX)} ${f(bt-8)} ${f(x+w)} ${f(bt+10)}L${f(x+w)} ${f(bt+bh*.38)}Q${f(CX)} ${f(bt+bh*.2)} ${f(x)} ${f(bt+bh*.38)}Z`,c.w,c.d,1)}
 else if(T==='slat'){s+=R(x+4,bt,4,bh+4,c.w,c.d,.8)+R(x+w-8,bt,4,bh+4,c.w,c.d,.8)+R(x+4,bt,w-8,8,c.w,c.d,.8);for(let i=1;i<5;i++)s+=R(x+4+i*(w-8)/5-2,bt+8,4,bh*.6,c.w,c.d,.7)}
 else if(T==='frame'){s+=R(x+4,bt,w-8,bh+2,c.w,c.d,1,MOD?2:0)+R(x+(MOD?7:9),bt+(MOD?3:5),w-(MOD?14:18),bh-(MOD?8:12),fab,fd,1,3);if(!MOD)s+=R(x+2,bt-3,w-4,4,c.l,c.d,.7)}
 else if(T==='bistro'){s+=P(archD(x+6,bt,w-12,bh+6,'round'),'none',c.w,4)+P(archD(x+12,bt+bh*.25,w-24,bh*.75,'round'),'none',c.w,3);
   s+=R(x+2,top+sh*.02,w-4,sh*.1,c.w,c.d,.8)+E(CX,top-1,w/2+1,6,'url(#cane)',c.d,1);return s}
 s+=R(x,top+sh*.02,w,sh*.13,c.w,c.d,.8)+R(x-2,top-6,w+4,9,fab,fd,1,4);return s};
const _bChair=B.chair;B.chair=function(F,p,W,D,H,c){const T=p.type;
 if(T==='stool'&&p.cane){_bChair(F,Object.assign({},p,{gold:false}),W,D,H,c);const sh=p.seat||47;box(F,-W/2-.2,sh*.7,-D/2-.2,W/2+.2,sh*.82,D/2+.2,CAN,'cane');return}
 if(!NEWCH.includes(T)||T==='round')return _bChair(F,p,W,D,H,c);
 const sh=p.seat||47,fab=p.fabric||FAB,R0=W/2;
 if(T==='drum'){legs3(F,W*.7,D*.7,0,6,7,'bun',c);lathe(F,0,0,6,[[0,0],[R0+.5,0],[R0+.5,6],[0,6]],c.w,'wood',28);lathe(F,0,0,12,[[0,0],[R0,0],[R0,sh-14],[R0-3,sh-12],[0,sh-12]],fab,'fab',28);return}
 if(T==='mpouf'){const fh=p.legs?sh*.28:6;if(p.legs)legs3(F,W*.7,D*.7,0,fh,3.5,'tapered',c);else lathe(F,0,0,0,[[0,0],[R0*.85,0],[R0*.85,fh],[0,fh]],c.w,'wood',28);
   lathe(F,0,0,fh,[[0,0],[R0-3,0],[R0,4],[R0,sh-fh-5],[R0-4,sh-fh],[0,sh-fh]],fab,'fab',28);return}
 if(T==='cube'){legs3(F,W,D,0,sh*.22,3.5,'tapered',c);box(F,-W/2,sh*.22,-D/2,W/2,sh*.36,D/2,p.cane?CAN:c.w,p.cane?'cane':'wood');box(F,-W/2-.5,sh*.36,-D/2-.5,W/2+.5,sh,D/2+.5,fab,'fab');return}
 legs3(F,W,D,0,sh*.84,3.8,p.leg||'tapered',c);box(F,-W/2,sh*.84,-D/2,W/2,sh*.94,D/2,c.w,'wood');
 if(T==='bistro'){lathe(F,0,0,sh*.94,[[0,0],[W/2,0],[W/2,2],[0,2]],CAN,'cane',24);extrude(F,shape('round',-W/2+5,H,W-10,H-sh),-D/2+1,-D/2+3,c.w,'wood');return}
 box(F,-W/2-1,sh*.94,-D/2,W/2+1,sh+3,D/2+1,fab,'fab');const bz=-D/2+1;
 if(T==='shell'){box(F,-W/2+3,sh,bz,-W/2+6,H-8,bz+3,c.w,'wood');box(F,W/2-6,sh,bz,W/2-3,H-8,bz+3,c.w,'wood');extrude(F,qb([-W/2,H-12],[0,H+6],[W/2,H-12],10).concat(qb([W/2,H-22],[0,H-6],[-W/2,H-22],10)),bz-1,bz+2.5,c.w,'wood')}
 else if(T==='slat'){box(F,-W/2+2,sh,bz,-W/2+5,H,bz+3,c.w,'wood');box(F,W/2-5,sh,bz,W/2-2,H,bz+3,c.w,'wood');box(F,-W/2+2,H-7,bz,W/2-2,H,bz+3,c.w,'wood');for(let i=1;i<5;i++){const xx=-W/2+2+i*(W-4)/5;box(F,xx-1.5,H-7-(H-sh)*.55,bz+.5,xx+1.5,H-7,bz+2.5,c.w,'wood')}}
 else{box(F,-W/2+3,sh+3,bz,W/2-3,H,bz+3,c.w,'wood');box(F,-W/2+6,sh+6,bz+3,W/2-6,H-4,bz+5,fab,'fab')}};

/* ---------- modern bed headboards ---------- */
const _dBed=DRAW.bed;DRAW.bed=function(p,W,D,H,k,c){if(!['channel','slat','frame'].includes(p.hb))return _dBed(p,W,D,H,k,c);
 const w=W*k,x=CX-w/2,yH=G-H*k,hh=G-yH-18*k;let s='';
 if(p.hb==='channel'){s+=R(x,yH,w,hh,FAB,FABD,1.2,8);const n=Math.round(w/11);for(let i=1;i<n;i++)s+=L(x+i*w/n,yH+4,x+i*w/n,yH+hh-4,FABD,.7);s+=R(x-3,yH+hh-6,w+6,6,c.w,c.d,1)}
 else if(p.hb==='slat'){s+=R(x,yH,w,hh,c.w,c.d,1.2);const n=Math.round(w/7);for(let i=1;i<n;i++)s+=L(x+i*w/n,yH+6,x+i*w/n,yH+hh,c.d,.8);s+=R(x-2,yH,w+4,6,c.l,c.d,.8)}
 else{s+=R(x,yH,w,hh,c.w,c.d,1.2)+R(x+8,yH+8,w-16,hh-12,FAB,FABD,1,4)}
 return s+_dBed(Object.assign({},p,{hb:'none'}),W,D,H,k,c)};
const _bBed=B.bed;B.bed=function(F,p,W,D,H,c){if(!['channel','slat','frame'].includes(p.hb))return _bBed(F,p,W,D,H,c);
 const zb=-D/2;if(p.hb==='channel'){box(F,-W/2,14,zb,W/2,H,zb+8,FAB,'fab');const n=Math.round(W/11);for(let i=1;i<n;i++)box(F,-W/2+i*W/n-.3,18,zb+8,-W/2+i*W/n+.3,H-3,zb+8.4,FABD,'fab')}
 else if(p.hb==='slat'){box(F,-W/2,14,zb,W/2,H,zb+4,c.w,'wood');const n=Math.round(W/7);for(let i=0;i<n;i++)box(F,-W/2+i*W/n+.4,16,zb+4,-W/2+(i+1)*W/n-.4,H-3,zb+5,c.l,'wood')}
 else{box(F,-W/2,14,zb,W/2,H,zb+5,c.w,'wood');box(F,-W/2+8,20,zb+5,W/2-8,H-6,zb+8,FAB,'fab')}
 _bBed(F,Object.assign({},p,{hb:'none'}),W,D,H,c)};

/* ---------- prompts for new SKUs ---------- */
const MEN={Fluto:['modern','with vertically reeded (fluted) wood fronts, slim brass bar pulls and clean lines'],
 Arco:['modern','with soft round arches, rounded edges and slim brass pulls'],
 Oslo:['modern Scandinavian','with smooth flat slab fronts, slim brass bar pulls and round tapered solid wood legs'],
 Linea:['minimalist modern','with smooth handleless flat slab fronts with thin recessed finger pulls and a recessed plinth base'],
 Kyoto:['modern Japandi','with woven rattan cane panels set in slim solid wood frames']};
const CEN={vanity:'vanity dressing table with a matching mirror',console:'entryway console table paired with a matching wall mirror above it',coffee:'rectangular coffee table',sideset:'set of two matching side tables',bed:'bed with headboard, made with white bedding',wardrobe:'wardrobe',desk:'writing desk',display:'display cabinet with glass doors showing white porcelain on shelves',tv:'low TV console',chair:'vanity chair',coffeecorner:'coffee bar hutch cabinet with a cream marble counter, white cups on shelves and an espresso machine on the counter'};
const BEDH={channel:'a tall cream upholstered headboard with vertical channel tufting and a slim wooden base frame',carved:'a solid wood headboard with soft rounded arch top and matching footboard',slat:'a solid wood headboard made of vertical wooden slats and a low matching footboard',frame:'a wide solid wood frame headboard with an inset cream upholstered panel',cane:'a rounded arch solid wood headboard frame holding a woven rattan cane panel'};
const CHEN={shell:'modern cafe dining chair with a curved bentwood shell backrest, cream upholstered seat and slim tapered legs',round:'chair with a round upholstered back, cream upholstered seat and slim legs',slat:'Scandinavian cafe chair with a backrest of vertical wooden slats under a top rail, cream upholstered seat and tapered legs',frame:'side chair with a rectangular wooden back frame holding a cream upholstered panel and an upholstered seat',cane:'chair with an arched woven rattan cane back in a wooden frame and a cream upholstered seat',bistro:'classic bentwood bistro cafe chair with a looped bentwood backrest, round woven cane seat and slim splayed legs',louis:'Louis XV medallion side chair with an oval upholstered cream back, carved wooden frame and cabriole legs',
 drum:'round button-tufted cream upholstered drum pouf sitting on a solid wood ring base with small bun feet',stool:'button-tufted cream upholstered ottoman stool on a solid wood frame',mpouf:'round cream boucle upholstered pouf with soft rounded edges on a solid wood base',cube:'square cream upholstered cube pouf sitting in a slim solid wood frame on short tapered legs',bench:'upholstered bench with a solid wood frame',pouf:'upholstered pouf'};
CATS.forEach(c=>c.items.forEach(it=>{const k=it.sku.slice(3);if(PE[k])return;const p=it.p,ch=c.base==='chair';
 if(c.st==='modern'){const [pre,feat]=MEN[p.m]||['modern',''];
   if(c.base==='bed')PE[k]=`${pre} solid wood bed with ${BEDH[p.hb]||'a headboard'}, made with white bedding`;
   else if(ch){let t=CHEN[p.type]||'chair';if(p.legs)t=t.replace('on a solid wood base','on slim tapered solid wood legs');if(p.cane)t+=' with a woven rattan cane band';PE[k]=`${pre} ${t}`}
   else PE[k]=`${pre} ${c.id.includes('dining')?(p.round?'oval pedestal dining table with a rounded oval top, a thick cylindrical column and round disc base':'rectangular solid wood dining table'):CEN[c.base]} ${feat}${p.t&&p.t.top==='marble'?', cream marble top':''}`}
 else{if(c.id==='dining'){const t=p.t;PE[k]=`classic solid wood rectangular dining table with ${t.top==='marble'?'a cream marble top':'a solid wood top'}, ${t.leg} legs${t.apron==='scallop'?', scalloped apron':''}${t.apronN?', two small apron drawers with brass knobs':''}`}
   else{let t=CHEN[p.type]||'chair';if(p.type==='stool')t=p.gold?'button-tufted cream upholstered stool with a gilded gold apron band and carved cabriole legs':p.cane?'cream upholstered stool with a woven rattan cane apron band and turned wooden legs':'square button-tufted cream upholstered ottoman on a solid wood frame with turned legs';
     if(p.type==='round')t='side chair with an arched button-tufted cream upholstered back, carved wooden seat rail and cabriole legs';if(p.fringe)t+=' and a decorative tassel fringe';PE[k]=`classic ${t}`}}}));
const _mirror=mirror;mirror=function(o){if(!MOD)return _mirror(o);const {cx,yt,yb,w,c}=o,h=yb-yt,x=cx-w/2,fr=o.frame||c.w,t=o.t||4;
 if(o.shape==='oval')return E(cx,yt+h/2,w/2,h/2,'url(#glass)',fr,t)+glassStreaks(x,yt,w,h);
 if(o.shape==='rectCrown')return P(archD(x,yt+8,w,h-8,SOFT()?'round':'rect'),'url(#glass)',fr,t)+glassStreaks(x,yt+8,w,h-8);
 return _mirror(o)};
const _pedT=pedestalTable;pedestalTable=function(o){if(!MOD)return _pedT(o);const {cx,yb,ht,w,c}=o,topH=Math.max(3,ht*.06),yT=yb-ht,cw=Math.max(10,w*.16);
 return R(cx-cw/2,yT+topH,cw,ht-topH-4,c.w,c.d,1,2)+(MV==='Fluto'?reeds(cx-cw/2,yT+topH,cw,ht-topH-4,c):'')+R(cx-w*.3,yb-4,w*.6,4,c.w,c.d,1,2)+R(cx-w/2,yT,w,topH,o.top==='marble'?'url(#marble)':c.l,c.d,1,1)};
const _ped3=pedestal3;pedestal3=function(F,o){if(!MOD)return _ped3(F,o);const {W,ht,c}=o,x0=o.x0||0,z0=o.z0||0,R0=W/2;
 lathe(F,x0,z0,ht-3,[[0,0],[R0,0],[R0,3],[0,3]],o.top==='marble'?MAR:c.l,'wood',32);lathe(F,x0,z0,4,[[0,0],[R0*.16,0],[R0*.16,ht-7],[0,ht-7]],c.w,'wood',20);lathe(F,x0,z0,0,[[0,0],[R0*.6,0],[R0*.6,4],[0,4]],c.w,'wood',28)};
