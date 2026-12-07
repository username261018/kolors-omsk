/* Колорс motion: header offset, menu, click-to-load map, reveals, word rise, glow line, final panel, pointer light */
(function(){
  var d=document, h=d.documentElement, on=h.classList.contains('m-on');
  var bar=d.querySelector('.top'), pad=d.querySelector('.top-pad');
  function topH(){ if(!bar) return; var v=bar.offsetHeight; h.style.setProperty('--top-h', v+'px'); if(pad) pad.style.height=v+'px'; }
  topH(); if('ResizeObserver' in window && bar) new ResizeObserver(topH).observe(bar); else addEventListener('resize', topH);

  var btn=d.querySelector('.burger'), menu=d.getElementById('menu');
  function shut(){ menu.classList.remove('open'); btn.setAttribute('aria-expanded','false'); }
  if(btn && menu){
    btn.addEventListener('click', function(){ var o=menu.classList.toggle('open'); btn.setAttribute('aria-expanded', o?'true':'false'); });
    menu.addEventListener('click', function(e){ if(e.target.closest('a')) shut(); });
    d.addEventListener('keydown', function(e){ if(e.key==='Escape' && menu.classList.contains('open')){ shut(); btn.focus(); } });
  }

  d.querySelectorAll('[data-map]').forEach(function(b){
    b.addEventListener('click', function(){
      var box=b.closest('.map'), f=d.createElement('iframe');
      f.src=b.getAttribute('data-map'); f.title='Карта'; f.loading='lazy'; f.setAttribute('allowfullscreen','');
      box.innerHTML=''; box.appendChild(f); box.classList.add('live');
    });
  });

  if(!on){ h.classList.add('m-ready'); return; }

  d.querySelectorAll('[data-split]').forEach(function(el){
    var parts=[].slice.call(el.childNodes), txt=el.textContent.replace(/\s+/g,' ').trim(), k=0;
    el.setAttribute('aria-label', txt);
    function wrap(node){
      if(node.nodeType===3){
        var frag=d.createDocumentFragment();
        node.textContent.split(/( +)/).forEach(function(s){
          if(!s) return; if(/^ +$/.test(s)){ frag.appendChild(d.createTextNode(' ')); return; }
          var o=d.createElement('span'); o.className='w'; o.setAttribute('aria-hidden','true');
          var i=d.createElement('span'); i.className='wi'; i.style.setProperty('--wi', k++); i.textContent=s; o.appendChild(i); frag.appendChild(o);
        });
        node.parentNode.replaceChild(frag, node);
      } else if(node.nodeType===1 && !node.classList.contains('w')){ node.setAttribute('aria-hidden','true'); [].slice.call(node.childNodes).forEach(wrap); }
    }
    parts.forEach(wrap);
  });
  d.querySelectorAll('[data-stagger]').forEach(function(g){ [].forEach.call(g.children, function(c,i){ c.style.setProperty('--i', i); }); });

  var list=[].slice.call(d.querySelectorAll('[data-rv],[data-split]'));
  function reveal(el){
    if(el.classList.contains('in')) return; el.classList.add('in');
    if(el.getAttribute('data-rv')==='photo' || el.getAttribute('data-rv')==='pin'){
      var fin=function(){ el.classList.add('done'); };
      el.addEventListener('transitionend', function f(){ fin(); el.removeEventListener('transitionend', f); }); setTimeout(fin, 1800);
    }
    if(el.hasAttribute('data-marks')) assemble(el);
  }
  function sweep(){ var vh=innerHeight; list.forEach(function(el){ if(!el.classList.contains('in') && el.getBoundingClientRect().top < vh) reveal(el); }); }
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ reveal(e.target); io.unobserve(e.target); } }); }, {rootMargin:'0px 0px -6% 0px'});
    list.forEach(function(el){ io.observe(el); });
  } else list.forEach(reveal);

  var NOISE='/\\|#+=*<>';
  function assemble(el){
    var twin=el.querySelector('.mk-tw'), real=el.querySelector('.mk-real'); if(!twin||!real) return;
    var t=real.textContent, n=0, steps=12;
    (function tick(){ n++; var k=Math.floor(t.length*n/steps), s=t.slice(0,k);
      for(var i=k;i<t.length;i++) s+= t[i]===' ' ? ' ' : NOISE[(i+n)%NOISE.length];
      twin.textContent=s; if(n<steps) setTimeout(tick, 42); else el.classList.add('mk-done'); })();
  }

  var glow=d.querySelector('[data-glow]'), gw=[];
  if(glow){ var gt=glow.textContent.replace(/\s+/g,' ').trim(); glow.setAttribute('aria-label', gt);
    glow.innerHTML=gt.split(' ').map(function(w){ return '<span aria-hidden="true">'+w+'</span>'; }).join(' '); gw=[].slice.call(glow.children); }
  var panel=d.querySelector('[data-panel]'), busy=false, later=null;
  function frame(){
    busy=false; var vh=innerHeight;
    if(gw.length){ var r=glow.getBoundingClientRect(), p=Math.min(1, Math.max(0, (vh*0.92 - r.top)/(vh*0.5))), lit=Math.round(p*gw.length);
      gw.forEach(function(s,i){ s.style.opacity = i<lit ? 1 : .3; }); }
    if(panel){ var t=panel.getBoundingClientRect().top, q=Math.min(1, Math.max(0, (vh - t)/(vh*0.45))); panel.style.setProperty('--fx', (48*(1-q)).toFixed(1)+'px'); }
    if(!later) later=setTimeout(function(){ later=null; sweep(); }, 120);
  }
  function onScroll(){ if(!busy){ busy=true; requestAnimationFrame(frame); } }
  addEventListener('scroll', onScroll, {passive:true}); addEventListener('resize', onScroll);
  addEventListener('load', sweep); addEventListener('hashchange', function(){ setTimeout(sweep, 60); });
  addEventListener('beforeprint', function(){ list.forEach(reveal); });

  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    var spot=d.querySelector('.spot'), tilt=[].slice.call(d.querySelectorAll('[data-tilt]')), mx=0, my=0, raf=0;
    addEventListener('pointermove', function(e){ mx=e.clientX; my=e.clientY; if(raf) return; raf=requestAnimationFrame(function(){ raf=0;
      if(spot) spot.style.transform='translate('+(mx-320)+'px,'+(my-320)+'px)';
      tilt.forEach(function(t){ var r=t.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
        var dx=(mx-(r.left+r.width/2))/innerWidth, dy=(my-(r.top+r.height/2))/innerHeight;
        t.style.transform='rotate('+(dx*4).toFixed(2)+'deg) translate('+(dx*8).toFixed(1)+'px,'+(dy*8).toFixed(1)+'px)'; }); }); }, {passive:true});
  }
  setTimeout(function(){ h.classList.add('m-ready'); sweep(); frame(); }, 300);
})();
