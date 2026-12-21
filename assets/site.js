/* CapirAI Studio: ticker pause, course chooser, particle hero. Own script, no third parties. Pages work without it. */
(function(){
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ticker pause */
var tick=document.getElementById('tick'),tbtn=document.getElementById('tickbtn');
if(tick&&tbtn){
  var lpause=tbtn.textContent,lplay=tbtn.getAttribute('data-play')||'Play';
  tbtn.addEventListener('click',function(){
    var p=tick.classList.toggle('paused');
    tbtn.textContent=p?lplay:lpause;
  });
}

/* course chooser: situations are tabs (ARIA tabs pattern, arrow keys move) */
var tabs=[].slice.call(document.querySelectorAll('.situation'));
function pick(i,focus){
  tabs.forEach(function(t,j){
    var on=j===i;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;
    document.getElementById(t.getAttribute('aria-controls')).hidden=!on;
  });
  if(focus)tabs[i].focus();
}
tabs.forEach(function(t,i){
  t.addEventListener('click',function(){pick(i)});
  t.addEventListener('keydown',function(e){
    var k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];
    if(e.key==='Home')k=-i;if(e.key==='End')k=tabs.length-1-i;
    if(k!==undefined){e.preventDefault();pick((i+k+tabs.length)%tabs.length,true);}
  });
});
/* a link to #c-policy etc. opens that course */
function fromHash(){
  var id=location.hash.slice(1);
  tabs.forEach(function(t,i){if(t.getAttribute('aria-controls')===id)pick(i);});
}
fromHash();window.addEventListener('hashchange',fromHash);

/* particle hero (lifted from the current site; mint only) */
var cv0=document.getElementById('stage');
if(!reduce&&cv0){
  var cv=cv0,ctx=cv.getContext('2d');
  var W,H,dpr,particles=[],targets=[],mouse={x:-9999,y:-9999},TOP=0,BOT=0;
  var navEl=document.querySelector('.hero .nav'),uiEl=document.querySelector('.heroui .wrap');
  /* the word only uses the space between the nav and the headline block, so it never sits behind the text */
  function area(){
    var r=cv.getBoundingClientRect();
    TOP=navEl?navEl.getBoundingClientRect().bottom-r.top+8:0;
    BOT=uiEl?uiEl.getBoundingClientRect().top-r.top-24:H*0.6;
  }
  var words=document.documentElement.lang.indexOf('it')===0?['capire','comprendere','CapirAI']:['capire','to understand','CapirAI'],wi=0;
  var hues=[[53,227,155]],ci=0;

  function size(){
    dpr=Math.min(window.devicePixelRatio||1,2);
    W=cv.clientWidth;H=cv.clientHeight;
    if(!W||!H)return; /* page not laid out yet (e.g. background tab): wait for the next resize */
    cv.width=W*dpr;cv.height=H*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    build(words[wi]);
  }
  function build(word){
    area();
    var off=document.createElement('canvas');
    off.width=W;off.height=H;
    var o=off.getContext('2d');
    var room=BOT-TOP;
    var fs=Math.min(room*0.8,180);
    o.font='700 '+fs+'px "Instrument Sans", sans-serif';
    var tw=o.measureText(word).width;
    if(tw>W*0.9){fs=fs*W*0.9/tw;o.font='700 '+fs+'px "Instrument Sans", sans-serif';}
    o.fillStyle='#fff';
    o.textAlign='center';o.textBaseline='middle';
    if(room>=48)o.fillText(word,W/2,TOP+room/2);
    var data=o.getImageData(0,0,W,H).data;
    var gap=Math.max(4,Math.round(W/260));
    targets=[];
    for(var y=0;y<H;y+=gap){for(var x=0;x<W;x+=gap){
      if(data[(y*W+x)*4+3]>128){targets.push({x:x,y:y});}
    }}
    while(particles.length<targets.length){
      particles.push({x:Math.random()*W,y:TOP+Math.random()*Math.max(BOT-TOP,1),vx:0,vy:0,tx:0,ty:0,s:Math.random()*1.1+0.5});
    }
    particles.length=targets.length;
    for(var i=0;i<particles.length;i++){particles[i].tx=targets[i].x;particles[i].ty=targets[i].y;}
  }
  function frame(){
    ctx.clearRect(0,0,W,H);
    var c=hues[ci];
    for(var i=0;i<particles.length;i++){
      var p=particles[i];
      p.vx+=(p.tx-p.x)*0.012;p.vy+=(p.ty-p.y)*0.012;
      var mx=p.x-mouse.x,my=p.y-mouse.y,d2=mx*mx+my*my;
      if(d2<12000){var f=(12000-d2)/12000,d=Math.sqrt(d2)||1;p.vx+=(mx/d)*f*4.2;p.vy+=(my/d)*f*4.2;}
      p.vx*=0.86;p.vy*=0.86;p.x+=p.vx;p.y+=p.vy;
      if(p.y>BOT){p.y=BOT;p.vy=0;}
      var sp=Math.min(Math.abs(p.vx)+Math.abs(p.vy),6)/6;
      ctx.fillStyle='rgba('+Math.round(c[0]+(255-c[0])*sp)+','+Math.round(c[1]+(255-c[1])*sp)+','+Math.round(c[2]+(255-c[2])*sp)+',0.92)';
      ctx.fillRect(p.x,p.y,p.s,p.s);
    }
    requestAnimationFrame(frame);
  }
  cv.addEventListener('pointermove',function(e){
    var r=cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top;
  });
  cv.addEventListener('pointerleave',function(){mouse.x=-9999;mouse.y=-9999;});
  window.addEventListener('resize',function(){clearTimeout(window.__rz);window.__rz=setTimeout(size,180);});
  (document.fonts&&document.fonts.load?document.fonts.load('700 40px "Instrument Sans"'):Promise.resolve()).then(size,size);frame();
  setInterval(function(){wi=(wi+1)%words.length;ci=(ci+1)%hues.length;if(W&&H)build(words[wi]);},4200);
}
})();
