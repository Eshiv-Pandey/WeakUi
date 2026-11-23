import { clamp, hexRgb, type ShaderModule, type ShaderUniform } from "./shader-canvas/types";
import { NOISE_GLSL } from "./shader-canvas/common";

const number = (key: string, min: number, max: number, fallback: number): ShaderUniform => ({ type: "float", value: settings => clamp(settings[key], min, max, fallback) });
const color = (key: string, fallback: string): ShaderUniform => ({ type: "vec3", value: settings => hexRgb(settings[key] ?? fallback) });
const declarations = `uniform vec3 uColor; uniform vec3 uAccent; uniform vec3 uBackground; uniform float uSpeed; uniform float uSeed;`;
const shared = (primary: string, accent: string, background: string) => ({
  uColor: color("color", primary), uAccent: color("accent", accent), uBackground: color("background", background),
  uSpeed: number("speed", 0, 2, .3), uSeed: number("seed", 0, 1000, 7),
});

/** A broad discharge field with a hot channel, ionized glow and attached leaders. */
export const arcFieldShader: ShaderModule = {
  id: "arc-field", kind: "source", defaults: {}, renderBudget: { maxPixels: 480_000, maxFps: 30 },
  uniforms: { ...shared("#4d6bff", "#eff5ff", "#120f17"), uSpread: number("spread", .2, 2, 1), uGlow: number("glow", 0, 2, 1), uBranches: number("branches", 0, 6, 3) },
  fragment: `${declarations}${NOISE_GLSL}
uniform float uSpread; uniform float uGlow; uniform float uBranches;
vec2 gradient(vec2 cell) {
  float angle=hash21(mod(cell,289.0)+uSeed)*6.2831853;
  float magnitude=.35+.55*hash21(cell+vec2(71.0,19.0));
  return vec2(cos(angle),sin(angle))*magnitude;
}
float dischargeNoise(vec2 p) {
  vec2 cell=floor(p),f=fract(p),s=f*f*f*(f*(f*6.0-15.0)+10.0);
  return mix(mix(dot(gradient(cell),f),dot(gradient(cell+vec2(1,0)),f-vec2(1,0)),s.x),
    mix(dot(gradient(cell+vec2(0,1)),f-vec2(0,1)),dot(gradient(cell+1.0),f-1.0),s.x),s.y);
}
float dischargeField(vec2 p) {
  float n=0.0,amp=.5;
  for(int i=0;i<7;i++) {
    n+=dischargeNoise(p)*amp; p=p*2.0+vec2(13.7,8.3); amp*=.5;
  }
  return n;
}
float ionGlow(float distance,float radius) {
  float r=distance/max(radius,.0001);
  return exp(-r*.20)/((r+.10)*(1.0+r*r*.07));
}
float hotChannel(float distance,float width,float pixel) {
  return 1.0-smoothstep(max(0.0,width-pixel),width+pixel,distance);
}
void main() {
  vec2 metric=vec2(uCssSize.x/max(uCssSize.y,1.0),1.0);
  vec2 p=(vUv-.5)*2.0*metric,pointer=(uPointer-.5)*2.0*metric;
  float t=uTime*uSpeed*2.65,strike=0.0; vec2 impact=vec2(.5);
  for(int i=0;i<8;i++) {
    float pulse=exp(-max(0.0,uTime-uRipples[i].z)*4.0)*uRipples[i].w;
    if(pulse>strike) {strike=pulse;impact=uRipples[i].xy;}
  }
  p.x-=clamp(pointer.x,-.55,.55)*uPointerActive*uWarpEnabled*.55*exp(-pow(p.y-pointer.y,2.0)/.20);
  p.x-=(impact.x-.5)*2.0*metric.x*strike*exp(-pow(vUv.y-impact.y,2.0)*5.0);
  // Broad low-frequency bends carry progressively finer crackling edges.
  // A second domain warp would turn this into disconnected contour islands.
  vec2 domain=p+vec2(1.6+t);
  float spread=uSpread*min(1.0,metric.x/.85);
  float field=p.x+2.0*spread*dischargeField(domain),distance=abs(field);
  float pixel=1.2/max(uResolution.y,1.0),radius=.074*max(uGlow,.015);
  float energy=ionGlow(distance,radius)*uGlow;
  float core=hotChannel(distance,.0032,pixel);
  for(int branch=0;branch<6;branch++) {
    if(float(branch)>=uBranches) break;
    float key=float(branch)+uSeed*.17;
    float start=mix(-.7,.9,hash21(vec2(key,3.0))),span=mix(.25,.65,hash21(vec2(key,8.0)));
    float along=(start-p.y)/span;
    if(along<=0.0 || along>=1.0) continue;
    float side=hash21(vec2(key,13.0))>.5?1.0:-1.0;
    float fork=field-side*along*span*.7-dischargeNoise(domain*3.0+key)*along*.07;
    float cycle=fract(t*.38+hash21(vec2(key,21.0)));
    float shown=smoothstep(.0,.04,cycle)*(1.0-smoothstep(.24,.43,cycle));
    float taper=pow(1.0-along,1.6)*smoothstep(0.0,.12,along)*max(shown,strike);
    energy+=ionGlow(abs(fork),radius*.35)*taper*uGlow;
    core+=hotChannel(abs(fork),.0016,pixel)*taper*.7;
  }
  float flicker=.88+.12*sin(t*19.0)*sin(t*31.0+1.7);
  float exposure=energy*.60*flicker*(1.0+strike*.8);
  vec3 emission=1.0-exp(-uColor*exposure);
  float white=clamp(core+smoothstep(4.5,12.0,exposure)*.5,0.0,1.0);
  vec3 illuminated=mix(uBackground+emission*(1.0-uBackground),uAccent,white);
  fragColor=vec4(illuminated,1.0);
}`,
};

/** Broad diagonal cloth folds, asymmetric sheen and a fine woven surface. */
export const satinFlowShader: ShaderModule = {
  id: "satin-flow", kind: "source", defaults: {}, renderBudget: { maxPixels: 180_000, maxFps: 24 },
  uniforms: { ...shared("#7861d4", "#b8a6f1", "#100e21"), uFolds: number("folds", 2, 12, 5), uDrape: number("drape", 0, 2, .8), uSheen: number("sheen", 0, 2, 1), uAngle: number("angle", -180, 180, -35) },
  fragment: `${declarations}${NOISE_GLSL}
uniform float uFolds; uniform float uDrape; uniform float uSheen; uniform float uAngle;
void main() {
  vec2 uv=sourceUv(),p=(uv-.5)*2.0; p.x*=uCssSize.x/max(uCssSize.y,1.0);
  float a=uAngle*.0174533+(uPointer.x-.5)*uPointerActive*.12;
  p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
  float t=uTime*uSpeed,seed=uSeed*.037;
  float phase=p.x*uFolds*2.15+sin(p.y*1.7+t*.55+seed)*uDrape*2.0+sin(p.y*3.2-t*.25)*uDrape*.45;
  phase+=(fbm(p*.85+vec2(0,t*.1))-.5)*uDrape*1.8;
  float ridge=.5+.5*sin(phase);
  float fold=pow(ridge,2.8);
  float shoulder=pow(.5+.5*sin(phase-.7),9.0)*.30*uSheen;
  float shade=.06+fold*.70+shoulder;
  float thread=hash21(floor(gl_FragCoord.xy)+uSeed)-.5;
  vec3 cloth=mix(uBackground*.34,uColor,shade);
  cloth+=uAccent*pow(ridge,18.0)*.065*uSheen;
  cloth*=.92+thread*.22;
  fragColor=vec4(clamp(cloth,0.0,1.0),1.0);
}`,
};

/** Rolling contour hills, with bounded intersection, cursor lift and click light rings. */
export const contourTerrainShader: ShaderModule = {
  id: "contour-terrain", kind: "source", defaults: {}, renderBudget: { maxPixels: 180_000, maxFps: 24 },
  uniforms: { ...shared("#88a2f9", "#3e5ed8", "#f7f9ff"), uLevels: number("levels", 6, 40, 24), uElevation: number("elevation", .25, 2, 1), uLineWidth: number("lineWidth", .5, 2.5, 1), uScale: number("scale", .5, 3, 1) },
  fragment: `${declarations}${NOISE_GLSL}
uniform float uLevels; uniform float uElevation; uniform float uLineWidth; uniform float uScale;
vec2 planePoint(vec2 uv) {
  vec2 p=(uv-.5)*2.0; p.x*=uCssSize.x/max(uCssSize.y,1.0);
  return vec2(p.x*.38,-1.0)*(3.7-.45*uElevation)/max(.60-p.y*.35,.12)+vec2(0,7);
}
float terrain(vec2 world,float t) {
  vec2 p=world*uScale*.65+vec2(uSeed*.41,-t);
  float n=noise2(p)*.68+noise2(mat2(.8,-.6,.6,.8)*p*1.93+8.3)*.24+noise2(p*3.8-5.1)*.08;
  float h=(pow(max(n-.17,0.0)/.75,2.0)*1.65+.035)*uElevation;
  vec2 d=world-planePoint(uPointer);
  return h+exp(-dot(d,d)/1.65)*uPointerActive*uWarpEnabled*.38*uElevation;
}
void main() {
  vec2 p=(vUv-.5)*2.0; p.x*=uCssSize.x/max(uCssSize.y,1.0);
  float t=uTime*uSpeed*1.1;
  vec3 origin=vec3(0,3.7,7),ray=normalize(vec3(p.x*.38,p.y*.35-.60,-1));
  float depth=0.0,previous=0.0,gap=1.0;
  // The bounded walk finds the front surface; a short bisection keeps steep
  // hills from folding over themselves as elevation or scale changes.
  for(int i=0;i<28;i++) {
    vec3 hit=origin+ray*depth; gap=hit.y-terrain(hit.xz,t);
    if(gap<.004 || depth>24.0) break;
    previous=depth; depth+=clamp(gap/(abs(ray.y)+1.2),.018,1.2);
  }
  if(gap<0.0) {
    float nearDepth=previous,farDepth=depth;
    for(int i=0;i<5;i++) {
      float mid=(nearDepth+farDepth)*.5; vec3 q=origin+ray*mid;
      if(q.y>terrain(q.xz,t)) nearDepth=mid; else farDepth=mid;
    }
    depth=(nearDepth+farDepth)*.5;
  }
  // Refine a positive residual too: otherwise changing walk counts can
  // leave tiny breaks along contours on the steep face of a hill.
  for(int i=0;i<3;i++) {
    vec3 q=origin+ray*depth,ahead=origin+ray*(depth+.02);
    float error=q.y-terrain(q.xz,t);
    float slope=(ahead.y-terrain(ahead.xz,t)-error)/.02;
    if(abs(slope)>.08) depth=max(0.0,depth-clamp(error/slope,-.12,.12));
  }
  vec3 hit=origin+ray*depth;
  float h=terrain(hit.xz,t),value=h*uLevels;
  float distance=abs(fract(value+.5)-.5),pixel=max(fwidth(value),.008);
  float width=pixel*uLineWidth*.36;
  float line=1.0-smoothstep(max(0.0,width-pixel*.35),width+pixel*.35,distance);
  float densityFade=1.0-smoothstep(.5,1.0,pixel);
  float glow=exp(-distance/max(pixel*1.4,.015))*.12;
  float fog=exp(-max(depth-5.0,0.0)*.055)*(1.0-smoothstep(16.0,24.0,depth));
  float heightTone=smoothstep(.06,1.35,h/max(uElevation,.25));
  vec3 ink=mix(uColor,uAccent,heightTone);
  float pulse=0.0;
  for(int i=0;i<8;i++) {
    vec4 r=uRipples[i]; float age=max(0.0,uTime-r.z);
    float radius=length(hit.xz-planePoint(r.xy));
    pulse+=exp(-pow((radius-age*1.5)/.20,2.0))*exp(-age*1.4)*r.w;
  }
  float coverage=clamp((line*densityFade+glow)*fog*(.45+.55*heightTone)+pulse*.5,0.0,1.0);
  vec3 field=mix(uBackground,ink,coverage);
  fragColor=vec4(field,1.0);
}`,
};

/** Quantized plasma with phosphor triads, scanline beams and local emission bloom. */
export const signalLensShader: ShaderModule = {
  id: "signal-lens", kind: "source", defaults: {}, renderBudget: { maxPixels: 600_000, maxFps: 30 },
  uniforms: { ...shared("#c755f7", "#942dee", "#120f17"), uDensity: number("density", 4, 24, 10), uCurvature: number("curvature", 0, 1, .35), uScanlines: number("scanlines", 0, 1, .65), uChromatic: number("chromatic", 0, 2, .5) },
  fragment: `${declarations}${NOISE_GLSL}
uniform float uDensity; uniform float uCurvature; uniform float uScanlines; uniform float uChromatic;
float plasma(vec2 p,float t) {
  float v=sin(p.x*6.0+t*.7+sin(p.y*2.8-t*.3));
  v+=sin(p.y*5.4-t*.6+cos(p.x*3.0+t*.4));
  v+=sin(length(p+vec2(sin(t*.4),cos(t*.3))*.45)*8.0-t);
  v+=sin((p.x+p.y)*3.7+t*.5)*.6;
  return .5+v*.145;
}
float cellSignal(vec2 cell,vec2 cells,float t) {
  vec2 p=(cell+.5)/cells*2.0-1.0; p.x*=uCssSize.x/max(uCssSize.y,1.0);
  float quantized=floor(clamp((plasma(p,t)-.48)*3.4,0.0,1.0)*6.0)/6.0;
  float previous=floor(clamp((plasma(p,t-.12)-.48)*3.4,0.0,1.0)*6.0)/6.0;
  return max(quantized,previous*.22);
}
void main() {
  vec2 uv=sourceUv(),q=(uv-.5)*2.0; float aspect=uCssSize.x/max(uCssSize.y,1.0);
  q*=1.0+dot(q,q)*uCurvature*.065;
  vec2 cells=vec2(uDensity*3.2*aspect,uDensity*3.2),cell=floor((q+1.0)*.5*cells);
  float t=uTime*uSpeed*.9+uSeed*.17,signal=cellSignal(cell,cells,t),bloom=0.0;
  for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++)
    bloom+=cellSignal(cell+vec2(x,y),cells,t)*(x==0&&y==0?4.0:1.0)/12.0;
  vec3 emission=mix(uAccent,uColor,smoothstep(.0,.65,signal))*(signal*1.48+bloom*.18);
  float stripe=mod(floor(gl_FragCoord.x),3.0);
  vec3 mask=vec3(stripe<.5?1.0:.48,abs(stripe-1.0)<.5?1.0:.48,stripe>1.5?1.0:.48);
  emission*=mix(vec3(1),mask,clamp(.55+uChromatic*.22,0.0,1.0));
  float beam=.62+.38*pow(.5+.5*sin(gl_FragCoord.y*3.14159),2.0);
  emission*=mix(1.0,beam,uScanlines);
  float vignette=1.0-smoothstep(.45,1.6,length(q))*.22;
  float edge=(1.0-smoothstep(1.0,1.018,abs(q.x)))*(1.0-smoothstep(1.0,1.018,abs(q.y)));
  fragColor=vec4(clamp(uBackground+emission*vignette*edge,0.0,1.0),1.0);
}`,
};
