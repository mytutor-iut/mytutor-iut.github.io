/* Le relais : un pavage de losanges, comme le dessus du chapeau du logo.
   Les losanges se placent pour redessiner le logo de MyTutor ; une impulsion claire passe de l'un à l'autre jusqu'au chapeau.
   Réalisé pour MyTutor. mountLattice(conteneur) renvoie { setSpeed, setIntro, setScroll, destroy }. */
(function(){
var C={bg:'#0A1D33',bgT:['#0C2340','#0D2543','#0E2846'],bgP:'#1A416A',
 board:['#8FB4DA','#7FA8D4','#9CBEE0'],boardP:'#EAF3FD',
 base:['#2748C9','#2B50D3','#2340B8'],baseP:'#7E9CF0',tas:'#BCD6F4'};
function hash(a,b){var x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)}
window.mountLattice=function(root,o){
 o=o||{};var cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';root.appendChild(cv);
 var x=cv.getContext('2d',{alpha:false});if(!x)return null;
 var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 var st={speed:o.speed==null?1:o.speed,intro:o.intro==null?1:o.intro,scroll:0,t:0,px:-9999,py:-9999,vis:true,raf:0,last:0,dirty:true,W:0,H:0,d:1,tiles:[],w:0};
 function build(){
  var W=root.clientWidth,H=root.clientHeight;if(!W||!H)return;var d=Math.max(2,Math.min(devicePixelRatio||1,3));d=Math.min(d,Math.sqrt(8.4e6/(W*H)));d=Math.max(d,1);
  st.d=d;st.W=W;st.H=H;cv.width=Math.round(W*d);cv.height=Math.round(H*d);
  var mob=W<860,s=mob?Math.min(W*.8,H*.42)/24:Math.min(H*.84,W*.5)/24;
  var ox=mob?(W-24*s)/2:W*.69-12*s,oy=mob?H*.07:(H-24*s)/2-H*.01;
  var w=s*.4;st.w=w;var T=[],cx0=ox+12*s,cy0=oy+9*s;
  var rows=Math.ceil(H/(w/2))+6,cols=Math.ceil(W/(2*w))+3;
  for(var j=-3;j<rows;j++)for(var i=-2;i<cols;i++){
   var cx=i*2*w+((j&1)?w:0),cy=j*w/2,u=(cx-ox)/s,v=(cy-oy)/s,r=hash(i,j),type=0,col;
   if(Math.abs(u-12)/10+Math.abs(v-9)/5<=1){type=1}
   else if(u>=6.2&&u<=17.8&&v>=11&&v<=16+3*Math.sqrt(Math.max(0,1-Math.pow((u-12)/6,2)))){type=2}
   else if(u>=21.1&&u<=22.9&&v>=9.2&&v<=15){type=3}
   if(cx<-2*w||cx>W+2*w||cy<-w||cy>H+w)continue;
   if(type===0)col=C.bgT[(r*3)|0];else if(type===1)col=C.board[(r*3)|0];else if(type===2)col=C.base[(r*3)|0];else col=C.tas;
   var dist=Math.hypot(cx-cx0,cy-cy0);
   T.push({x:cx,y:cy,t:type,c:col,r:r,dl:type?Math.min(.55,dist/(s*40))+r*.12:.3+r*.4,dist:dist});
  }
  st.tiles=T;st.dirty=true}
 function dia(cx,cy,hw,hh){x.moveTo(cx,cy-hh);x.lineTo(cx+hw,cy);x.lineTo(cx,cy+hh);x.lineTo(cx-hw,cy);x.closePath()}
 function draw(){
  var d=st.d,W=st.W,H=st.H,w=st.w,T=st.tiles,t=st.t;x.setTransform(d,0,0,d,0,0);x.fillStyle=C.bg;x.fillRect(0,0,W,H);
  var sc=st.scroll,f=1-.0*sc;
  for(var n=0;n<T.length;n++){var k=T[n],a=Math.min(1,Math.max(0,(st.intro-k.dl)/(1-Math.min(k.dl,.8)+.0001)*1.0));
   a=Math.min(1,Math.max(0,(st.intro*1.5-k.dl)/.55));a=1-Math.pow(1-a,3);if(a<=0)continue;
   var cx=k.x,cy=k.y,g=.9,col=k.c;
   if(k.t&&!reduce){cy+=Math.sin(t*.7+(k.x*.8-k.y*.6)/(w*40)*6.28)*.9}
   if(k.t){cy+=(1-a)*(H*.35+k.r*H*.2)+sc*H*.18*(.4+k.r*.6)}else{cy+=sc*H*.08}
   var ph=((k.x*.8-k.y*.6)/(w*120)-t*.07);ph-=Math.floor(ph);
   if(ph<.04&&!reduce){col=k.t===0?C.bgP:k.t===1?C.boardP:k.t===2?C.baseP:'#fff'}
   var dx=k.x-st.px,dy=k.y-st.py,dd=Math.sqrt(dx*dx+dy*dy);
   if(dd<150){var q=1-dd/150;cy-=q*q*8;if(k.t===0&&q>.35)col=C.bgP;g=.9-q*.08}
   var al=k.t?a:a*(1-sc*.8);if(al<=0)continue;
   x.globalAlpha=al;x.fillStyle=col;x.beginPath();dia(cx,cy,w*g,w*g/2);x.fill()}
  x.globalAlpha=1;st.dirty=false}
 function loop(now){st.raf=0;if(!st.vis||document.hidden)return;var dt=st.last?Math.min((now-st.last)/1000,.1):0;st.last=now;
  var mv=!reduce&&st.speed>0;if(mv)st.t+=dt*st.speed;if(mv||st.dirty)draw();wake()}
 function wake(){if(!st.raf&&st.vis&&!document.hidden){if((!reduce&&st.speed>0)||st.dirty)st.raf=requestAnimationFrame(loop);else st.last=0}}
 var ro=new ResizeObserver(function(){build();wake()});ro.observe(root);
 var io=new IntersectionObserver(function(e){st.vis=e[0].isIntersecting;if(st.vis){st.last=0;wake()}});io.observe(root);
 root.addEventListener('pointermove',function(e){var r=root.getBoundingClientRect();st.px=e.clientX-r.left;st.py=e.clientY-r.top;st.dirty=true;wake()});
 root.addEventListener('pointerleave',function(){st.px=st.py=-9999;st.dirty=true;wake()});
 document.addEventListener('visibilitychange',function(){st.last=0;wake()});
 build();draw();wake();
 return{setSpeed:function(v){st.speed=v;st.last=0;wake()},setIntro:function(v){st.intro=v;st.dirty=true;wake()},setScroll:function(v){st.scroll=v;st.dirty=true;wake()},destroy:function(){ro.disconnect();io.disconnect();if(st.raf)cancelAnimationFrame(st.raf);cv.remove()}}
 };
})();
