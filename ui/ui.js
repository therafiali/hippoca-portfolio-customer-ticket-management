/*
 * Hippoca UI kit. Plain JavaScript, no dependencies. Include ui.css and ui.js on any page.
 *
 *  HUI.scan(root)          Animate numbers: <span data-countup="94" data-decimals="0">94</span>
 *  HUI.spotlight()         Cursor glow on any element with data-spotlight (call once)
 *  HUI.marquee(root)       Endless scrolling strip: <div data-marquee><div class="hui-track">items</div></div>
 *  HUI.confetti(x, y, n)   Burst of confetti at screen coordinates
 *  HUI.palette(getItems)   Command menu. getItems returns [{group,label,hint,run}]. Returns {open,close,toggle}
 *  HUI.skeleton()          HTML for a loading placeholder
 *  HUI.avatars(names, max) HTML for an overlapping avatar group
 *  Tooltip: add data-tip="Text" to any element
 */
(function(w,d){
'use strict';
var UI={},reduce=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}

UI.countUp=function(el){
 var to=parseFloat(el.getAttribute('data-countup')),dec=parseInt(el.getAttribute('data-decimals')||'0',10);
 if(isNaN(to))return;
 if(reduce){el.textContent=to.toFixed(dec);return;}
 var t0=null;el.textContent=(0).toFixed(dec);
 function f(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/900),e=1-Math.pow(1-p,3);el.textContent=(to*e).toFixed(dec);if(p<1)w.requestAnimationFrame(f);}
 w.requestAnimationFrame(f);
};
UI.scan=function(root){
 var els=(root||d).querySelectorAll('[data-countup]:not([data-done])');
 [].forEach.call(els,function(el){
  el.setAttribute('data-done','1');
  if('IntersectionObserver' in w){var io=new IntersectionObserver(function(en){if(en[0].isIntersecting){io.disconnect();UI.countUp(el);}});io.observe(el);}
  else UI.countUp(el);
 });
};

var spot=false;
UI.spotlight=function(){
 if(spot)return;spot=true;
 d.addEventListener('mousemove',function(e){
  var el=e.target.closest&&e.target.closest('[data-spotlight]');if(!el)return;
  var r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px');
 },{passive:true});
};

UI.marquee=function(root){
 [].forEach.call((root||d).querySelectorAll('[data-marquee]:not([data-done])'),function(m){
  m.setAttribute('data-done','1');var t=m.querySelector('.hui-track');if(!t)return;
  t.innerHTML+=t.innerHTML;t.setAttribute('aria-hidden','false');
 });
};

UI.confetti=function(x,y,n){
 if(reduce)return;n=n||42;var cols=['#A8E45B','#0B5558','#8ED442','#69A9F7','#F3A33B'];
 for(var i=0;i<n;i++){(function(i){
  var s=d.createElement('i');s.className='hui-conf';
  var sz=6+Math.random()*6;
  s.style.cssText='left:'+x+'px;top:'+y+'px;width:'+sz+'px;height:'+(sz*.5)+'px;background:'+cols[i%cols.length];
  d.body.appendChild(s);
  var a=Math.random()*Math.PI*2,v=90+Math.random()*190;
  var an=s.animate([{transform:'translate(0,0) rotate(0deg)',opacity:1},{transform:'translate('+(Math.cos(a)*v)+'px,'+(Math.sin(a)*v+170)+'px) rotate('+(Math.random()*720)+'deg)',opacity:0}],{duration:950+Math.random()*500,easing:'cubic-bezier(.2,.7,.3,1)'});
  an.onfinish=function(){s.remove();};
 })(i);}
};

UI.palette=function(getItems){
 var ov,inp,list,cur=[],idx=0,isOpen=false,last=null;
 function build(){
  ov=d.createElement('div');ov.className='hui-pal';ov.hidden=true;
  ov.innerHTML='<div class="hui-pal-box" role="dialog" aria-modal="true" aria-label="Command menu"><input class="hui-pal-in" placeholder="Search pages, tickets and articles" aria-label="Search commands" autocomplete="off"><div class="hui-pal-list" role="listbox"></div><div class="hui-pal-foot"><span>Up and down to move</span><span>Enter to open</span><span>Esc to close</span></div></div>';
  d.body.appendChild(ov);inp=ov.querySelector('input');list=ov.querySelector('.hui-pal-list');
  ov.addEventListener('mousedown',function(e){if(e.target===ov)close();});
  inp.addEventListener('input',function(){idx=0;draw();});
  list.addEventListener('click',function(e){var b=e.target.closest('[data-i]');if(b)pick(+b.dataset.i);});
  ov.addEventListener('keydown',function(e){
   if(e.key==='Escape'){e.preventDefault();close();}
   else if(e.key==='ArrowDown'){e.preventDefault();idx=Math.min(cur.length-1,idx+1);mark();}
   else if(e.key==='ArrowUp'){e.preventDefault();idx=Math.max(0,idx-1);mark();}
   else if(e.key==='Enter'){e.preventDefault();pick(idx);}
  });
 }
 function draw(){
  var q=inp.value.toLowerCase().trim(),items=getItems();
  cur=items.filter(function(x){return !q||(x.label+' '+(x.hint||'')+' '+x.group).toLowerCase().indexOf(q)>-1;}).slice(0,40);
  var g='',h='';
  cur.forEach(function(x,i){if(x.group!==g){g=x.group;h+='<div class="hui-pal-g">'+esc(g)+'</div>';}
   h+='<button type="button" class="hui-pal-i" role="option" data-i="'+i+'"><span>'+esc(x.label)+'</span><em>'+esc(x.hint||'')+'</em></button>';});
  list.innerHTML=h||'<div class="hui-pal-empty">Nothing matches "'+esc(inp.value)+'". Try a ticket number or an article title.</div>';
  mark();
 }
 function mark(){var b=list.querySelectorAll('.hui-pal-i');[].forEach.call(b,function(el,i){el.classList.toggle('on',i===idx);el.setAttribute('aria-selected',i===idx);if(i===idx)el.scrollIntoView({block:'nearest'});});}
 function pick(i){var x=cur[i];if(!x)return;close();x.run();}
 function open(){if(!ov)build();last=d.activeElement;ov.hidden=false;isOpen=true;inp.value='';idx=0;draw();inp.focus();}
 function close(){if(!ov)return;ov.hidden=true;isOpen=false;if(last&&last.focus)last.focus();}
 return {open:open,close:close,toggle:function(){isOpen?close():open();},isOpen:function(){return isOpen;}};
};

UI.skeleton=function(){
 return '<div class="hui-skel" aria-busy="true" aria-label="Loading"><i class="s1"></i><i class="s2"></i><div class="sk-row"><i></i><i></i><i></i><i></i></div><div class="sk-row two"><i class="tall"></i><i class="tall"></i></div></div>';
};

var TONES=['#E8F5F0|#0B5558','#EAF3FF|#1769B0','#FFF4DE|#A65A00','#F3ECFB|#6B3FA0','#FEECEC|#C83232','#E8F7EC|#167A3D'];
UI.avatars=function(names,max){
 max=max||4;var out=names.slice(0,max).map(function(n){var h=0;for(var i=0;i<n.length;i++)h+=n.charCodeAt(i);var c=TONES[h%6].split('|');
  return '<span class="hui-av" data-tip="'+esc(n)+'" style="background:'+c[0]+';color:'+c[1]+'">'+esc(n.split(' ').map(function(x){return x[0];}).join(''))+'</span>';}).join('');
 if(names.length>max)out+='<span class="hui-av more">+'+(names.length-max)+'</span>';
 return '<span class="hui-avs">'+out+'</span>';
};

w.HUI=UI;
})(window,document);
