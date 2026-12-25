import { quad, CHROME } from './gl.js';

// Zeebo's body. A ray-marched distance field that is a terminal slab at uMorph=0,
// a mercury drop at uMorph=1, and one continuous blob of metal anywhere between.
const FRAG = `
in vec2 uv; out vec4 o;
uniform float uTime,uView,uMorph,uPx,uAngle,uStretch,uWisp,uFace,uBlink,uMouth,uSmile,uRipple,uWave,uSurprise,uSleep,uDark,uJoy;
uniform vec2 uLook,uSquash,uShape;
uniform vec4 uDrop[3];
${CHROME}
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
}`;

export const LOOK = { uStripes: 2.2, uRainbow: 1, uFlow: 1, uBright: 1 };

export class Body {
  constructor(canvas) {
    this.canvas = canvas;
    this.q = quad(canvas, FRAG);
    this.drops = new Float32Array(12);
    this.s = {
      uTime: Math.random() * 20, uView: 1.75, uMorph: 1, uAngle: 0, uStretch: 1, uWisp: 0, uFace: 1, uBlink: 0, uMouth: 0,
      uSmile: 1, uRipple: 0, uWave: 0, uSurprise: 0, uSleep: 0, uDark: 0, uJoy: 0, uLook: [0, 0], uSquash: [1, 1], uShape: [1, 1], ...LOOK,
    };
  }
  get ready() { return !this.q || this.q.ready(); }
  render(size) {
    if (!this.q?.ready()) return;
    this.q.size(size, size);
    this.s.uPx = (this.s.uView * 2) / size;
    this.q.set(this.s);
    this.q.set({ uDrop: this.drops });
    this.q.draw();
  }
}
