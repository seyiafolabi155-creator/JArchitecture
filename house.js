(function(){
var T=window.THREE,$=function(s){return document.querySelector(s)},clamp=function(v,a,b){return Math.min(b,Math.max(a,v))},lerp=function(a,b,t){return a+(b-a)*t};
var SC=[["01","A complete house","Four levels on a concrete plinth, drawn in three dimensions."],["02","Exploded view","Roof, floors, walls and glazing separate to show how the house is put together."],["03","Inside the layers","The camera moves through the rooms, the stair and the structure."],["04","Reassembled","Every part returns to its place and the house is complete again."]];
var ROOMS=["Living room","Bedroom","Study","Roof terrace"],LV=[["Roof terrace","+11.40"],["Level 2","+7.90"],["Level 1","+4.40"],["Ground","+0.90"]];
$("#chs").innerHTML=SC.map(function(s){return '<li><span class="m">Scene '+s[0]+'</span><h2>'+s[1]+'</h2><p>'+s[2]+'</p></li>'}).join("");
$("#lv").innerHTML=LV.map(function(l,i){return '<li data-k="'+(3-i)+'"><b>'+l[1]+'</b><span>'+l[0]+'</span></li>'}).join("");
$("#hs").innerHTML=SC.map(function(s){return '<li>'+s[0]+'</li>'}).join("");
var canvas=$("#c"),R;try{R=new T.WebGLRenderer({canvas:canvas,antialias:true})}catch(e){}
if(!T||!R){$("#nogl").hidden=false;return}

/* ---------- scene, lights, ground ---------- */
var BASE=[.9,4.4,7.9,11.4],H=3.2,GAP=3.3,scene=new T.Scene(),camera=new T.PerspectiveCamera(32,1,.1,400),i,x;
R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;
scene.fog=new T.FogExp2(0x0a1a4d,.007);
function sync(){var c=getComputedStyle(document.documentElement).getPropertyValue("--stage").trim()||"#0A1A4D";scene.background=new T.Color(c);scene.fog.color.set(c)}
sync();try{matchMedia("(prefers-color-scheme: dark)").addEventListener("change",sync)}catch(e){}
scene.add(new T.HemisphereLight(0xb8c8ff,0x1a1f33,.95));
var sun=new T.DirectionalLight(0xffd8b0,1.9);sun.position.set(-18,24,20);scene.add(sun);
var rim=new T.DirectionalLight(0x6f8cff,.7);rim.position.set(15,8,-20);scene.add(rim);
var grid=new T.GridHelper(140,70,0x4f6bff,0x4f6bff);grid.material.transparent=true;grid.material.opacity=.18;scene.add(grid);

/* ---------- materials and helpers ---------- */
function M(c,o){return new T.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o||{}))}
var mt={con:M(0xdfe3ee),dark:M(0x7d838f),tim:M(0x9b6a45,{roughness:.7}),flo:M(0xc9a173,{roughness:.55}),white:M(0xf1f2f5),
glass:M(0xa8c8ff,{transparent:true,opacity:.22,roughness:.05,metalness:.1,depthWrite:false}),frame:M(0x11162b,{metalness:.6,roughness:.5}),
sofa:M(0x2f46b8),fab:M(0xe9e6df),lamp:M(0xffe2b0,{emissive:0xffc57a,emissiveIntensity:1}),leaf:M(0x2b5a4f,{flatShading:true}),
pv:M(0x14246b,{metalness:.6,roughness:.3}),water:M(0x1b3fb8,{roughness:.05,transparent:true,opacity:.85,emissive:0x0a1f78,emissiveIntensity:.4}),trunk:M(0x2a1c10)};
var eM=new T.LineBasicMaterial({color:0x4f6bff,transparent:true,opacity:.35});
function mk(g,w,h,d,m,px,py,pz,e){var o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(px,py,pz);g.add(o);if(e)o.add(new T.LineSegments(new T.EdgesGeometry(o.geometry),eM));return o}

/* ---------- the house: four levels, each split into slab, walls, glass and interior ---------- */
var F=[];
function floor(k,W,D,cx,cz,rear,left,roof){
  var g=new T.Group(),P={},rz=cz-D/2,fz=cz+D/2;g.position.y=BASE[k];
  ["slab","walls","glass","inner"].forEach(function(n){P[n]=new T.Group();g.add(P[n])});
  var sm=mt.con.clone();sm.emissive=new T.Color(0x2347ff);sm.emissiveIntensity=0;
  mk(P.slab,W+.4,roof?.35:.3,D+.4,sm,cx,roof?-.175:-.15,cz,1);
  if(!roof){
    mk(P.walls,W,H,.35,rear,cx,H/2,rz+.175,1);
    mk(P.walls,.3,H,D,mt.con,cx+W/2-.15,H/2,cz);
    mk(P.walls,.35,H,D,left,cx-W/2+.175,H/2,cz);
    mk(P.glass,W-.8,H-.1,.05,mt.glass,cx,H/2,fz);
    mk(P.glass,W-.8,.1,.12,mt.frame,cx,H-.05,fz);mk(P.glass,W-.8,.1,.12,mt.frame,cx,.05,fz);
    for(x=cx-W/2+.4;x<=cx+W/2-.35;x+=2)mk(P.glass,.06,H,.1,mt.frame,x,H/2,fz);
    mk(P.inner,W-.8,.03,D-.8,mt.flo,cx,.015,cz);
    for(i=0;i<13;i++){var h=(i+1)*3.5/13;mk(P.inner,2.8/13,h,1.1,mt.con,cx+W/2-3.25+i*2.8/13+.1,h/2,rz+1)}
  }
  var o={k:k,g:g,P:P,sm:sm};F.push(o);scene.add(g);return o}
function lamp(f,px,pz){mk(f.P.inner,.012,1,.012,mt.frame,px,H-.5,pz);var s=new T.Mesh(new T.SphereGeometry(.22,14,10),mt.lamp);s.position.set(px,H-1.1,pz);f.P.inner.add(s)}

var a=floor(0,14,9,0,0,mt.con,mt.tim),I=a.P.inner;                       /* living room */
mk(I,4.6,.02,3.2,mt.fab,-3.4,.04,.2);mk(I,3.2,.45,1.05,mt.sofa,-3.4,.25,-1);mk(I,3.2,.55,.25,mt.sofa,-3.4,.75,-1.4);
mk(I,1.4,.35,.7,mt.tim,-3.4,.22,.6);mk(I,2.4,.05,1,mt.tim,.6,.76,1.6);mk(I,.3,.74,.7,mt.tim,.6,.37,1.6);lamp(a,-3.4,.5);
var b=floor(1,12.4,8.4,0,1,mt.tim,mt.tim);I=b.P.inner;                    /* bedroom with timber fins */
for(x=-5.6;x<=5.7;x+=.6)mk(b.P.glass,.07,H,.4,mt.tim,x,H/2,5.55);
mk(I,2,.35,2.2,mt.tim,-3.2,.2,-.2);mk(I,1.9,.22,2.1,mt.white,-3.2,.5,-.2);mk(I,2.1,1,.12,mt.tim,-3.2,.85,-1.35);mk(I,2.6,2.3,.6,mt.tim,-.8,1.15,-2.9);lamp(b,-3.2,.8);
var c=floor(2,9.2,7,-1,.5,mt.con,mt.dark);I=c.P.inner;                    /* study */
mk(I,2,.05,.8,mt.tim,-3.2,.76,1.6);[[-4.1,1.3],[-2.3,1.3],[-4.1,1.9],[-2.3,1.9]].forEach(function(p){mk(I,.05,.74,.05,mt.frame,p[0],.38,p[1])});
mk(I,.5,.05,.5,mt.sofa,-3.2,.45,2.4);mk(I,.5,.5,.06,mt.sofa,-3.2,.72,2.64);mk(I,3.2,2.3,.35,mt.tim,-2.4,1.15,-2.7);mk(I,.6,.5,.6,mt.dark,-.2,.25,3);
var pl=new T.Mesh(new T.IcosahedronGeometry(.5,0),mt.leaf);pl.position.set(-.2,.9,3);I.add(pl);lamp(c,-3.2,1.6);
var d=floor(3,11,8.4,-.6,.7,null,null,true);I=d.P.inner;                  /* roof terrace */
mk(I,4.6,.05,3.4,mt.tim,-2.6,.03,2.6);
[[-4.8,1.2],[-.4,1.2],[-4.8,4],[-.4,4]].forEach(function(p){mk(d.P.walls,.15,2.6,.15,mt.tim,p[0],1.3,p[1])});
for(i=0;i<6;i++)mk(d.P.walls,.12,.18,3.4,mt.tim,-4.8+i*.9,2.65,2.6);
for(var r=0;r<2;r++)for(var q=0;q<3;q++){var pv=mk(I,2.2,.06,1.2,mt.pv,1.6+q*2.35,.6,-2+r*1.6);pv.rotation.x=-.28}

/* ---------- site: plinth, footings, pool, trees, dust ---------- */
mk(scene,15,.6,10,mt.dark,0,.3,0,1);
var foot=new T.Group();scene.add(foot);
[-6,0,6].forEach(function(px){[-3.5,3.5].forEach(function(pz){mk(foot,2.2,.8,2.2,mt.dark,px,-.4,pz);var p=new T.Mesh(new T.CylinderGeometry(.28,.28,3,12),mt.dark);p.position.set(px,-2.3,pz);foot.add(p)})});
foot.scale.y=.001;foot.visible=false;
mk(scene,9,.05,3.4,mt.water,-1,.06,9.6);
[[-12,-2],[12,3],[-11,7],[13,-6],[-5,-10]].forEach(function(p,n){
  var t=new T.Mesh(new T.CylinderGeometry(.15,.22,2.4,8),mt.trunk);t.position.set(p[0],1.2,p[1]);scene.add(t);
  var l=new T.Mesh(new T.IcosahedronGeometry(1.5+(n%3)*.25,0),mt.leaf);l.position.set(p[0],3.4,p[1]);scene.add(l)});
var pa=new Float32Array(360);for(i=0;i<360;i++)pa[i]=i%3===1?Math.random()*30:(Math.random()-.5)*70;
var pg=new T.BufferGeometry();pg.setAttribute("position",new T.BufferAttribute(pa,3));
var dust=new T.Points(pg,new T.PointsMaterial({color:0xcfd9ff,size:.12,transparent:true,opacity:.5,depthWrite:false}));scene.add(dust);

/* ---------- camera keyframes: [progress, orbit, distance, height, lookY, explode, inside, interior camera stops] ---------- */
var K=[[-6,3.7,3.2,-2.5,3.2,-1],[-5.2,9.2,4,-3,8.3,-.3],[.5,14.7,3.2,-3.2,13.7,1.8],[6,21.1,8,-1,19.2,1]];
function key(p,o,di,h,ly,ex,inn,k){return[p,[o,di,h,ly,ex,inn].concat(K[k])]}
var KEYS=[key(0,-.72,46,9,6.2,0,0,0),key(.16,-.1,44,8,6.2,0,0,0),key(.42,.8,62,14,11,1,0,0),key(.46,.2,50,14,11,.6,0,0),
key(.54,.2,50,14,11,.6,1,0),key(.62,.2,50,14,11,.6,1,1),key(.70,.2,50,14,11,.6,1,2),key(.78,.2,50,14,11,.6,1,3),key(.96,-.5,46,9,6.2,0,0,3),key(1,-.5,46,9,6.2,0,0,3)];
function state(p){var n=0;while(n<KEYS.length-2&&p>KEYS[n+1][0])n++;var A=KEYS[n],B=KEYS[n+1],t=clamp((p-A[0])/(B[0]-A[0]),0,1);t=t*t*(3-2*t);return A[1].map(function(v,j){return v+(B[1][j]-v)*t})}

/* ---------- HUD ---------- */
var chs=[].slice.call($("#chs").children),lis=[].slice.call($("#lv").children),hs=[].slice.call($("#hs").children),roomEl=$("#room"),pb=$("#pb"),cue=$("#cue"),sl=$("#sl"),lastS=-1,lastA=-9;
var WIN=[[-1,.17],[.19,.43],[.46,.79],[.82,2]];
function hud(p){
  chs.forEach(function(li,n){var o=clamp((p-WIN[n][0])/.025,0,1)*clamp((WIN[n][1]-p)/.025,0,1);li.style.opacity=o;li.style.transform="translateY("+(1-o)*18+"px)"});
  var sc=p<.18?0:p<.44?1:p<.8?2:3,inR=p>.5&&p<.8,room=p<.58?0:p<.66?1:p<.74?2:3,act=-1;
  if(inR)act=room;else if(p>=.2&&p<.42)act=3-Math.min(3,Math.floor((p-.2)/.055));
  if(sc!==lastS){hs.forEach(function(li,n){li.classList.toggle("on",n===sc)});sl.textContent="Scene "+SC[sc][0];lastS=sc}
  if(act!==lastA){lis.forEach(function(li){li.classList.toggle("on",+li.dataset.k===act)});F.forEach(function(f,k){f.sm.emissiveIntensity=k===act?.6:0});lastA=act}
  roomEl.textContent=inR?ROOMS[room]:"";roomEl.classList.toggle("on",inR);
  pb.style.transform="scaleX("+p+")";cue.style.opacity=p<.02?1:0}

/* ---------- render loop, driven by scroll position ---------- */
var track=$("#track"),aspect=1,cur=0,t0=performance.now(),RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
function resize(){var w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;R.setSize(w,h,false);aspect=w/h;camera.aspect=aspect}
if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);else addEventListener("resize",resize);resize();
canvas.addEventListener("webglcontextlost",function(e){e.preventDefault();$("#nogl").hidden=false;canvas.hidden=true});
function frame(now){
  requestAnimationFrame(frame);
  var rc=track.getBoundingClientRect(),tgt=clamp(-rc.top/Math.max(1,rc.height-innerHeight),0,1);
  cur+=(tgt-cur)*(RM?1:.08);
  var p=cur,t=(now-t0)/1000,s=state(p),e=s[4],inn=s[5],mul=aspect<1.15?1+(1.15-aspect)*1.1:1;
  F.forEach(function(f,k){f.g.position.y=BASE[k]+(k+.6)*GAP*e;f.P.glass.position.z=3.2*e;f.P.walls.position.z=-2.4*e});
  foot.visible=e>.03;foot.scale.y=Math.max(.001,clamp((e-.2)/.7,0,1));
  mt.lamp.emissiveIntensity=.3+inn*2.2;
  var o=s[0]+(RM?0:Math.sin(t*.12)*.07*(1-inn)),di=s[1]*mul;
  camera.position.set(lerp(Math.sin(o)*di,s[6],inn),lerp(s[3]+s[2],s[7],inn),lerp(Math.cos(o)*di,s[8],inn));
  camera.lookAt(lerp(0,s[9],inn),lerp(s[3],s[10],inn),lerp(0,s[11],inn));
  camera.fov=lerp(32,52,inn);
  var w=canvas.clientWidth,h=canvas.clientHeight;camera.setViewOffset(w,h,aspect>1.2?-w*.16:0,0,w,h);
  if(!RM)dust.rotation.y=t*.01;
  R.render(scene,camera);hud(p)}
requestAnimationFrame(frame);
})();
