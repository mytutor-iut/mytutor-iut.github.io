/* Animations de la vitrine MyTutor — GSAP (ScrollTrigger, SplitText) + Lenis. Rien ici ne touche à l'application. */
(function(){
var root=document.documentElement;
function stop(){root.classList.remove('anim')}
if(!window.gsap||!window.ScrollTrigger||!window.SplitText||!window.Lenis||matchMedia('(prefers-reduced-motion: reduce)').matches){stop();return}
gsap.registerPlugin(ScrollTrigger,SplitText);
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

/* défilement doux */
var lenis=new Lenis({lerp:.09,wheelMultiplier:.9});
lenis.on('scroll',ScrollTrigger.update);
gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0);
$$('a[href*="#"]').forEach(function(a){a.addEventListener('click',function(e){var h=a.getAttribute('href').split('#')[1];var el=h&&document.getElementById(h);if(!el||a.pathname!==location.pathname)return;e.preventDefault();lenis.scrollTo(el,{offset:-60,duration:1.3})})});

/* barre de progression */
var bar=document.createElement('div');bar.className='prog';document.body.appendChild(bar);
gsap.to(bar,{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.2}});

/* en-tête : se range en descendant, revient en remontant */
var top=$('header.top');
if(top)ScrollTrigger.create({start:80,end:'max',onUpdate:function(s){gsap.to(top,{yPercent:s.direction===1?-100:0,duration:.35,ease:'power2.out',overwrite:true})},onLeaveBack:function(){gsap.to(top,{yPercent:0,duration:.3,overwrite:true})}});

/* titres : mot par mot, derrière un masque */
function words(el,vars){
  var sp=new SplitText(el,{type:'words',mask:'words',wordsClass:'w'});
  return {split:sp,from:Object.assign({yPercent:105,duration:1,ease:'power4.out',stagger:.07},vars||{})};
}

/* accueil */
var intro=root.classList.contains('pre'),gl=null;
document.fonts.ready.then(function(){
  root.classList.remove('anim');
  /* strates plein écran (WebGL), derrière le texte */
  var host=$('#gl'),itr={v:0};
  if(host&&window.mountLattice){try{gl=mountLattice(host,{speed:.9,intro:0})}catch(e){}}
  if(!gl)itr.v=1;
  var w=words($('.hero3 h1'),{stagger:.1,duration:1.3});
  var tl=gsap.timeline({paused:true,defaults:{ease:'power3.out'}});
  tl.from('.n3 > *',{y:-14,opacity:0,duration:.9,stagger:.1},.1)
    .from(w.split.words,w.from,.2)
    .from('.p3',{y:20,opacity:0,duration:1},.85)
    .from('.dn',{scale:0,duration:.8,ease:'back.out(1.7)'},1.15)
    .to(itr,{v:1,duration:2.8,ease:'power2.inOut',onUpdate:function(){if(gl)gl.setIntro(itr.v)},onComplete:sortie},0);
  /* en défilant : le texte monte et s'efface, l'anneau recule */
  function sortie(){
    gsap.to('.t3,.p3',{yPercent:-30,opacity:0,ease:'none',scrollTrigger:{trigger:'.hero3',start:'top top',end:'65% top',scrub:true}});
    if(gl)ScrollTrigger.create({trigger:'.hero3',start:'top top',end:'bottom top',scrub:true,onUpdate:function(s){gl.setScroll(s.progress)}});
  }
  /* écran d'entrée : un trait dessine le logo sur fond clair, le fond devient nuit, puis l'ouverture */
  if(intro){
    var ps=$$('#pre path');ps.forEach(function(p){var L=p.getTotalLength();gsap.set(p,{strokeDasharray:L,strokeDashoffset:L})});
    var lo=gsap.timeline({onComplete:function(){root.classList.remove('pre')}});
    lo.to(ps,{strokeDashoffset:0,duration:1.1,ease:'power2.inOut',stagger:.18})
      .to('#pre',{backgroundColor:'#0A1D33',duration:.7,ease:'power1.inOut'},'>-.05')
      .to('.pm',{stroke:'#fff',duration:.7},'<')
      .add(function(){tl.play()},'>-.1')
      .to('#pre',{opacity:0,duration:.9,ease:'power1.out'},'>');
  }else tl.play();
  var pz=$('.pz');
  if(pz)pz.addEventListener('click',function(){var p=pz.getAttribute('aria-pressed')!=='true';pz.setAttribute('aria-pressed',p);pz.textContent=p?'Reprendre l’animation':'Mettre en pause l’animation';if(gl)gl.setSpeed(p?0:.9)});
  $$('.band h2').forEach(function(h){var x=words(h);gsap.from(x.split.words,Object.assign({scrollTrigger:{trigger:h,start:'top 88%'}},x.from))});
  $$('.sec-lead,.about p').forEach(function(p){gsap.from(p,{y:22,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:p,start:'top 90%'}})});
  gsap.from('.faq details',{y:20,opacity:0,duration:.7,stagger:.07,ease:'power3.out',scrollTrigger:{trigger:'.faq',start:'top 85%'}});
  étapes();visite();bouton();
  ScrollTrigger.refresh();
});
setTimeout(stop,3500);

/* étapes : l'écran reste en place, l'image change avec le défilement (ordinateur seulement) */
function étapes(){
  var mm=gsap.matchMedia();
  mm.add('(min-width: 901px) and (min-height: 640px)',function(){
    var sec=$('#fonctionnement'),ol=$('.steps',sec),li=$$('li',ol),head=$$('h2,.sec-lead',sec);
    var wrap=document.createElement('div');wrap.className='pinwrap';
    var left=document.createElement('div');left.className='pin-l';
    var stage=document.createElement('div');stage.className='stage';
    var imgs=li.map(function(l){var im=$('img',l);im.removeAttribute('loading');stage.appendChild(im);return im});
    var cap=document.createElement('div');cap.className='stagenum';stage.appendChild(cap);
    head.forEach(function(h){left.appendChild(h)});left.appendChild(ol);
    wrap.appendChild(left);wrap.appendChild(stage);$('.wrap',sec).appendChild(wrap);
    function set(i){imgs.forEach(function(im,k){gsap.to(im,{opacity:k===i?1:0,scale:k===i?1:.97,duration:.6,ease:'power2.out',overwrite:true})});li.forEach(function(l,k){l.classList.toggle('on',k===i)});cap.textContent='0'+(i+1)+' / 03'}
    gsap.set(imgs,{opacity:0});set(0);
    var st=ScrollTrigger.create({trigger:wrap,start:'top 12%',end:'+=170%',pin:true,onUpdate:function(s){set(Math.min(2,Math.floor(s.progress*3)))}});
    return function(){st.kill();li.forEach(function(l,k){l.insertBefore(imgs[k],l.children[1]);l.classList.remove('on')});ol.parentNode.removeChild(ol);sec.querySelector('.wrap').insertBefore(ol,wrap);head.forEach(function(h){sec.querySelector('.wrap').insertBefore(h,ol)});wrap.remove();gsap.set(imgs,{clearProps:'all'})};
  });
}

/* visite : l'écran reste en place, les neuf écrans défilent de côté (ordinateur seulement) */
function visite(){
  var mm=gsap.matchMedia();
  mm.add('(min-width: 901px)',function(){
    var sec=$('#visite'),track=$('.track',sec),figs=$$('figure',track);
    $$('img',track).forEach(function(i){i.loading='eager'});
    var bar=document.createElement('div');bar.className='tbar';sec.appendChild(bar);
    var dist=function(){return track.scrollWidth-window.innerWidth};
    var tw=gsap.to(track,{x:function(){return -dist()},ease:'none',scrollTrigger:{trigger:sec,start:'top top',end:function(){return '+='+dist()},pin:true,scrub:.6,invalidateOnRefresh:true,anticipatePin:1,onUpdate:function(s){gsap.set(bar,{scaleX:s.progress})}}});
    figs.forEach(function(f){
      var im=$('img',f),cap=$('figcaption',f);
      gsap.fromTo(im,{xPercent:-2.5,scale:1.06},{xPercent:2.5,scale:1.06,ease:'none',scrollTrigger:{trigger:f,containerAnimation:tw,start:'left right',end:'right left',scrub:true}});
      gsap.from(cap,{y:30,opacity:0,duration:.7,ease:'power3.out',scrollTrigger:{trigger:f,containerAnimation:tw,start:'left 75%',toggleActions:'play none none reverse'}});
    });
    return function(){bar.remove()};
  });
}

/* bouton principal : suit légèrement le curseur */
function bouton(){
  if(!matchMedia('(hover:hover)').matches)return;
  $$('.btn.big').forEach(function(b){
    var x=gsap.quickTo(b,'x',{duration:.4,ease:'power3'}),y=gsap.quickTo(b,'y',{duration:.4,ease:'power3'});
    b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();x((e.clientX-r.left-r.width/2)*.18);y((e.clientY-r.top-r.height/2)*.25)});
    b.addEventListener('mouseleave',function(){x(0);y(0)});
  });
}
})();
