(function(){
'use strict';
var reduz=matchMedia('(prefers-reduced-motion: reduce)').matches;
var touch=matchMedia('(hover: none)').matches;

// barra de progresso
var bar=document.createElement('div');bar.id='fx-progress';document.body.appendChild(bar);
addEventListener('scroll',function(){var h=document.documentElement;var p=h.scrollTop/((h.scrollHeight-h.clientHeight)||1);bar.style.width=(p*100)+'%';},{passive:true});

// partículas de fundo
if(!reduz){
 var c=document.createElement('canvas');c.id='fx-canvas';document.body.prepend(c);
 var x=c.getContext('2d'),W,H,pts=[],N=innerWidth<820?28:60,m={x:-999,y:-999};
 function rs(){W=c.width=innerWidth;H=c.height=innerHeight}rs();addEventListener('resize',rs);
 for(var i=0;i<N;i++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:Math.random()*1.6+.6});
 addEventListener('pointermove',function(e){m.x=e.clientX;m.y=e.clientY},{passive:true});
 (function loop(){
  x.clearRect(0,0,W,H);
  if(!document.hidden){
   for(var i=0;i<N;i++){var p=pts[i];p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
    x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fillStyle='rgba(52,211,153,.7)';x.fill();
    for(var j=i+1;j<N;j++){var q=pts[j],dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy;if(d<14000){x.strokeStyle='rgba(16,185,129,'+(.18*(1-d/14000))+')';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke();}}
    var mx=p.x-m.x,my=p.y-m.y,md=mx*mx+my*my;if(md<20000){x.strokeStyle='rgba(56,189,248,'+(.4*(1-md/20000))+')';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(m.x,m.y);x.stroke();}
   }
  }
  requestAnimationFrame(loop);
 })();
}

// reveal escalonado
var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('fx-in');io.unobserve(e.target);}})},{threshold:.08}):null;
var SEL='.painel-telemetria,.painel-log,.terminal-codigo,.cartao-cdp,.cartao-loja,.painel-wl,.mesa-despacho fieldset,.bloco-stat,.aviso-protocolo,.item-historico-patente,.lista-comandos button,.secao-topo';
function scan(root){
 root.querySelectorAll(SEL).forEach(function(el,i){
  if(el.dataset.fx)return;el.dataset.fx=1;
  if(!io||reduz)return;
  el.classList.add('fx-reveal');el.style.transitionDelay=Math.min(i%8,7)*60+'ms';io.observe(el);
 });
}
scan(document);
var t;new MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){scan(document)},60)}).observe(document.body,{childList:true,subtree:true});
// garante que abas recém-exibidas revelem
document.addEventListener('click',function(){setTimeout(function(){document.querySelectorAll('.fx-reveal:not(.fx-in)').forEach(function(el){if(el.offsetParent){io&&io.unobserve(el);io.observe(el)}})},120)});

// ripple nos botões
document.addEventListener('pointerdown',function(e){
 var b=e.target.closest&&e.target.closest('button');if(!b||b.disabled||reduz)return;
 var r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)/ 4,d=document.createElement('span');
 d.className='fx-ripple';d.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
 if(getComputedStyle(b).position==='static')b.style.position='relative';
 b.style.overflow='hidden';b.appendChild(d);setTimeout(function(){d.remove()},600);
});

// tilt 3D (só mouse)
if(!touch&&!reduz){
 document.addEventListener('pointermove',function(e){
  var el=e.target.closest&&e.target.closest('.cartao-loja,.cartao-cdp,.bloco-stat');
  if(!el)return;var r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
  el.style.transform='perspective(800px) rotateX('+(-py*6)+'deg) rotateY('+(px*8)+'deg) translateY(-4px)';
 });
 document.addEventListener('pointerout',function(e){var el=e.target.closest&&e.target.closest('.cartao-loja,.cartao-cdp,.bloco-stat');if(el&&!el.contains(e.relatedTarget))el.style.transform='';});
}

// contador animado nos números
function count(el){
 var v=el.textContent.trim();if(!/^\d+$/.test(v)||reduz)return;
 var to=+v,st=performance.now();(function f(n){var k=Math.min((n-st)/900,1);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f);})(st);
}
document.querySelectorAll('.bloco-stat strong').forEach(count);
})();
