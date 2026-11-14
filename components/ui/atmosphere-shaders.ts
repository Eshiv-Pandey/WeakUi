import { clamp, hexRgb, type ShaderModule, type ShaderUniform } from "./shader-canvas/types";
import { NOISE_GLSL } from "./shader-canvas/common";

const number = (key: string, min: number, max: number, fallback: number): ShaderUniform => ({ type: "float", value: settings => clamp(settings[key], min, max, fallback) });
const color = (key: string, fallback: string): ShaderUniform => ({ type: "vec3", value: settings => hexRgb(settings[key] ?? fallback) });
const declarations = `uniform vec3 uColor; uniform vec3 uAccent; uniform vec3 uBackground; uniform float uSpeed; uniform float uSeed;`;
const shared = (primary: string, accent: string, background: string) => ({
  uColor: color("color", primary), uAccent: color("accent", accent), uBackground: color("background", background),
  uSpeed: number("speed", 0, 2, .3), uSeed: number("seed", 0, 1000, 7),
});

/** A vertically continuous, multiscale discharge with attached branching leaders. */
export const arcFieldShader: ShaderModule = {
  id: "arc-field", kind: "source", defaults: {}, renderBudget: { maxPixels: 180_000, maxFps: 24 },
  uniforms: { ...shared("#78a8ff", "#e9f4ff", "#0d101a"), uSpread: number("spread", .2, 2, 1), uGlow: number("glow", 0, 2, 1), uBranches: number("branches", 0, 6, 4) },
  fragment: `${declarations}${NOISE_GLSL}
uniform float uSpread; uniform float uGlow; uniform float uBranches;
float jag(float y, float time) {
  float i=floor(y), f=fract(y);
  return mix(noise2(vec2(i+uSeed,time)),noise2(vec2(i+1.0+uSeed,time)),f)*2.0-1.0;
}
float bolt(float y,float t) {
  float x=.5+uSpread*(jag(y*5.0,t*.47)*.24+jag(y*17.0,t*.78+17.0)*.09+jag(y*51.0,t*1.3+31.0)*.034+jag(y*143.0,t*1.9)*.013);
  return x+(uPointer.x-.5)*uPointerActive*.32*sin(y*3.14159);
}
float segmentDistance(vec2 p,vec2 a,vec2 b) { vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/max(dot(d,d),.00001),0.0,1.0)); }
void main() {
  vec2 uv=sourceUv(); float t=uTime*uSpeed*2.8;
  float aspect=uCssSize.x/max(uCssSize.y,1.0); vec2 metric=vec2(aspect,1.0);
  float center=bolt(uv.y,t), derivative=(bolt(uv.y+.001,t)-bolt(uv.y-.001,t))*500.0*aspect;
  float distance=abs(uv.x-center)*aspect/sqrt(1.0+derivative*derivative);
  float forks=10.0;
  for(int branch=0;branch<6;branch++) {
    if(float(branch)>=uBranches) break;
    float start=.13+float(branch)*.137, side=mod(float(branch),2.0)*2.0-1.0;
    vec2 a=vec2(bolt(start,t),start);
    for(int piece=0;piece<9;piece++) {
      float progress=float(piece+1)/9.0;
      vec2 b=vec2(bolt(start,t)+side*progress*(.10+.07*noise2(vec2(float(branch),t*.2)))*uSpread+jag(progress*14.0,t+float(branch))*.009,start-progress*.19);
      forks=min(forks,segmentDistance(uv*metric,a*metric,b*metric)); a=b;
    }
  }
  float pixel=1.0/max(uResolution.y,1.0);
  float core=exp(-distance*distance/(pixel*pixel*.38));
  float leaders=exp(-forks*forks/(pixel*pixel*.20))*.42;
  float haze=exp(-abs(uv.x-center)*aspect*24.0)*(.18+.24*fbm(uv*vec2(30.0,17.0)+vec2(t,-t)));
  float corona=exp(-abs(uv.x-center)*aspect*125.0)*.62+exp(-forks*140.0)*.24;
  vec3 field=uBackground+uColor*(corona+haze)*uGlow;
  field=mix(field,uAccent,clamp(core+leaders,0.0,1.0));
  fragColor=vec4(clamp(field,0.0,1.0),1.0);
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

/** Perspective intersection with a drifting height field, then elevation isolines. */
export const contourTerrainShader: ShaderModule = {
  id: "contour-terrain", kind: "source", defaults: {}, renderBudget: { maxPixels: 180_000, maxFps: 24 },
  uniforms: { ...shared("#669ecb", "#a6d6f1", "#0d111b"), uLevels: number("levels", 6, 40, 24), uElevation: number("elevation", .25, 2, 1), uLineWidth: number("lineWidth", .5, 2.5, 1), uScale: number("scale", .5, 3, 1) },
  fragment: `${declarations}${NOISE_GLSL}
uniform float uLevels; uniform float uElevation; uniform float uLineWidth; uniform float uScale;
float terrain(vec2 p,float t) {
  p=p*uScale*.8+vec2(uSeed*.61,t);
  float n=noise2(p)*.80+noise2(p*1.91+11.2)*.20;
  return pow(smoothstep(.20,.88,n),3.4)*uElevation*1.60;
}
void main() {
  vec2 uv=sourceUv(),p=(uv-.5)*2.0; p.x*=uCssSize.x/max(uCssSize.y,1.0);
  float t=uTime*uSpeed*.35;
  vec3 origin=vec3(0.0,2.7,4.0),ray=normalize(vec3(p.x*.88,p.y-1.0,-1.75));
  float depth=2.5/max(-ray.y,.025);
  for(int i=0;i<9;i++) {
    vec3 hit=origin+ray*depth;
    float next=(origin.y-terrain(hit.xz,t))/max(-ray.y,.025);
    depth=mix(depth,next,.55);
  }
  vec3 hit=origin+ray*depth;
  float h=terrain(hit.xz,t),value=h*uLevels;
  float distance=abs(fract(value+.5)-.5),derivative=fwidth(value),aa=clamp(derivative,.012,.16);
  float line=1.0-smoothstep(aa*.22*uLineWidth,aa*.9*uLineWidth,distance);
  float glow=exp(-distance/max(aa*2.2,.014))*.22;
  float relief=smoothstep(.55,.9,value)*(1.0-smoothstep(.35,.75,derivative));
  float fog=exp(-max(depth-3.0,0.0)*.125)*smoothstep(0.0,.13,1.0-uv.y)*(1.0-smoothstep(16.0,27.0,depth));
  float light=.55+.45*smoothstep(.1,.9,h);
  vec3 ink=mix(uColor,uAccent,smoothstep(.65,1.25,h)*.45);
  vec3 field=uBackground+ink*(line*.72+glow)*fog*light*relief;
  fragColor=vec4(clamp(field,0.0,1.0),1.0);
}`,
};

/** Quantized plasma on a curved phosphor surface, including RGB triads and scanlines. */
export const signalLensShader: ShaderModule = {
  id: "signal-lens", kind: "source", defaults: {}, renderBudget: { maxPixels: 180_000, maxFps: 24 },
  uniforms: { ...shared("#df6eb5", "#8d7df4", "#100e18"), uDensity: number("density", 4, 24, 10), uCurvature: number("curvature", 0, 1, .35), uScanlines: number("scanlines", 0, 1, .65), uChromatic: number("chromatic", 0, 2, .5) },
  fragment: `${declarations}${NOISE_GLSL}
uniform float uDensity; uniform float uCurvature; uniform float uScanlines; uniform float uChromatic;
float plasma(vec2 p,float t) {
  p*=2.4;
  float v=sin(p.x*3.1+sin(p.y*2.2+t)*1.8+t*.55);
  v+=sin(p.y*3.3+cos(p.x*1.6-t*.7)*1.5);
  v+=sin((p.x+p.y)*2.1-t*.8)*.6;
  return .5+v*.19;
}
void main() {
  vec2 uv=sourceUv(),q=(uv-.5)*2.0; float aspect=uCssSize.x/max(uCssSize.y,1.0);
  q*=1.0+dot(q,q)*uCurvature*.12;
  vec2 cells=vec2(uDensity*5.0*aspect,uDensity*5.0);
  vec2 p=(floor((q+1.0)*.5*cells)+.5)/cells*2.0-1.0; p.x*=aspect;
  float t=uTime*uSpeed*.8+uSeed*.17;
  float v=plasma(p,t),signal=smoothstep(.37,.70,v);
  signal=floor(signal*7.0)/7.0;
  float afterglow=smoothstep(.35,.72,plasma(p,t-.22))*.20;
  vec3 hue=mix(uAccent,uColor,smoothstep(.52,.87,v));
  vec3 field=hue*(signal*1.6+afterglow);
  float stripe=mod(floor(gl_FragCoord.x),3.0);
  vec3 triad=mix(vec3(.50),vec3(1),vec3(1.0-step(.5,abs(stripe)),1.0-step(.5,abs(stripe-1.0)),1.0-step(.5,abs(stripe-2.0))));
  field*=mix(vec3(1),triad,uChromatic*.45+.35);
  float scan=.78+.22*cos(floor(gl_FragCoord.y)*3.14159);
  field*=mix(1.0,scan,uScanlines);
  float glass=1.0-smoothstep(.8,1.55,length(q))*.24;
  float edge=(1.0-smoothstep(.985,1.025,abs(q.x)))*(1.0-smoothstep(.985,1.025,abs(q.y)));
  field=mix(uBackground,uBackground+field*glass,edge);
  fragColor=vec4(clamp(field,0.0,1.0),1.0);
}`,
};
