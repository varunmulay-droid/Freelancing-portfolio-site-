// ───────────────────────────────────────────────────────────────
// Betelmatrix GLSL
// 1. Liquid-metal blob: simplex-noise vertex displacement with
//    analytically re-derived normals, fragment shading from a fully
//    procedural studio environment (soft boxes + teal strip) with
//    thin-film iridescence and Fresnel.
// 2. Showcase transition: noise-edged wipe with liquid UV warp,
//    chromatic split and a teal seam, plus a pointer lens.
// ───────────────────────────────────────────────────────────────

export const noise = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(
    i.z+vec4(0.0,i1.z,i2.z,1.0))
    +i.y+vec4(0.0,i1.y,i2.y,1.0))
    +i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`

export const blobVert = /* glsl */ `
${noise}
uniform float uTime;
uniform vec2 uPointer;
uniform float uAmp;
varying vec3 vN;
varying vec3 vW;
varying float vD;

float disp(vec3 p){
  float t=uTime*0.22;
  float n=snoise(p*1.1+vec3(t,-t*0.6,t*0.4));
  float n2=snoise(p*2.3-vec3(t*1.2,t*0.5,-t));
  // soft bulge that leans toward the pointer
  vec3 dir=normalize(vec3(uPointer.x*0.9,uPointer.y*0.9,0.7));
  float g=exp(-pow(length(p-dir)*1.9,2.0));
  return (n*0.2+n2*0.055)*uAmp+g*0.1;
}

void main(){
  vec3 n0=normalize(position);
  vec3 up=abs(n0.y)>0.98?vec3(1.0,0.0,0.0):vec3(0.0,1.0,0.0);
  vec3 t=normalize(cross(up,n0));
  vec3 b=normalize(cross(n0,t));
  float e=0.03;
  float d0=disp(n0);
  vec3 p0=n0*(1.0+d0);
  vec3 q1=normalize(n0+t*e);
  vec3 p1=q1*(1.0+disp(q1));
  vec3 q2=normalize(n0+b*e);
  vec3 p2=q2*(1.0+disp(q2));
  vec3 nn=normalize(cross(p1-p0,p2-p0));
  if(dot(nn,n0)<0.0) nn=-nn;
  vD=d0;
  vN=normalize(mat3(modelMatrix)*nn);
  vec4 wp=modelMatrix*vec4(p0,1.0);
  vW=wp.xyz;
  gl_Position=projectionMatrix*viewMatrix*wp;
}
`

export const blobFrag = /* glsl */ `
precision highp float;
varying vec3 vN;
varying vec3 vW;
varying float vD;

// Procedural studio: dark graphite room, overhead soft box,
// soft-white key strip, electric-teal strip, thin rim strip.
vec3 env(vec3 r){
  float y=r.y;
  float az=atan(r.x,r.z);
  vec3 col=mix(vec3(0.012,0.014,0.016),vec3(0.075,0.08,0.085),smoothstep(-0.7,0.9,y));
  col+=vec3(1.0,0.99,0.96)*smoothstep(0.7,0.9,y)*1.5;
  col+=vec3(1.0)*smoothstep(0.1,0.02,abs(az-0.85))*smoothstep(0.95,0.15,abs(y-0.1))*2.4;
  col+=vec3(0.0,1.0,0.82)*smoothstep(0.12,0.02,abs(az+1.55))*smoothstep(0.9,0.1,abs(y))*4.0;
  col+=vec3(0.9,0.95,1.0)*smoothstep(0.05,0.0,abs(az-2.9))*smoothstep(0.9,0.2,abs(y))*2.0;
  col+=vec3(0.5)*smoothstep(0.03,0.0,abs(y+0.12))*0.35;
  col+=vec3(0.9,0.2,0.65)*smoothstep(-0.1,-1.0,y)*0.5;
  col+=vec3(0.45,0.3,1.0)*smoothstep(0.14,0.03,abs(az-2.3))*smoothstep(0.9,0.1,abs(y))*3.0;
  return col;
}

void main(){
  vec3 N=normalize(vN);
  vec3 V=normalize(cameraPosition-vW);
  float ndv=clamp(dot(N,V),0.0,1.0);
  vec3 R=reflect(-V,N);
  float fres=pow(1.0-ndv,3.0);

  // thin-film interference, tamed so the metal stays graphite/white/teal
  float th=0.55+vD*2.2+N.y*0.25;
  vec3 irid=0.5+0.5*cos(6.28318*(th/(ndv*0.7+0.3)*vec3(1.0,1.07,1.18)+vec3(0.0,0.28,0.58)));
  irid=mix(vec3(dot(irid,vec3(0.333))),irid,1.0);
  vec3 tint=mix(vec3(0.86,0.88,0.9),irid,0.42+0.5*fres);

  vec3 col=env(R)*tint;
  col=mix(col,env(normalize(R+N*0.35))*tint,0.25); // rough second lobe
  col+=vec3(0.0,0.95,0.8)*pow(1.0-ndv,5.0)*0.55;   // electric rim

  col=col*(2.51*col+0.03)/(col*(2.43*col+0.59)+0.14); // ACES fit
  col=pow(clamp(col,0.0,1.0),vec3(1.0/2.2));
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0; // dither
  gl_FragColor=vec4(col,1.0);
}
`

export const planeVert = /* glsl */ `
varying vec2 vUv;
void main(){
  vUv=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
}
`

export const planeFrag = /* glsl */ `
precision highp float;
${noise}
varying vec2 vUv;
uniform sampler2D uA;
uniform sampler2D uB;
uniform float uAspA;
uniform float uAspB;
uniform float uMix;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uPointer;
uniform float uHover;

vec2 cover(vec2 uv,float imgAspect){
  float scr=uRes.x/uRes.y;
  vec2 s=scr>imgAspect?vec2(1.0,imgAspect/scr):vec2(scr/imgAspect,1.0);
  return (uv-0.5)*s+0.5;
}

void main(){
  vec2 uv=vUv;
  float aspect=uRes.x/uRes.y;

  // pointer lens + gentle parallax
  vec2 d=uv-uPointer; d.x*=aspect;
  float r=length(d);
  float lens=exp(-r*r*16.0)*uHover;
  uv-=normalize(d+1e-5)*lens*0.018;
  uv-=(uPointer-0.5)*0.012*uHover;

  float m=uMix;
  float amt=sin(m*3.14159265);
  float n=snoise(vec3(uv*vec2(2.0,3.0),uTime*0.15+m*3.0));
  float w=uv.x*0.35+uv.y*0.65+n*0.28*amt;
  float t=m*1.6-0.3;
  float reveal=smoothstep(t-0.12,t+0.12,w);

  vec2 off=vec2(n,snoise(vec3(uv*3.0+7.0,uTime*0.1)))*0.03*amt;
  float ca=0.006*amt;
  vec2 ua=cover(uv+off*m,uAspA);
  vec2 ub=cover(uv-off*(1.0-m),uAspB);
  vec3 colA=vec3(texture2D(uA,ua+vec2(ca,0.0)).r,texture2D(uA,ua).g,texture2D(uA,ua-vec2(ca,0.0)).b);
  vec3 colB=vec3(texture2D(uB,ub+vec2(ca,0.0)).r,texture2D(uB,ub).g,texture2D(uB,ub-vec2(ca,0.0)).b);
  vec3 col=mix(colB,colA,reveal);

  float seam=smoothstep(0.05,0.0,abs(w-t))*amt;
  col+=vec3(0.098,0.941,0.824)*seam*0.6;

  // soft vignette keeps edges calm
  vec2 q=vUv-0.5;
  col*=1.0-dot(q,q)*0.55;
  gl_FragColor=vec4(col,1.0);
}
`
