(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* marquee: duplicate for seamless loop */
  var tr=document.getElementById('track'); tr.innerHTML+=tr.innerHTML;

  /* starfield */
  var cv=document.getElementById('stars'),cx=cv.getContext('2d'),W,H,stars=[],mx=0,my=0,speed=0,tgt=0,lastY=scrollY;
  function size(){var d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);
    var n=Math.round(W*H/5200);stars=[];for(var i=0;i<n;i++)stars.push({x:(Math.random()-.5)*W*2,y:(Math.random()-.5)*H*2,z:Math.random()*W,h:Math.random()<.2?170:(Math.random()<.5?260:190)})}
  size();addEventListener('resize',size);
  function draw(){
    if(window.__kp){requestAnimationFrame(draw);return}
    speed+=(tgt-speed)*.06;tgt*=.92;
    cx.fillStyle='rgba(5,6,15,'+(speed>6?.28:.7)+')';cx.fillRect(0,0,W,H);
    var cxn=W/2+mx*30,cyn=H/2+my*30;
    for(var i=0;i<stars.length;i++){var s=stars[i];
      s.z-=.5+speed;if(s.z<=1){s.z=W;s.x=(Math.random()-.5)*W*2;s.y=(Math.random()-.5)*H*2}
      var k=W/s.z,x=cxn+s.x*k*.5,y=cyn+s.y*k*.5,r=Math.max(.3,(1-s.z/W)*2.2);
      if(x<0||x>W||y<0||y>H)continue;
      cx.strokeStyle='hsla('+s.h+',90%,'+(70+r*10)+'%,'+Math.min(1,.3+r/2)+')';cx.fillStyle=cx.strokeStyle;
      if(speed>2){var k2=W/(s.z+speed*6);cx.lineWidth=r;cx.beginPath();cx.moveTo(x,y);cx.lineTo(cxn+s.x*k2*.5,cyn+s.y*k2*.5);cx.stroke()}
      else{cx.beginPath();cx.arc(x,y,r,0,6.283);cx.fill()}
    }
    requestAnimationFrame(draw)
  }
  if(reduce){cx.fillStyle='#05060f';cx.fillRect(0,0,W,H);stars.forEach(function(s){cx.fillStyle='#cfd6ff';cx.fillRect(W/2+s.x*.25,H/2+s.y*.25,1.4,1.4)})}
  else draw();

  /* cursor glow + parallax */
  var glow=document.getElementById('glow'),gx=innerWidth/2,gy=innerHeight/3,tx=gx,ty=gy;
  addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY;mx=e.clientX/W-.5;my=e.clientY/H-.5});
  (function g(){gx+=(tx-gx)*.12;gy+=(ty-gy)*.12;glow.style.transform='translate('+gx+'px,'+gy+'px)';requestAnimationFrame(g)})();

  /* scroll: warp speed, route progress */
  var route=document.getElementById('route'),steps=[].slice.call(route.querySelectorAll('.step'));
  function onScroll(){
    tgt=Math.min(14,tgt+Math.abs(scrollY-lastY)*.18);lastY=scrollY;
    var r=route.getBoundingClientRect(),p=(innerHeight*.6-r.top)/r.height;p=Math.max(0,Math.min(1,p));
    route.style.setProperty('--p',(p*100)+'%');
    steps.forEach(function(s){var b=s.getBoundingClientRect();s.classList.toggle('on',b.top<innerHeight*.6)})
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  /* reveal on scroll */
  var rv=[].slice.call(document.querySelectorAll('.rv'));
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('pre');io.unobserve(e.target)}})},{threshold:.12});
    rv.forEach(function(el,i){var b=el.getBoundingClientRect();if(b.top>innerHeight){el.classList.add('pre');el.style.transitionDelay=(i%4)*70+'ms'}io.observe(el)})
  }

  /* 3D tilt cards */
  [].forEach.call(document.querySelectorAll('.card'),function(c){
    c.addEventListener('pointermove',function(e){var b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
      c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%');
      if(!reduce)c.style.transform='perspective(800px) rotateY('+((x-.5)*16)+'deg) rotateX('+((.5-y)*16)+'deg) translateY(-6px)'});
    c.addEventListener('pointerleave',function(){c.style.transform=''})
  });

  /* counters */
  var cio=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;cio.unobserve(e.target);
    var el=e.target,n=+el.dataset.n,t0=performance.now(),d=1800;
    (function f(t){var k=Math.min(1,(t-t0)/d),v=Math.round(n*(1-Math.pow(1-k,4)));el.textContent=v.toLocaleString('uz-UZ').replace(/ /g,' ');if(k<1)requestAnimationFrame(f)})(t0)})},{threshold:.6});
  [].forEach.call(document.querySelectorAll('[data-n]'),function(el){
    if(reduce){el.textContent=(+el.dataset.n).toLocaleString('uz-UZ')}else cio.observe(el)});
})();
