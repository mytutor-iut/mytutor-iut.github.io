/* Page « Rejoindre » : une apparition douce, rien d'autre. */
(function(){var r=document.documentElement;
if(!window.gsap||!window.ScrollTrigger||matchMedia('(prefers-reduced-motion: reduce)').matches){r.classList.remove('anim');return}
gsap.registerPlugin(ScrollTrigger);r.classList.remove('anim');
var q=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
gsap.from('.rj h1',{y:18,opacity:0,duration:1.4,ease:'power2.out'});
gsap.from('.rj .ch',{y:14,opacity:0,duration:1.3,ease:'power2.out',delay:.35});
q('.rj .fil').forEach(function(f){gsap.from(f,{scaleX:0,duration:1.6,ease:'power2.inOut',scrollTrigger:{trigger:f,start:'top 90%'}})});
q('.rj .duo section,.rj .bas').forEach(function(s,i){gsap.from(s,{y:20,opacity:0,duration:1.2,ease:'power2.out',scrollTrigger:{trigger:s,start:'top 88%'},delay:i%2?.15:0})});
setTimeout(function(){r.classList.remove('anim')},3000);
})();
