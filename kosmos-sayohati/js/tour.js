(function(){
  var ov=document.getElementById('tour'),cv=document.getElementById('tcv'),load=document.getElementById('tload');
  var $=function(id){return document.getElementById(id)};
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- procedural noise & textures ---------- */
  function hs(i,j,k){var h=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return h-Math.floor(h)}
  function vn(x,y,z){var xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi;
    xf=xf*xf*(3-2*xf);yf=yf*yf*(3-2*yf);zf=zf*zf*(3-2*zf);
    var a=hs(xi,yi,zi),b=hs(xi+1,yi,zi),c=hs(xi,yi+1,zi),d=hs(xi+1,yi+1,zi),
        e=hs(xi,yi,zi+1),f=hs(xi+1,yi,zi+1),g=hs(xi,yi+1,zi+1),h=hs(xi+1,yi+1,zi+1);
    var x1=a+(b-a)*xf,x2=c+(d-c)*xf,x3=e+(f-e)*xf,x4=g+(h-g)*xf,y1=x1+(x2-x1)*yf,y2=x3+(x4-x3)*yf;
    return y1+(y2-y1)*zf}
  function fbm(x,y,z,o){var s=0,a=.5;for(var i=0;i<o;i++){s+=a*vn(x,y,z);x*=2.03;y*=2.03;z*=2.03;a*=.5}return s/.97}
  function cl(v){return v<0?0:v>1?1:v}
  function sm(a,b,v){v=cl((v-a)/(b-a));return v*v*(3-2*v)}
  function mix(a,b,t){t=cl(t);return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
  function wrap(d){return ((d+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI}

  var PIX={
    mars:function(x,y,z){
      var n=fbm(x*2.5,y*2.5,z*2.5,5),d=fbm(x*5+7,y*5+7,z*5+7,4);
      var c=mix([140,58,32],[214,130,78],n*1.35-.15);
      c=mix(c,[66,28,20],sm(.5,.68,d)*.85);
      c=mix(c,[242,238,244],sm(.86,.93,Math.abs(y)+(n-.5)*.09));
      return c},
    jupiter:function(x,y,z,lon,lat){
      var w=fbm(x*2,y*7,z*2,4),t=y*10+w*1.8,k=.5+.5*Math.sin(t*2.6),k2=.5+.5*Math.sin(t*5.3+1.3);
      var c=mix(mix([238,224,194],[172,114,76],k),[138,80,54],k2*.5*sm(.3,.8,w));
      var dx=wrap(lon-4.0),dy=lat+.3,dd=(dx/.34)*(dx/.34)+(dy/.17)*(dy/.17);
      if(dd<1.6){var sw=.5+.5*Math.sin(Math.atan2(dy,dx)*3+dd*6+w*5);
        c=mix(c,mix([196,72,48],[232,150,110],sw),sm(1.6,.5,dd))}
      return c},
    saturn:function(x,y,z){
      var w=fbm(x*2,y*6,z*2,4),t=y*13+w*.8,k=.5+.5*Math.sin(t*2.4),k2=.5+.5*Math.sin(t*6+2);
      var c=mix(mix([238,218,166],[200,168,112],k),[176,146,100],k2*.35);
      return mix(c,[150,142,126],sm(.75,.98,Math.abs(y))*.7)},
    neptune:function(x,y,z,lon,lat){
      var n=fbm(x*2,y*3,z*2,4),c=mix([26,64,186],[62,112,236],n*1.2);
      c=mix(c,[22,44,150],.5+.5*Math.sin(y*9+n*3)*.5);
      var s=fbm(x*3,y*13,z*3,4);c=mix(c,[232,242,255],sm(.64,.8,s)*.75);
      var dx=wrap(lon-2.2),dy=lat+.35,dd=(dx/.3)*(dx/.3)+(dy/.15)*(dy/.15);
      if(dd<1)c=mix(c,[10,22,92],sm(1,.2,dd)*.9);
      return c}
  };
  var texCache={};
  function makeTex(type){
    if(texCache[type])return texCache[type];
    var W=1024,H=512,c=document.createElement('canvas');c.width=W;c.height=H;
    var g=c.getContext('2d'),im=g.createImageData(W,H),D=im.data,fn=PIX[type];
    for(var py=0;py<H;py++){var lat=(.5-py/H)*Math.PI,co=Math.cos(lat),y=Math.sin(lat);
      for(var px=0;px<W;px++){var lon=px/W*2*Math.PI,col=fn(co*Math.cos(lon),y,co*Math.sin(lon),lon,lat),i=(py*W+px)*4;
        D[i]=col[0];D[i+1]=col[1];D[i+2]=col[2];D[i+3]=255}}
    g.putImageData(im,0,0);
    var t=new THREE.CanvasTexture(c);t.anisotropy=4;return texCache[type]=t}
  function ringTex(){
    var W=1024,c=document.createElement('canvas');c.width=W;c.height=4;var g=c.getContext('2d'),im=g.createImageData(W,4),D=im.data;
    for(var i=0;i<W;i++){var u=i/W,n=vn(u*70,1,2)*.6+vn(u*220,3,4)*.4,a=.35+.6*n;
      a*=sm(0,.06,u)*sm(1,.93,u);
      a*=1-.95*sm(.5,.52,u)*sm(.64,.62,u);
      a*=u<.2?.35:1;
      var col=mix([210,188,146],[150,128,98],n);
      for(var r=0;r<4;r++){var j=(r*W+i)*4;D[j]=col[0];D[j+1]=col[1];D[j+2]=col[2];D[j+3]=cl(a)*255}}
    g.putImageData(im,0,0);return new THREE.CanvasTexture(c)}

  /* ---------- planet data ---------- */
  var P={
    mars:{name:"Mars",sub:"Qizil sayyora",tex:"mars",tilt:25,spin:.06,k:1,atm:[1,.45,.25],
      moons:[{r:.07,d:1.8,s:1.5,c:0x9a8878},{r:.05,d:2.3,s:.9,c:0x887766}],
      facts:[["Diametri","6 779 km"],["Tortishish","Yernikining 38%"],["Sutka","24 s 37 d"],["Yo‘ldoshlari","Fobos, Deymos"]],
      stops:[
        {t:"Yaqinlashish",x:"Temir oksidi, ya’ni zang Marsga qizil rang beradi. Atmosferasi juda siyrak va asosan karbonat angidriddan iborat.",c:[0,.4,4.4]},
        {t:"Ekvator bo‘ylab",x:"Shu yerda Mariner vodiysi bor: uzunligi 4 000 km, chuqurligi 7 km gacha yetadi.",c:[4.2,.1,1.8]},
        {t:"Qutb muzliklari",x:"Qutblarda suv muzi va quruq muz, ya’ni muzlagan karbonat angidrid qatlamlari joylashgan.",c:[.8,4.4,1.5]},
        {t:"Fobos va Deymos",x:"Ikki kichik, kartoshkasimon yo‘ldosh. Ehtimol, Mars tortib olgan asteroidlar.",c:[-4.5,1.2,4]}]},
    jupiter:{name:"Yupiter",sub:"Gaz giganti",tex:"jupiter",tilt:3,spin:.14,k:1.15,atm:[1,.8,.55],
      moons:[{r:.06,d:1.7,s:2.2,c:0xe8d070},{r:.055,d:2.1,s:1.5,c:0xcfc8b8},{r:.09,d:2.6,s:1,c:0x9a8f80},{r:.085,d:3.1,s:.7,c:0x6e665c}],
      facts:[["Diametri","139 820 km"],["Massasi","318 Yer massasi"],["Sutka","9 s 56 d"],["Yo‘ldoshlari","95 ta"]],
      stops:[
        {t:"Gaz giganti",x:"Qattiq yuzasi yo‘q: asosan vodorod va geliydan iborat. Ichkarida bosim chuqurlashgan sari keskin oshadi.",c:[0,.5,4.6]},
        {t:"Bo‘ron kamarlari",x:"Och zonalar va to‘q kamarlar qarama-qarshi yo‘nalishda esadigan shamollar ta’sirida hosil bo‘ladi.",c:[4.4,.2,1.4]},
        {t:"Katta Qizil Dog‘",x:"Yerdan kattaroq bo‘ron. U XIX asrdan beri kuzatiladi va hozir asta kichrayib bormoqda.",c:[-1.5,-1.2,4.4]},
        {t:"Galiley yo‘ldoshlari",x:"Io, Yevropa, Ganimed va Kallisto. Ganimed Merkuriydan ham kattaroq.",c:[-4.8,1.6,3.8]}]},
    saturn:{name:"Saturn",sub:"Halqalar xo‘jayini",tex:"saturn",tilt:27,spin:.12,k:1.7,atm:[1,.88,.55],ring:true,
      moons:[{r:.09,d:3.2,s:.5,c:0xd9a860},{r:.045,d:2.7,s:.9,c:0xdddddd}],
      facts:[["Diametri","116 460 km"],["Zichligi","0,69 g/sm³ (suvdan kam)"],["Sutka","10 s 33 d"],["Halqa kengligi","280 000 km"]],
      stops:[
        {t:"Halqalar xo‘jayini",x:"Saturn suvdan yengil: uni ulkan hovuzga solsangiz, suzib yurardi.",c:[0,1.2,4.2]},
        {t:"Kassini oralig‘i",x:"Halqalar orasidagi 4 800 km kenglikdagi qorong‘i bo‘shliq. Uni Titan va boshqa yo‘ldoshlar tortishi hosil qiladi.",c:[3.6,.9,2.6]},
        {t:"Muz va tosh",x:"Halqalar chang zarrasidan uy kattaligidagi bo‘laklargacha muzdan iborat, qalinligi esa atigi o‘nlab metr.",c:[0,.25,4.8]},
        {t:"Titan",x:"Merkuriydan katta yo‘ldosh. Qalin atmosferasi va metan ko‘llari bor.",c:[-4.4,2,3.2]}]},
    neptune:{name:"Neptun",sub:"Eng chekka dunyo",tex:"neptune",tilt:28,spin:.12,k:1,atm:[.3,.55,1],
      moons:[{r:.07,d:2,s:-1.1,c:0xe0cfc0}],
      facts:[["Diametri","49 244 km"],["Shamol","2 000 km/soat gacha"],["Yil","165 Yer yili"],["Harorat","−214 °C"]],
      stops:[
        {t:"Ko‘k gigant",x:"Yuqori qatlamdagi metan qizil nurni yutadi, shuning uchun sayyora ko‘m-ko‘k ko‘rinadi.",c:[0,.4,4.4]},
        {t:"Eng tez shamollar",x:"Quyosh tizimidagi eng kuchli shamollar ovoz tezligidan yuqori, ya’ni 2 000 km/soatgacha.",c:[4.3,.1,1.6]},
        {t:"Katta Qorong‘i Dog‘",x:"Voyager 2 uni 1989-yilda ko‘rgan. Keyinroq Habbl teleskopi uni yo‘qolgan deb qayd etgan.",c:[-1.2,-1.4,4.2]},
        {t:"Triton",x:"Teskari yo‘nalishda aylanadigan yo‘ldosh, ehtimol Kuyper kamaridan tutib olingan. Azot geyzerlari bor.",c:[-4.6,1.3,3.6]}]}
  };

  /* ---------- three.js scene ---------- */
  var R,scene,cam,pivot,tilt,body,ringM,moons=[],stars,glowM,cur=null,stop=0,zoom=1,raf=0,auto=0,autoT=0,vx=0,vy=0,last=0,intro=0;
  var ptr={},pd=0;
  function init(){
    R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false});
    R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.setClearColor(0x03040b,1);
    scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(45,1,.1,400);
    var sun=new THREE.DirectionalLight(0xfff2e0,1.5);sun.position.set(6,2.5,4);scene.add(sun);
    scene.add(new THREE.AmbientLight(0x2a3050,.35));
    var N=2600,pos=new Float32Array(N*3);
    for(var i=0;i<N;i++){var r=70+Math.random()*60,a=Math.random()*6.283,b=Math.acos(2*Math.random()-1);
      pos[i*3]=r*Math.sin(b)*Math.cos(a);pos[i*3+1]=r*Math.cos(b);pos[i*3+2]=r*Math.sin(b)*Math.sin(a)}
    var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pos,3));
    stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xcfd8ff,size:.5,sizeAttenuation:true,transparent:true,opacity:.9}));
    scene.add(stars);
    onResize();
  }
  function onResize(){if(!R)return;var w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;
    cam.fov=w/h<.8?62:45;cam.updateProjectionMatrix()}
  addEventListener('resize',onResize);

  function build(key){
    var d=P[key];
    pivot=new THREE.Group();tilt=new THREE.Group();tilt.rotation.z=d.tilt*Math.PI/180;pivot.add(tilt);
    body=new THREE.Mesh(new THREE.SphereGeometry(1,96,64),new THREE.MeshStandardMaterial({map:makeTex(d.tex),roughness:.92,metalness:0}));
    tilt.add(body);
    var am=new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,
      uniforms:{col:{value:new THREE.Vector3(d.atm[0],d.atm[1],d.atm[2])}},
      vertexShader:"varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
      fragmentShader:"varying vec3 n;uniform vec3 col;void main(){float i=pow(max(0.0,0.74-dot(n,vec3(0.0,0.0,1.0))),3.0);gl_FragColor=vec4(col*i*1.6,i);}"});
    glowM=new THREE.Mesh(new THREE.SphereGeometry(1.14,64,48),am);pivot.add(glowM);
    ringM=null;
    if(d.ring){var rg=new THREE.RingGeometry(1.32,2.4,160,1),p=rg.attributes.position,uv=rg.attributes.uv,v=new THREE.Vector3();
      for(var i=0;i<p.count;i++){v.fromBufferAttribute(p,i);uv.setXY(i,(v.length()-1.32)/(2.4-1.32),.5)}
      ringM=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({map:ringTex(),transparent:true,side:THREE.DoubleSide,depthWrite:false}));
      ringM.rotation.x=Math.PI/2;tilt.add(ringM)}
    moons=d.moons.map(function(m,i){
      var mesh=new THREE.Mesh(new THREE.SphereGeometry(m.r,24,16),new THREE.MeshStandardMaterial({color:m.c,roughness:1}));
      pivot.add(mesh);return {m:mesh,d:m.d,s:m.s,a:i*2.1,i:(i%2?.18:-.12)}});
    scene.add(pivot);
  }
  function destroy(){
    if(!pivot)return;scene.remove(pivot);
    pivot.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map&&o.material.map.__tmp)o.material.map.dispose();o.material.dispose()}});
    pivot=null;moons=[]}

  /* ---------- tour UI ---------- */
  function setStop(i,instant){
    var d=cur,n=d.stops.length;stop=(i+n)%n;var s=d.stops[stop];
    $('tstep').textContent="Bekat "+(stop+1)+" / "+n;$('ttitle').textContent=s.t;$('ttext').textContent=s.x;
    [].forEach.call($('tdots').children,function(e,j){e.classList.toggle('on',j<=stop)});
    zoom=1;if(instant){tgt.set(s.c[0],s.c[1],s.c[2]).multiplyScalar(d.k)}
    else tgt.set(s.c[0],s.c[1],s.c[2]).multiplyScalar(d.k);
    autoT=0}
  var tgt=new THREE.Vector3(),tmp=new THREE.Vector3();

  function frame(t){
    raf=requestAnimationFrame(frame);
    var dt=Math.min(.05,(t-last)/1000||.016);last=t;
    if(cur){
      body.rotation.y+=cur.spin*dt;
      if(!ptr.n){pivot.rotation.y+=vx;pivot.rotation.x=Math.max(-.7,Math.min(.7,pivot.rotation.x+vy));vx*=.94;vy*=.94;
        if(Math.abs(vx)<1e-4)pivot.rotation.y+=.02*dt}
      moons.forEach(function(o){o.a+=o.s*dt*.5;o.m.position.set(Math.cos(o.a)*o.d,Math.sin(o.a)*o.d*o.i,Math.sin(o.a)*o.d)});
      tmp.copy(tgt).multiplyScalar(zoom);
      cam.position.lerp(tmp,reduce?1:(intro>0?.02:.05));if(intro>0)intro-=dt;
      cam.lookAt(0,0,0);stars.rotation.y+=dt*.004;
      if(auto){autoT+=dt;if(autoT>6.5)setStop(stop+1)}
    }
    R.render(scene,cam)}

  function open(key,from){
    if(!window.THREE){alert&&0;return}
    cur=P[key];from&&(open.from=from);
    if(!R)init();
    ov.hidden=false;document.documentElement.style.overflow='hidden';window.__kp=true;
    load.classList.remove('off');
    $('tsub').textContent=cur.sub;$('tname').textContent=cur.name;
    $('tfacts').innerHTML=cur.facts.map(function(f){return "<div><small>"+f[0]+"</small><b>"+f[1]+"</b></div>"}).join('');
    $('tdots').innerHTML=cur.stops.map(function(_,i){return "<i data-i='"+i+"'></i>"}).join('');
    auto=0;$('tauto').classList.remove('on');$('tauto').textContent="▶ Avto";
    pivot=null;
    setTimeout(function(){
      build(key);vx=vy=0;pivot.rotation.set(.12,0,0);zoom=1;
      setStop(0,true);cam.position.copy(tgt).multiplyScalar(reduce?1:7);intro=1.6;
      onResize();last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
      load.classList.add('off');$('tclose').focus()},60)}
  function close(){
    cancelAnimationFrame(raf);ov.hidden=true;document.documentElement.style.overflow='';window.__kp=false;
    destroy();cur=null;if(open.from)open.from.focus()}

  [].forEach.call(document.querySelectorAll('.card[data-planet]'),function(c){
    c.addEventListener('click',function(){open(c.dataset.planet,c)});
    c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(c.dataset.planet,c)}})});
  $('tclose').addEventListener('click',close);
  addEventListener('keydown',function(e){if(ov.hidden)return;
    if(e.key==='Escape')close();else if(e.key==='ArrowRight')setStop(stop+1);else if(e.key==='ArrowLeft')setStop(stop-1)});
  $('tnext').addEventListener('click',function(){setStop(stop+1)});
  $('tprev').addEventListener('click',function(){setStop(stop-1)});
  $('tauto').addEventListener('click',function(){auto=!auto;this.classList.toggle('on',!!auto);this.textContent=auto?"❚❚ To‘xtatish":"▶ Avto";autoT=0});
  $('tdots').addEventListener('click',function(e){var i=e.target.dataset&&e.target.dataset.i;if(i!=null)setStop(+i)});

  /* drag to rotate, wheel / pinch to zoom */
  cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);ptr[e.pointerId]=[e.clientX,e.clientY];ptr.n=(ptr.n||0)+1;pd=0});
  cv.addEventListener('pointermove',function(e){
    var p=ptr[e.pointerId];if(!p||!pivot)return;
    if(ptr.n===2){var ks=Object.keys(ptr).filter(function(k){return k!=='n'}),a=ptr[ks[0]],b=ptr[ks[1]];
      if(e.pointerId==ks[0])a=[e.clientX,e.clientY];else b=[e.clientX,e.clientY];
      var d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom=Math.max(.55,Math.min(2.4,zoom*pd/d));pd=d}
    else{var dx=e.clientX-p[0],dy=e.clientY-p[1];pivot.rotation.y+=dx*.006;pivot.rotation.x=Math.max(-.7,Math.min(.7,pivot.rotation.x+dy*.004));vx=dx*.0006;vy=dy*.0004}
    ptr[e.pointerId]=[e.clientX,e.clientY]});
  function up(e){if(ptr[e.pointerId]){delete ptr[e.pointerId];ptr.n=Math.max(0,ptr.n-1);pd=0}}
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',function(e){e.preventDefault();zoom=Math.max(.55,Math.min(2.4,zoom*(1+e.deltaY*.0012)))},{passive:false});
})();
