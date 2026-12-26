import{a as e,c as t,i as n,l,m,n as a,o,p,r,s,t as d,u}from"./gl-CyygCrSD.js";var f=`
in vec2 uv; out vec4 o;
uniform float uTime,uView,uMorph,uPx,uAngle,uStretch,uWisp,uFace,uBlink,uMouth,uSmile,uRipple,uWave,uSurprise,uSleep,uDark,uJoy;
uniform vec2 uLook,uSquash,uShape;
uniform vec4 uDrop[3];
${d}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(ra,rb,h);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}

vec3 bodySpace(vec3 p){
  p.xy = rot(-uAngle)*p.xy;
  p.x /= uStretch; p.y *= sqrt(uStretch); p.z *= sqrt(uStretch);
  p.xy = rot(uAngle)*p.xy;
  p.xy /= uSquash*uShape;
  return p;
}
float drop(vec3 p){
  p = bodySpace(p);
  float b = length(p*vec3(.97,1.06,1.)-vec3(0.,-.16,0.))-.80;
  b = smin(b, length(p-vec3(0.,.24,0.))-.55, .5);
  vec3 a=vec3(0.,.58,0.), c=vec3(.05+uWisp*.35,.93,0.), e=vec3(.24+uWisp*.95,1.10-abs(uWisp)*.12,0.);
  float w = smin(cap(p,a,c,.25,.13), cap(p,c,e,.125,.055), .10);
  b = smin(b,w,.24);
  float lift = uWave*(.42+.14*sin(uTime*13.));
  vec3 l=vec3(-.90,-.24-.05*sin(uTime*1.7)+uJoy*.42,.12), r=vec3(.90,-.24+.05*sin(uTime*1.7+1.)+lift+uJoy*.42,.12);
  b = smin(b, cap(p,vec3(-.62,-.2,.05),l,.13,.135), .16);
  b = smin(b, cap(p,vec3(.62,-.2,.05),r,.13,.135), .16);
  return b*.86;
}
float slab(vec3 p){
  float t=uTime*.9;
  p.x += .022*sin(p.y*2.3+t)+.014*sin(p.y*4.1-t*1.3);
  p.y += .022*sin(p.x*2.1-t*.8)+.012*sin(p.x*4.7+t);
  vec3 q=abs(p)-vec3(.80,.80,.02);
  return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-.20;
}
float map(vec3 p){
  float mid = uMorph*(1.-uMorph)*4.;
  float d=0., e=0.;
  if(uMorph<.999) d=slab(p);
  if(uMorph>.001) e=drop(p);
  d = uMorph>=.999 ? e : mix(d,e,uMorph);
  float rip = uRipple+mid*.55;
  if(rip>.002) d += rip*.055*sin(p.y*7.+uTime*9.)*sin(p.x*6.-uTime*7.);
  d += .006*sin(p.x*5.+uTime*1.3)*sin(p.y*4.-uTime);
  for(int i=0;i<3;i++) if(uDrop[i].w>.01) d=smin(d,length(p-uDrop[i].xyz)-uDrop[i].w,.22);
  return d;
}
// One call to map() inside a loop the compiler cannot unroll: four copies of it took seconds to compile.
vec3 normal(vec3 p){int z=int(min(uTime,0.));vec3 n=vec3(0.);for(int i=z;i<z+4;i++){vec3 e=.5773*(2.*vec3(float(((i+3)>>1)&1),float((i>>1)&1),float(i&1))-1.);n+=e*map(p+e*.0069);}return normalize(n);}

void main(){
  vec2 q=(uv*2.-1.)*uView;
  vec3 ro=vec3(q,2.2); float t=0.,d=1.,best=9.,bt=0.;
  for(int i=0;i<44;i++){
    d=map(ro-vec3(0.,0.,t));
    if(d<best){best=d;bt=t;}
    if(d<.0025||t>4.2)break;
    t+=d;
  }
  float px=uPx*1.25;
  float alpha = d<.0025 ? 1. : 1.-smoothstep(0.,px,best);
  if(alpha<.004){o=vec4(0.);return;}
  vec3 p=ro-vec3(0.,0.,d<.0025?t:bt);
  vec3 n=normal(p);
  float slabby=1.-smoothstep(0.,.75,uMorph);
  if(slabby>0.){
    // On the slab, ease the bevel in gradually so the flat face has no seam.
    vec2 a=abs(q), k=pow(clamp((a-.52)/.48,0.,1.),vec2(3.2));
    n=normalize(mix(n,vec3(sign(q)*k*1.25,1.),slabby));
  }
  float T=uTime*uFlow;
  // The slab is nearly flat, so slow waves in its surface do the reflecting.
  float h=wave(q*mix(.62,.95,slabby),T);
  float v = (n.y*.42 + n.x*.17)*uStripes*.62 + h*mix(.17,.42,slabby) + (1.-n.z)*mix(.55,.25,slabby) + .06 + T*.013;
  vec3 c=chrome(v);
  // A soft key light on the face, so the eyes always read.
  vec2 fc=(q-uLook*vec2(.15,.10)-vec2(0.,-.08))*vec2(.95,1.25);
  c=mix(c,vec3(.90,.905,.925)-.10*(.5-.5*n.y),uFace*.86*smoothstep(.80,.22,length(fc)));
  float fres=pow(1.-clamp(n.z,0.,1.),3.);
  c=mix(c,vec3(.93,.94,.97),fres*.35);
  c*=mix(.42,1.,smoothstep(-.02,.42,n.z));
  c+=pow(max(dot(n,normalize(vec3(-.38,.62,.72))),0.),60.)*.7*(1.-slabby);
  // Keep the terminal's text area dark enough to read white type on.
  float shade=smoothstep(1.35,-.9,q.x*.75-q.y*.95+.12);
  c=mix(c,c*vec3(.20,.205,.235),uDark*slabby*(.46+.54*shade));

  if(uFace>.01 && n.z>.1){
    vec2 f=bodySpace(vec3(q,0.)).xy;
    vec2 g=uLook*vec2(.17,.11);
    float ink=0., shine=0.;
    for(int k=0;k<2;k++){
      float s=k==0?-1.:1.;
      vec2 e=f-vec2(s*.27,.02)-g; e.x*=1.+.5*abs(g.x)*step(0.,s*g.x);
      float open=max((1.-uBlink)*(1.-uSleep*.86),.05);
      vec2 size=vec2(.098,.185)*(1.+uSurprise*.16);
      float hh=max(size.y*open,.026), rr=min(size.x,hh);
      vec2 pq=abs(e)-vec2(size.x,hh)+rr;
      float pill=length(max(pq,0.))+min(max(pq.x,pq.y),0.)-rr;
      // Joy: the eyes close into two arcs.
      float arc=abs(length(e*vec2(1.,1.15)+vec2(0.,.05))-.115)-.030; arc=max(arc,-(e.y+.015));
      float ey=mix(pill,arc,step(.5,uJoy));
      ink=max(ink,1.-smoothstep(-px*.5,px*.7,ey));
      // One lash flick on each outer corner.
      float lash=cap(vec3(e,0.),vec3(s*.075,.10*open,0.),vec3(s*.165,.19*open+.02,0.),.021,.009);
      ink=max(ink,(1.-smoothstep(-px*.5,px*.7,lash))*(1.-step(.5,uJoy)));
      float hl=length(e-vec2(-.030,.075*open))-.034*open;
      shine=max(shine,step(.3,open)*(1.-smoothstep(0.,px,hl))*(1.-step(.5,uJoy)));
      shine=max(shine,step(.3,open)*.55*(1.-smoothstep(0.,px*1.5,length(e-vec2(.034,-.085*open))-.018*open))*(1.-step(.5,uJoy)));
    }
    vec2 m=f-vec2(0.,-.285)-g*1.12;
    float open=max(uMouth,uSurprise*.75);
    float mouth;
    float curve=abs(length(m-vec2(0.,.10-.052*uSmile))-.13)-.020; curve=max(curve,m.y+.028);
    float hole=length(m*vec2(1.,mix(1.7,.95,open))+vec2(0.,.01))-mix(.03,.115,open);
    mouth=mix(curve,hole,smoothstep(.06,.24,open));
    ink=max(ink,1.-smoothstep(-px*.5,px*.7,mouth));
    float tongue=(1.-smoothstep(0.,px*2.,length((m+vec2(0.,.075))*vec2(1.,1.5))-.06))*smoothstep(.35,.7,open);
    c=mix(c,vec3(.025,.025,.035),ink*uFace);
    c=mix(c,vec3(.93,.42,.45),tongue*ink*uFace*.9);
    c=mix(c,vec3(1.),shine*uFace);
  }
  c=clamp(c,0.,1.);
  o=vec4(c*alpha,alpha);
}`,c={uStripes:2.2,uRainbow:1,uFlow:1,uBright:1},i=class{constructor(e){this.canvas=e,this.q=a(e,f),this.drops=new Float32Array(12),this.s={uTime:Math.random()*20,uView:1.75,uMorph:1,uAngle:0,uStretch:1,uWisp:0,uFace:1,uBlink:0,uMouth:0,uSmile:1,uRipple:0,uWave:0,uSurprise:0,uSleep:0,uDark:0,uJoy:0,uLook:[0,0],uSquash:[1,1],uShape:[1,1],...c}}get ready(){return!this.q||this.q.ready()}render(e){this.q?.ready()&&(this.q.size(e,e),this.s.uPx=this.s.uView*2/e,this.q.set(this.s),this.q.set({uDrop:this.drops}),this.q.draw())}},h={hero:{en:`Hi, I'm Zeebo. Half mercury, half tour guide. Mariam poured me out of a terminal. Honestly? Upgrade.`,ar:`أهلًا! أنا زيبو. نُصّي زئبق، ونُصّي مرشد. مريم صبّتني من شاشة تيرمنال، وبصراحة؟ اتطوّرت.`},launched:{en:`All real, all hers. Give one a drag. I'd carry them over myself, but I'm a liquid.`,ar:`كله حقيقي، وكله شغل مريم. اسحبوا واحد كده. كنت هشيلهم بنفسي، بس أنا سايل.`},approach:{en:`First why, then how, then pretty. I tried skipping a step once. I leaked.`,ar:`الأول ليه، بعدها إزاي، وبعدها الشكل الحلو. حاولت أنُطّ خطوة مرة، فاتدلقت.`},creative:{en:`Brands, posters, and one cow in sunglasses. I have no notes for the cow.`,ar:`هويّات، بوسترات، وبقرة لابسة نضّارة شمس. ماعنديش أي ملاحظات على البقرة.`},showcase:{en:`Keep scrolling and the wheel turns. I'm holding on. With no fingers. You're welcome.`,ar:`كمّلوا سكرول والعجلة هتلفّ. أنا ماسك كويس، ومن غير صوابع. العفو.`},explore:{en:`Pick a door, any door. I fit under all of them.`,ar:`اختاروا أي باب. أنا بعدّي من تحتهم كلهم.`},hello:{en:`Got an idea? Tell Mariam. The stranger the better. I mean, look at me.`,ar:`عندكم فكرة؟ قولوها لمريم. كل ما تكون أغرب، تكون أحسن. بصّوا عليّا كده.`},work:{en:`Everything that's out in the world, plus a few things that are still wet.`,ar:`كل اللي نزل للناس، وكام حاجة لسه طريّة.`},case:{en:`The long version. Get comfortable. I've already puddled.`,ar:`دي الحكاية كاملة. خدوا راحتكم، أنا سِحت في مكاني خلاص.`},about:{en:`This is Mariam's story. I show up near the end. Best part, if you ask me.`,ar:`دي حكاية مريم. أنا بظهر قرب الآخر، وده أحلى جزء لو سألتوني.`},lab:{en:`Welcome to the lab. Please touch everything. Yes, me too.`,ar:`أهلًا بيكم في المعمل. المسوا كل حاجة لو سمحتم. أيوه، وأنا كمان.`},toolbox:{en:`These are her tools. I'm not on the list. I prefer the word colleague.`,ar:`دي أدوات مريم. أنا مش في القايمة. أنا بفضّل كلمة زميل.`},contact:{en:`I'd deliver your message myself, but I'd drip all over it. Use the buttons.`,ar:`كنت هوصّل رسالتكم بنفسي، بس هتغرق منّي. استخدموا الزراير أحسن.`},poke1:{en:`Hey! That tickles.`,ar:`إيه ده! بتزغزغ.`},poke2:{en:`Careful. Surface tension is all I have.`,ar:`براحة! أنا ماسك نفسي بالعافية.`},poke3:{en:`Do it again. I dare you.`,ar:`طب اعملوها تاني كده.`}},g=matchMedia(`(prefers-reduced-motion: reduce)`).matches,_=(e,t,n)=>Math.min(n,Math.max(t,e)),v=`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.2v9.6L12.6 8z"/></svg>`,y=`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.6 3.4h2.3v9.2H4.6zM9.1 3.4h2.3v9.2H9.1z"/></svg>`,b=`<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.2a4.8 4.8 0 1 1-4.5 3.1M3 2.6v3.9h3.9" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`;function x(e,t=``){return`<div class="perch ${t}" data-perch="${e}"><div class="slot"></div>
    <div class="speech"><p>${p(h[e]).split(/\s+/).map(e=>`<span>${e}</span>`).join(` `)}</p><button class="say" type="button" aria-label="${u(`Play this line`,`شغّل الجملة`)}">${v}</button></div></div>`}var S=class{constructor(){this.canvas=Object.assign(document.createElement(`canvas`),{className:`zeebo`}),this.canvas.setAttribute(`aria-hidden`,`true`),this.hit=Object.assign(document.createElement(`button`),{className:`zeebo-hit`,type:`button`}),document.body.append(this.canvas,this.hit),this.body=new i(this.canvas),this.pos={x:document.documentElement.clientWidth/2,y:document.documentElement.clientHeight/2},this.off={x:0,y:0},this.vel={x:0,y:0},this.unit=46,this.hop={y:0},this.sq={v:0,d:0},this.wisp={v:0,d:0},this.look={x:0,y:0},this.trail=[0,1,2].map(()=>({x:this.pos.x,y:this.pos.y,r:0})),this.pointer={x:document.documentElement.clientWidth/2,y:document.documentElement.clientHeight/2,t:-99},this.perches=[],this.active=null,this.held=!0,this.hidden=!1,this.said=new Set,this.nextBlink=2,this.nextIdle=6,this.res=0,this.pokes=0,addEventListener(`pointermove`,e=>{this.pointer.x=e.clientX,this.pointer.y=e.clientY,this.pointer.t=this.now},{passive:!0}),this.hit.addEventListener(`click`,()=>this.poke()),this.hit.addEventListener(`pointerenter`,()=>this.greet()),addEventListener(`sound`,()=>{o.on&&this.active&&!this.held&&this.speak(this.active,!0)})}relabel(){this.hit.setAttribute(`aria-label`,u(`Poke Zeebo`,`المس زيبو`))}scan(e){t(),this.active=null,this.perches=[...e.querySelectorAll(`.perch`)].map(e=>{let t={el:e,id:e.dataset.perch,slot:e.querySelector(`.slot`),words:[...e.querySelectorAll(`.speech p span`)],btn:e.querySelector(`.say`)};return t.btn?.addEventListener(`click`,()=>{o.unlock(),this.active===t&&this.line&&s()?(l(),t.btn.innerHTML=v):this.active===t&&this.line?(l(),t.btn.innerHTML=y):(this.go(t),this.speak(t,!0))}),t})}choose(){let e=null,t=1e9;for(let n of this.perches){let l=n.slot.getBoundingClientRect();if(l.bottom<70||l.top>document.documentElement.clientHeight*.86||!l.width)continue;let m=Math.abs(l.top-document.documentElement.clientHeight*.36);m<t&&(t=m,e=n)}return e}target(e){if(e){let t=e.slot.getBoundingClientRect();return{x:t.left+t.width/2,y:t.top+t.height*.54,unit:t.width/2.12}}let t=document.querySelector(`.nav`)?.getBoundingClientRect();return t?{x:document.documentElement.dir===`rtl`?t.left-27:t.right+27,y:t.top+t.height/2+2,unit:17}:{x:document.documentElement.clientWidth/2,y:40,unit:15}}go(n){if(n===this.active)return;let l={...this.pos},a=this.target(n);this.active=n,document.documentElement.classList.toggle(`docked`,!n),this.off.x=l.x-a.x,this.off.y=l.y-a.y;let o=Math.hypot(this.off.x,this.off.y);if(o>60&&!g){let t=_(o*1.1,80,620);this.vel.x+=this.off.y/o*t*.55,this.vel.y+=-Math.abs(this.off.x)/o*t*.9,this.sq.v-=3,o>160&&e.hop()}g&&(this.off.x=this.off.y=0),t(),n&&!this.said.has(n.id)&&m.delayedCall(g?0:.55,()=>this.active===n&&!this.held&&this.speak(n))}speak(e,t){this.said.add(e.id),e.words.forEach(e=>e.className=``),e.el.classList.add(`on`),e.btn&&(e.btn.innerHTML=y),t&&(this.body.s.uJoy=0),this.line=n(e.id,{onWord:t=>{e.words[t]?.classList.add(`lit`),this.nudge(.5)},onEnd:t=>{this.line=null,e.words.forEach(e=>e.classList.add(`lit`)),e.btn&&(e.btn.innerHTML=b),t&&this.joy(1.1)}})}nudge(e){g||(this.sq.v+=e*(Math.random()>.5?1:-1)*1.6)}joy(e=1.4){m.killTweensOf(this.body.s,`uJoy`),this.body.s.uJoy=1,m.to(this.body.s,{uJoy:0,duration:.01,delay:e})}jump(e=26){g||m.timeline().to(this.sq,{d:-.2,duration:.12,ease:`power2.out`}).to(this.hop,{y:-e,duration:.26,ease:`power2.out`}).to(this.hop,{y:0,duration:.24,ease:`power2.in`}).add(()=>this.sq.v-=6)}greet(){this.held||(m.fromTo(this.body.s,{uWave:1},{uWave:0,duration:.5,delay:.9,overwrite:`auto`}),this.sq.v+=3)}poke(){let t=this.body.s;o.unlock(),e.poke(),this.sq.v-=11,m.fromTo(t,{uRipple:1},{uRipple:0,duration:1.1,ease:`power2.out`,overwrite:`auto`}),m.fromTo(t,{uSurprise:1},{uSurprise:0,duration:.3,delay:.55}),this.line||=(this.pokes=this.pokes%3+1,n(`poke`+this.pokes,{onEnd:()=>{this.line=null,this.joy(.9)}}))}release(){this.held=!1,this.canvas.classList.add(`live`),this.hit.hidden=!1}frame(e,t){this.now=e;let n=this.body.s;if(n.uTime+=t,this.hidden){this.canvas.style.visibility=`hidden`,this.hit.hidden=!0;return}this.canvas.style.visibility=``;let l=0,a=0;if(!this.held&&this.body.ready){let e=this.choose();e!==this.active&&this.go(e);let n=this.target(this.active),m=Math.max(1,Math.ceil(t/.008)),o=t/m;for(let e=0;e<m;e++)this.vel.x+=(-46*this.off.x-9.2*this.vel.x)*o,this.vel.y+=(-46*this.off.y-9.2*this.vel.y)*o,this.off.x+=this.vel.x*o,this.off.y+=this.vel.y*o;this.unit+=(n.unit-this.unit)*(1-Math.exp(-t*5.5)),this.pos.x=n.x+this.off.x,this.pos.y=n.y+this.off.y,l=this.vel.x,a=this.vel.y}let o=Math.hypot(l,a);n.uStretch+=(1+Math.min(.34,o/3400)-n.uStretch)*Math.min(1,t*14),o>60&&(n.uAngle=Math.atan2(-a,l));let p=Math.min(t,.02);this.sq.v+=(-190*this.sq.d-9*this.sq.v)*p,this.sq.d=_(this.sq.d+this.sq.v*p,-.3,.3);let s=_(-l/900,-1,1)+Math.sin(e*1.3)*.08;this.wisp.v+=(70*(s-this.wisp.d)-5*this.wisp.v)*p,this.wisp.d+=this.wisp.v*p,n.uWisp=_(this.wisp.d,-1.3,1.3);let d=g?0:Math.sin(e*2.1)*.012;n.uSquash=[1-this.sq.d*.55+d,1+this.sq.d-d];let u=document.documentElement.dir===`rtl`?-1:1,f,c;this.line?(f=.55*u*(this.active?.el.classList.contains(`flip`)?-1:1)+Math.sin(e*1.7)*.25,c=Math.sin(e*1.1)*.2):e-this.pointer.t<3?(f=(this.pointer.x-this.pos.x)/320,c=-(this.pointer.y-this.pos.y)/320):(f=Math.sin(e*.43)*.7,c=Math.sin(e*.31+2)*.35),this.look.x+=(_(f,-1,1)-this.look.x)*Math.min(1,t*7),this.look.y+=(_(c,-1,1)-this.look.y)*Math.min(1,t*7),n.uLook=[this.look.x,this.look.y],e>this.nextBlink&&(this.nextBlink=e+1.8+Math.random()*3.4,m.timeline().to(n,{uBlink:1,duration:.07}).to(n,{uBlink:0,duration:.11}));let i=this.line&&!this.line.paused?this.line.node?r():.35+.35*Math.sin(e*15)*Math.sin(e*4.7):0;n.uMouth+=(i-n.uMouth)*Math.min(1,t*22),(this.held||!this.pointer.t)&&(this.pointer.t=e-3.1);let h=e-this.pointer.t;n.uSleep+=(+(h>40&&!this.line)-n.uSleep)*Math.min(1,t*2),!this.held&&!this.line&&e>this.nextIdle&&h<40&&(this.nextIdle=e+7+Math.random()*7,Math.random()>.5?this.jump(18):this.greet()),this.place(e,t,o)}place(e,t,n=0){let l=this.body.s,m=this.unit,a=this.pos.x,o=this.pos.y+this.hop.y*(m/46);this.trail.forEach((e,p)=>{let r=1-Math.exp(-t*(13-p*3.4));e.x+=(a-e.x)*r,e.y+=(o-e.y)*r;let s=n>500?.26-p*.07:0;e.r+=(s-e.r)*Math.min(1,t*6);let d=l.uView*.9;this.body.drops[p*4]=_((e.x-a)/m,-d,d),this.body.drops[p*4+1]=_(-(e.y-o)/m,-d,d),this.body.drops[p*4+2]=0,this.body.drops[p*4+3]=e.r});let p=m*l.uView*2,r=o<-p||o>document.documentElement.clientHeight+p;if(!r){let e=Math.min(p*Math.min(devicePixelRatio||1,2),this.cap||672),n=Math.min([144,288,480,672].find(t=>t>=e)||672,this.cap||672);(!this.res||n>this.res||this.res>(this.cap||672)||n<this.res&&(this.shrink=(this.shrink||0)+t)>1.5)&&(this.res=n,this.shrink=0),this.body.render(this.res)}this.canvas.style.transform=`translate3d(${(a-p/2).toFixed(2)}px,${(o-p/2).toFixed(2)}px,0) scale(${(p/100).toFixed(4)})`;let s=m*1.9;this.hit.hidden=this.held||r,this.hit.style.transform=`translate3d(${a-s/2}px,${o-s/2}px,0)`,this.hit.style.width=this.hit.style.height=s+`px`}},C=`/portfolio/`,w=e=>C+e.replace(/^\//,``),T={email:`merro.3adel@gmail.com`,instagram:`https://www.instagram.com/mariam.ahmed_404/`,handle:`mariam.ahmed_404`,wajha:`https://www.instagram.com/wajha_404/`,wajhaHandle:`wajha_404`,discord:`mariam_adel2010`,cv:`https://canva.link/wyx8lgwdpvtskag`,github:`https://github.com/merroahmed`},E=(e,t,n=`tile`)=>`<header class="mark"><canvas data-stamp="${n}" aria-hidden="true"></canvas><h2><i>${e}</i>${t}</h2></header>`,D=(e,t)=>`<a class="btn" ${t}><canvas data-stamp="pill" aria-hidden="true"></canvas><span>${e}</span></a>`,O=(e,t=`reveal`)=>`<span class="${t}">${e.split(/\s+/).reduce((e,t)=>{let n=/^[!-~’]+$/;return document.documentElement.dir===`rtl`&&e.length&&n.test(t)&&n.test(e.at(-1).split(` `).at(-1))?e[e.length-1]+=` `+t:e.push(t),e},[]).map(e=>`<b>${e}</b>`).join(` `)}</span>`,k=e=>`<span class="badge ${e}">${e===`launched`?u(`Launched`,`منشور`):u(`Building`,`تحت البناء`)}</span>`,A=`<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.4 4.2 12.2 8l-3.8 3.8" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`,j=`<svg class="ext" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`,M=e=>`<dl class="facts">${e.map(([e,t])=>`<div><dt>${p(e)}</dt><dd>${p(t)}</dd></div>`).join(``)}</dl>`,N=e=>`<section class="closing wrap">${e}
  <p class="big">${O(u(`Got an idea? Let’s pour it into something.`,`عندك فكرة؟ يلا نصبّها في حاجة حقيقية.`))}</p>
  <div class="row">${D(u(`Contact`,`تواصل`),`href="${w(`contact`)}" data-link`)}<a class="quiet" href="mailto:${T.email}">${T.email}</a></div></section>`;export{D as a,w as c,O as d,S as f,C as i,E as l,i as m,A as n,N as o,x as p,k as r,M as s,T as t,j as u};