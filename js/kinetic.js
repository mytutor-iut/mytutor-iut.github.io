/* Grille de texte animée (d'après « Appear Text », Originkit), réécrite sans React.
   window.buildKinetic(root,opts) -> {tl,total,tWord} ; tl est en pause, à jouer ou à placer dans une autre ligne de temps. */
(function(){
window.buildKinetic=function(root,o){
 o=Object.assign({text:'MyTutor',rows:5,repeat:5,rowGap:16,wordGap:24,expand:1,hold:1,shift:80,zoom:115,color:'#fff',dim:null,font:null,ease:'power1.inOut'},o||{});
 var rc=o.rows%2?o.rows:o.rows+1,wc=o.repeat%2?o.repeat:o.repeat+1,cr=Math.floor(rc/2),cw=Math.floor(wc/2);
 var mot=Math.max(.1,o.expand),hold=Math.max(0,o.hold);
 var tIn=mot,tWipe=tIn+mot,tWord=tWipe+hold,tReset=tWord+.4,tReveal=tReset+mot*.7,total=tReveal+Math.max(.2,hold*.4);
 var V='inset(0% 0% 0% 0%)',HOME=.4;
 root.innerHTML='';
 var st=root.style;st.display='flex';st.alignItems='center';st.justifyContent='center';st.position=st.position||'relative';st.overflow='hidden';
 var grid=document.createElement('div');
 grid.style.cssText='display:flex;flex-direction:column;align-items:center;justify-content:center;gap:'+o.rowGap+'px;position:relative;will-change:transform';
 root.appendChild(grid);
 var tl=gsap.timeline({paused:true});
 function seg(el,prop,vals,times){ // enchaîne des valeurs aux instants donnés
  for(var i=0;i<vals.length-1;i++){var d=times[i+1]-times[i];if(d<=0)continue;
   var a={},b={ease:o.ease,duration:d};a[prop]=vals[i];b[prop]=vals[i+1];
   if(vals[i]===vals[i+1]){continue}
   tl.fromTo(el,a,b,times[i]);}
  }
 tl.set(grid,{scale:1},0);
 seg(grid,'scale',[1,o.zoom/100,1,1],[0,tIn,tWipe,total]);
 for(var r=0;r<rc;r++){
  var isC=r===cr,dist=r-cr,dir=r%2===0?1:-1,sp=.7+(Math.abs(dist)%3)*.45,full=dir*o.shift*sp,home=full*HOME;
  var ltr=r%2===0,hidden=ltr?'inset(0% 0% 0% 100%)':'inset(0% 100% 0% 0%)';
  var row=document.createElement('div');
  row.style.cssText='display:flex;align-items:center;justify-content:center;gap:'+o.wordGap+'px;white-space:nowrap;will-change:transform';
  grid.appendChild(row);
  tl.set(row,{x:home},0);
  if(isC)seg(row,'x',[home,full,0,0,home,home],[0,tIn,tWipe,tReset,tReveal,total]);
  else seg(row,'x',[home,full,full,home,home],[0,tIn,tWord,tReset,total]);
  for(var w=0;w<wc;w++){
   var s=document.createElement('span'),cen=isC&&w===cw;
   s.textContent=o.text;
   s.style.cssText='display:inline-block;line-height:1;clip-path:'+V+';will-change:clip-path;color:'+((o.dim&&!cen)?o.dim:o.color);
   if(o.font)for(var k in o.font)s.style[k]=o.font[k];
   row.appendChild(s);
   if(cen)continue;
   var den=Math.max(1,wc-1),sw=ltr?w/den:(wc-1-w)/den,win=tWipe-tIn,per=win*.5,
       so=tIn+sw*(win-per),eo=so+per,rw=tReveal-tReset,pr=rw*.5,si=tReset+sw*(rw-pr),ei=si+pr;
   tl.fromTo(s,{clipPath:V},{clipPath:hidden,duration:eo-so,ease:o.ease,immediateRender:false},so);
   tl.fromTo(s,{clipPath:hidden},{clipPath:V,duration:ei-si,ease:o.ease,immediateRender:false},si);
  }
 }
 return {tl:tl,total:total,tWord:tWord};
};
})();
(function(){
function go(){
 var el=document.getElementById('kin');if(!el||!window.gsap||!window.buildKinetic)return;
 var k=buildKinetic(el,{text:'MyTutor',color:'#fff',dim:'#3A6AA3',rowGap:10,wordGap:36,shift:90,expand:1.1,hold:1.3});
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){k.tl.time(k.tWord-.1);return}
 k.tl.repeat(-1);
 new IntersectionObserver(function(e){e[0].isIntersecting?k.tl.play():k.tl.pause()},{threshold:.15}).observe(el);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
