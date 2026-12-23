// View from Earth. The camera moves through one continuous scene in CSS pixels.
// Phase is a fraction of a synodic month, with 0.5 opposite the Sun.
import { solarMesh, vertex } from "./solar.js";
import { PALETTE } from "@/components/voice/runtime/expressions.js";

// Use the character's own colours, converted once when building the shader.
const pigment = (hex) =>
  "vec3(" +
  hex
    .slice(1)
    .match(/../g)
    .map((v) => (parseInt(v, 16) / 255).toFixed(4))
    .join(",") +
  ")";
const fragment = `#version 300 es
precision highp float;
precision highp int;
out vec4 color;
uniform int solarPass;
uniform bool economy;
uniform mat3 sunFrame;
in vec3 local;
in vec3 strand;
uniform vec3 sphere;
uniform vec2 light;
uniform bool earth;
uniform float angle;
uniform sampler2D lunar, relief, day, clouds, night;
const float tau=6.28318530718;
vec2 coord(vec3 n){
 return vec2(0.5+atan(n.x,n.z)/tau+angle,0.5-asin(clamp(n.y,-1.,1.))/3.14159265359);
}
uniform sampler2D skin, ice, later, sequence;
uniform float sequenceReady;
vec3 observation(vec2 p,float index){
  vec2 tile=vec2(mod(index,4.),floor(index/4.));
  return textureLod(sequence,(tile+clamp(p,vec2(.002),vec2(.998)))/vec2(4.,3.),0.).rgb;
}
uniform float time,resolve,activity;
uniform vec3 pulse;
const vec3 blue=${pigment(PALETTE.blue)};
const vec3 lavender=${pigment(PALETTE.lavender)};
const vec3 pink=${pigment(PALETTE.pink)};
const vec3 peach=${pigment(PALETTE.peach)};
uniform sampler2D solarEast,solarWest;
uniform int body;
uniform vec3 build;
uniform float tilt;
uniform float userPitch;
uniform float widen;
uniform float beforeAngle;
mat2 turn(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float lineGrid(vec2 st){
 vec2 gr=abs(fract(st-.5)-.5)/max(fwidth(st),vec2(.0001));
 return 1.-smoothstep(.2,.98,min(gr.x,gr.y));
}
// Prevailing winds move cloud tops relative to the terrain. Use the same
// coordinates when the whole Earth opens out into the Moon's horizon.
float cloudAt(vec2 uv){
 float wind=.0036+.0018*cos(uv.y*34.);
 return texture(clouds,uv-vec2(time*wind,.0018*sin(uv.x*tau*5.+time*.44))).r;
}
// Three projected AIA views spaced by 120 degrees in longitude. Rotate the
// normal first so a feature crosses the face, foreshortens and sets at the limb.
vec3 photosphere(vec3 n,float stamp,float lod) {
 vec2 s=n.xz;
 vec2 east=turn(tau/3.)*s;
 vec2 west=turn(-tau/3.)*s;
 vec3 view=vec3(s.y,east.y,west.y)/max(length(s),.0001);
 vec3 w=smoothstep(vec3(.30),vec3(.69),view);
 // Fade the seams towards the poles, where the three projections converge.
 w=mix(vec3(1.,0.,0.),w,smoothstep(.02,.24,length(s)));
 w/=max(.001,w.x+w.y+w.z);
 vec2 p=vec2(.5)+vec2(s.x,-n.y)*.386;
 vec3 sampleA=textureLod(skin,p,lod).rgb;
 vec3 sampleB=textureLod(solarEast,vec2(.5)+vec2(east.x,-n.y)*.386,lod).rgb;
 vec3 sampleC=textureLod(solarWest,vec2(.5)+vec2(west.x,-n.y)*.386,lod).rgb;
 float k=floor(stamp);
 vec3 evolution=mix(observation(p,k),observation(p,k+1.),fract(stamp));
 vec3 base=mix(sampleA,textureLod(later,p,lod).rgb,.42+.38*sin(activity*1.72));
 vec3 actual=mix(base,evolution+.61*(base-textureLod(skin,p,2.4).rgb),.81*sequenceReady);
 return actual*w.x+sampleB*w.y+sampleC*w.z;
}
// Positions below are in the Sun's frame, including the motion of the gas.
// Only the angle of incidence can change brightness when turning the star.
float flux(vec3 p,float lod){
 vec2 a=p.xz,b=turn(tau/3.)*a,c=turn(-tau/3.)*a;
 vec3 w=smoothstep(vec3(.30),vec3(.69),vec3(a.y,b.y,c.y)/max(length(a),.001));
 w=mix(vec3(1.,0.,0.),w,smoothstep(.02,.24,length(a)));
 w/=max(.001,w.x+w.y+w.z);
 vec3 light=vec3(.58,.34,.08);
 return dot(w,vec3(
   dot(light,textureLod(skin,.5+.386*vec2(a.x,-p.y),lod).rgb),
   dot(light,textureLod(solarEast,.5+.386*vec2(b.x,-p.y),lod).rgb),
   dot(light,textureLod(solarWest,.5+.386*vec2(c.x,-p.y),lod).rgb)));
}
vec3 sunlight(vec3 p,float facing){
 float t=activity;
 float stamp=5.5+5.499*sin(t*.74+.51);
 // Small eddies in the tangent plane. The large-scale structure remains
 // fixed at the footpoints of the field lines, all the way to the poles.
 vec2 seed=.5+.225*p.xy+.052*p.z+vec2(.014*cos(t*.81),.012*sin(t*.6));
 vec3 eddies=vec3(textureLod(skin,seed,4.2).r,
                  textureLod(skin,.98-seed,3.8).r,
                  textureLod(skin,.5+.218*p.yz+.013*sin(t*.84),4.).r)-.42;
 vec3 normal=normalize(p+.021*eddies);
 float heat=textureLod(skin,seed+.06*eddies.xy,2.4).r;
 float lod=clamp(log2(480./(sphere.z*max(.17,facing)))-.73,0.,3.2);
 vec3 material=photosphere(normal,stamp,lod);
 vec3 low=vec3(flux(normal,3.2));
 float f=dot(material,vec3(.58,.34,.08));
 f+=.21*(f-low.r);
 f*=.874+.4*heat;
 f+=.29*(heat-.41)*smoothstep(.32,.68,f);
 // Optically thin emission grows along longer paths near the limb.
 f+=.17*exp(-facing*6.)+.046*(1.-facing);
 float high=smoothstep(.35,.8,f);
 float boost=pow(max(0.,f-.045),1.49);
 vec3 fire=vec3(3.26,1.34,.4)*boost+vec3(.04,.18,.23)*high;
 return 1.-exp(-fire*1.52)+vec3(.115,.19,.3)*smoothstep(.56,1.,f);
}
// Integrate a thin, emitting shell beyond the solid surface. Every sample
// traces back to a rotating surface position. Depth hides the far side.
vec4 corona(vec2 xy){
 float d=length(xy), h=max(0.,d-1.);
 if(d<.995 || d>1.31)discard;
 float emission=0.;
 vec3 origin=transpose(sunFrame)*vec3(xy,0.);
 vec3 ray=transpose(sunFrame)*vec3(0.,0.,1.);
 int steps=economy?1:3;
 for(int i=-steps;i<=steps;i++){
   vec3 path=origin+ray*(float(i)*(economy?.175:.089));
   float height=max(0.,length(path)-1.);
   vec3 root=normalize(path);
   float strength=flux(root,economy?3.7:3.2);
   float heat=smoothstep(.31,.67,strength);
   float pulse=.5+.5*sin(dot(root,vec3(17.,25.,-21.))+activity*1.84-height*23.);
   float scale=.012+.012*pulse+heat*(.031+.038*pulse);
   emission+=(.07+strength*.32+heat*.86)*exp(-height/scale);
 }
 float energy=(economy?.756:.39)*emission;
 vec3 light=1.-exp(-vec3(1.,.51,.19)*energy);
 light+=vec3(.21,.115,.06)*exp(-h*17.);
 float alpha=1.-smoothstep(.15,.303,h);
 alpha*=smoothstep(.035,.98,build.y)*(1.-smoothstep(.0,.68,resolve));
 return vec4(light,max(light.r,light.g))*alpha;
}
// A curved wave of light follows the mesh. The white centre picks out
// intersections, then leaves a softer trail along the existing wires.
vec4 wireLight(vec2 point,float depth,vec2 cell,float ink){
 float along=dot(point,pulse.xy)*.132+.061*depth;
 float s=fract(pulse.z-along+.5)-.5;
 float wave=.5+.5*cos(tau*(s+.105));
 vec3 hue=mix(blue,lavender,smoothstep(.04,.48,wave));
 hue=mix(hue,pink,smoothstep(.46,.93,wave));
 hue=mix(hue,peach,.65*smoothstep(.92,1.,wave));
 // Keep the character's pastel highlights, with richer colour in shadow.
 vec3 tint=pow(hue,vec3(2.15));
 float beam=exp(-s*s*175.);
 float core=exp(-s*s*1300.);
 vec2 dist=abs(fract(cell-.5)-.5)/max(fwidth(cell),vec2(.0001));
 float node=exp(-dot(dist,dist)*.24);
 float thread=exp(-min(dist.x,dist.y)*.65);
 float glint=core*(.37+.63*node);
 float halo=beam*(.14+.24*thread)+glint*.43;
 vec3 light=mix(tint,hue,.34+.43*beam);
 light=mix(light,vec3(1.),glint*.70);
 return vec4(mix(vec3(.095,.105,.17),light,ink),ink*halo);
}
void orb(vec2 point){
 vec2 q=turn(tilt)*point;
 float px=1./sphere.z,d=length(q);
 bool isSun=body==0, ringed=body==6;
 vec3 n=vec3(q,sqrt(max(0.,1.-d*d)));
 float front=1.-smoothstep(1.-px,1.+px,d);
 float edge=pow(1.-n.z,3.);
 vec3 surfaceNormal=n;
 surfaceNormal.yz=turn(userPitch)*n.yz;
 vec2 uv=coord(surfaceNormal);
 vec2 flow=uv;
 // Gas giants have belts of different winds. Displacements stay bounded
 // to keep the great storms coherent even when the page is left open.
 if(body>=5)flow.x+=.004*sin(uv.y*63.+.5*sin(uv.y*19.))*sin(.74*time);
 vec3 tex=texture(skin,flow).rgb;
 if(body==7||body==8){
   float lon=tau*flow.x;
   float lat=flow.y+.005*sin(4.*lon+19.*flow.y+.25*time);
   float band=sin(95.*lat+.3*sin(7.*lon+32.*lat))*.35+.48*sin(45.*lat+sin(2.*lon));
   float cloudswept=smoothstep(.57,1.14,band+.6*sin(3.*lon+77.*lat)+.25*sin(11.*lon+137.*lat));
   tex=tex*(1.+.043*band)+vec3(.085,.108,.12)*cloudswept*(body==7?.62:1.);
 }
 vec3 L=normalize(vec3(-.84,.22,.46));
 if(body==1||body==2)L=normalize(vec3(-sin(build.z),.075,-cos(build.z)));
 float diffuse=dot(n,L);
 float sky=smoothstep(-.19,.33,diffuse);
 float lit=pow(max(0.,diffuse+.015),.48);
 vec3 air=body==3?vec3(.14,.55,1.):body==4?vec3(.94,.38,.19):tex;
 vec3 base=tex*(.072+.96*lit)+vec3(.016,.017,.041);
 if(body==3){
    float cloud=cloudAt(uv);
    vec3 surface=mix(tex*vec3(.82,.93,1.15),vec3(.98),pow(cloud,.93));
    base=surface*(.085+lit*.96)+texture(night,uv).rgb*(1.-sky)*vec3(1.,.89,.7);
    base+=vec3(.10,.24,.43)*lit*.45+vec3(.06,.19,.38)*pow(1.-n.z,1.6);
 }
 if(body==8)base*=vec3(1.,1.24,1.27);
 base+=air*(edge*(.16+.73*sky));
 base+=vec3(.25,.36,.69)*pow(1.-n.z,12.)*.39;
 vec4 real=vec4(base*front,front);
 if(isSun){
    vec3 position=normalize(local);
    uv=vec2(0.5+atan(position.x,position.z)/tau,0.5-asin(position.y)/3.14159265);
    vec3 fire=sunlight(position,max(0.,(sunFrame*position).z));
    float alpha=max(front,min(1.,fire.r));
    vec3 pearl=mix(vec3(.64,.74,1.),vec3(1.,.76,.86),smoothstep(-1.,1.,q.x));
    float cooling=smoothstep(.0,.78,resolve);
    vec3 core=mix(fire,pearl*(.62+fire.r*.45)*alpha,cooling);
    real=vec4(core,alpha)*(1.-smoothstep(.63,1.,resolve));
    tex=fire;
 }
 // Intersect a tilted ring plane. Its near arc covers the ball and its
 // far arc passes behind the ball. A shadow travels across the band.
 float pitch=.305+.055*sin(.48*time+.32);
 vec2 plane=vec2(q.x,q.y/pitch);
 float ringD=length(plane);
 float band=smoothstep(1.18,1.2,ringD)*(1.-smoothstep(2.28,2.30,ringD));
 float ringLine=0.;
 if(ringed){
    vec4 strip=texture(ice,vec2((ringD-1.18)/1.12,.5));
    float shadow=mix(.33,1.,smoothstep(.94,1.07,length(plane-vec2(.47,.1))));
    // The inside of the ring sweeps faster than its outer edge.
    float azimuth=atan(plane.y,plane.x)-time*.77/pow(max(ringD,1.18),1.5);
    float silicate=1.+.034*sin(8.*azimuth+ringD*12.)+.021*cos(19.*azimuth);
    float visible= q.y<0.?1.:1.-front;
    float a=band*visible*min(1.,.08+strip.a*1.27);
    vec3 c=strip.rgb*1.4*shadow*silicate+vec3(.08,.063,.043);
    real=mix(real,vec4(c,1.),a);
    ringLine=visible*band*(.32+.68*lineGrid(vec2(ringD*6.,.4)));
 }
 if(build.y>=1.){color=real;return;}
 vec2 cell=uv*vec2(24,12);
 float grid=lineGrid(cell);
 float rim=1.-smoothstep(px,px*2.7,abs(d-1.));
 float z=clamp(build.x,0.,1.);
 float lattice=max(max(rim,front*grid*mix(1.,.84,z)),ringLine);
 float paperAlpha=front*mix(.048,.64,z);
 vec4 mesh=vec4(mix(vec3(.13,.14,.24),vec3(.019,.032,.090),z)*paperAlpha,paperAlpha);
 vec4 wire=wireLight(point,n.z,cell,z);
 mesh=mix(mesh,vec4(wire.rgb,1.),lattice);
 float glow=wire.a*max(front,ringLine);
 mesh.rgb+=wire.rgb*glow*(1.-.56*lattice);
 mesh.a=max(mesh.a,glow);
 float scan=build.y*2.86-1.43;
 float line=q.x*.8+q.y*.38+.12*(tex.g-.5);
 float sweep=smoothstep(line-.065,line+.065,scan);
 if((isSun||ringed)&&d>1.)sweep=smoothstep(.03,.97,build.y);
 color=mix(mesh,real,sweep);
 float hit=exp(-abs(scan-line)*22.)*front;
 color.rgb+=hit*mix(blue,pink,.5+.5*sin(tau*pulse.z))*1.12;
 color.a=max(color.a,hit);
}
void main(){
 vec2 xy=(gl_FragCoord.xy-sphere.xy)/sphere.z;
 if(solarPass==2){color=corona(xy);return;}
 if(solarPass==3){
    float energy=exp(-4.9*strand.x*strand.x)*strand.y;
    energy*=smoothstep(.15,.98,build.y)*(1.-smoothstep(.0,.68,resolve));
    energy*=smoothstep(34.,115.,sphere.z)*(1.+.95*smoothstep(.88,1.05,length(xy)));
    color=vec4(1.,.604,.29,1.)*energy;
    return;
 }
 if(body>=0){orb(xy);return;}
 float d=length(xy), px=1./sphere.z;
 vec3 n=vec3(xy,sqrt(max(0.,1.-d*d)));
 float alpha=1.-smoothstep(1.-px,1.+px,d);
 if(earth){
   vec3 dailyN=vec3(turn(.155)*xy,n.z);
   vec2 dailyUV=coord(dailyN)+vec2(beforeAngle-angle,0.);
   float diffuse=dot(dailyN,normalize(vec3(-.84,.22,.46)));
   float dayLit=pow(max(0.,diffuse+.015),.48);
   float rim=pow(1.-n.z,3.);
   vec3 daySky=mix(texture(day,dailyUV).rgb*vec3(.82,.93,1.15),vec3(.98),pow(cloudAt(dailyUV),.93));
   vec3 dayColor=daySky*(.085+dayLit*.96)+texture(night,dailyUV).rgb*(1.-smoothstep(-.19,.33,diffuse))*vec3(1.,.89,.7);
   dayColor+=vec3(.10,.24,.43)*dayLit*.45+vec3(.06,.19,.38)*pow(1.-n.z,1.6)+vec3(.14,.55,1.)*rim*(.16+.73*smoothstep(-.19,.33,diffuse));
   dayColor+=vec3(.25,.36,.69)*pow(1.-n.z,12.)*.39;
   float glow=exp(-max(0.,d-1.)*135.);
   float haze=exp(-max(0.,d-1.)*20.);
   vec3 sun=normalize(vec3(.4,.6,-.6));
   float sunward=clamp(dot(n,sun)*1.5+.05,0.,1.);
   vec3 a=vec3(.11,.36,.95)*glow + vec3(.29,.32,.72)*haze*.42+vec3(.7,.82,1.)*glow*glow*glow;
   if(d>1.+px){
     color=vec4(a*sunward,clamp((glow+haze*.46)*sunward,0.,1.))*widen;return;
   }
   vec3 N=vec3(n.x,n.y*.54-n.z*.842,n.y*.842+n.z*.54);
   vec2 uv=coord(N);
   vec3 c=texture(day,uv).rgb;
   float cloud=cloudAt(uv);
   c=mix(c*vec3(.58,.8,1.08),vec3(.9,.95,1.),pow(cloud,.88));
   vec3 nightside=texture(night,uv).rgb*vec3(1.,.79,.65);
   vec3 surface=c*pow(sunward,.65)+nightside*(1.-sunward)*.97;
   surface+=vec3(.11,.34,.86)*sunward*pow(1.-n.z,3.);
   surface+=vec3(.81,.8,.93)*sunward*pow(1.-n.z,22.);
   color=mix(vec4(dayColor*alpha,alpha),vec4(mix(a*sunward,surface,alpha),1.),widen);return;
 }
 if(alpha<=0.)discard;
 vec2 uv=coord(n);
 vec3 base=texture(lunar,uv).rgb;
 float albedo=dot(base,vec3(.28,.65,.07));
 vec2 stepUV=vec2(1./4096.,1./2048.);
 float dx=texture(relief,uv+vec2(stepUV.x,0)).r-texture(relief,uv-vec2(stepUV.x,0)).r;
 float dy=texture(relief,uv+vec2(0,stepUV.y)).r-texture(relief,uv-vec2(0,stepUV.y)).r;
 vec3 tangent=normalize(vec3(n.z,0.,-n.x));
 vec3 bump=normalize(n-(dx*tangent-dy*cross(n,tangent))*2.65);
 vec3 sun=vec3(light.x,0.,light.y);
 float facing=dot(n,sun);
 float lit=clamp(dot(bump,sun),0.,1.)*smoothstep(-.07,.04,facing);
 float l=pow(lit,.42);
 float edge=pow(1.-n.z,5.);
 float grit=clamp((albedo-.43)*1.4+.49,.05,1.);
 vec3 sky=vec3(.19,.235,.42)*(.39+.61*grit)*(.74+.26*n.z);
 sky+=edge*vec3(.13,.135,.26);
 vec3 face=mix(vec3(.84,.83,.98),vec3(1.05,1.02,1.),l)*grit*1.17;
 vec3 tint=mix(vec3(.49,.65,1.),vec3(1.,.67,.81),n.y*.5+.5);
 vec3 pixel=sky*(.78-.41*l)+face*l+tint*edge*lit*.21;
 color=vec4(pixel*alpha,alpha);
}`;

export async function makeSky(canvas, fail) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: false,
    premultipliedAlpha: true,
    depth: true,
    preserveDrawingBuffer: location.search.includes("bake"),
  });
  if (!gl) throw Error("WebGL unavailable");
  canvas.addEventListener("webglcontextlost", fail);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const prog = gl.createProgram();
  const shaders = [];
  for (const [type, str] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, str);
    gl.compileShader(shader);
    shaders.push(shader);
    gl.attachShader(prog, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(prog);
  // Reading compile status synchronously during a scroll can block WebKit.
  if (parallel) {
    while (!gl.getProgramParameter(prog, parallel.COMPLETION_STATUS_KHR)) {
      if (gl.isContextLost()) throw Error("WebGL context lost");
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  }
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const details = shaders.map((s) => gl.getShaderInfoLog(s)).join("\n");
    throw Error(gl.getProgramInfoLog(prog) + details);
  }
  gl.useProgram(prog);
  const uniforms = Object.create(null);
  const loc = (name) => (uniforms[name] ??= gl.getUniformLocation(prog, name));
  const sphere = loc("sphere"),
    sun = loc("light"),
    rotation = loc("angle"),
    earth = loc("earth");
  const ids = [
    "sdo-171",
    "mercury",
    "venus_atmosphere",
    "earth",
    "mars",
    "jupiter",
    "saturn",
    "uranus",
    "neptune",
    "ring",
    "sdo-171-later",
    "sdo-01",
    "sdo-19",
  ];
  const fixed = {
    lunar: "moon",
    relief: "height",
    day: "earth_day",
    night: "earth_night",
    clouds: "earth_cloud",
  };
  // Decode ahead of upload and share the day map between both Earth views.
  const fallback = (src) =>
    new Promise((ok, failed) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = async () => {
        // A load event alone can leave a full WebP decode inside texImage2D.
        try {
          await image.decode();
        } catch {
          /* use the loaded image */
        }
        ok(image);
      };
      image.onerror = () => failed(Error("Unable to load " + src));
      image.src = src;
    });
  let worker;
  if (typeof Worker === "function" && typeof OffscreenCanvas === "function") {
    try {
      worker = new Worker("/texture-worker.js");
    } catch {
      /* use image elements */
    }
  }
  async function decode(src, blob) {
    if (!worker || !blob) return fallback(src);
    const raw = await new Promise((resolve) => {
      const stop = () => {
        worker?.terminate();
        worker = undefined;
        resolve(null);
      };
      worker.onerror = stop;
      worker.onmessage = ({ data }) =>
        data.unsupported ? stop() : resolve(data);
      worker.postMessage({ src, blob });
    });
    return raw || fallback(src);
  }
  const put = (unit, image, mips = true) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    const object = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, object);
    if (image.pixels) {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        image.width,
        image.height,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array(image.pixels),
      );
    } else {
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        image,
      );
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
    );
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
    return object;
  };
  const sources = [
    ...Object.values(fixed).map((path) => "/orbit/" + path + ".webp"),
    ...ids.map((n) => (n === "earth" ? null : "/solar/" + n + ".webp")),
  ];
  const atlas =
    gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 4096
      ? "/solar/aia-sequence.webp"
      : null;
  const assets = [...sources, atlas].map((src) =>
    src && worker
      ? fetch(src)
          .then((r) => (r.ok ? r.blob() : null))
          .catch(() => null)
      : null,
  );
  const maps = [];
  let liveSun = false;
  try {
    for (let i = 0; i < sources.length; i++) {
      const src = sources[i];
      if (src === null) {
        maps.push(maps[2]);
        continue;
      }
      const image = await decode(src, await assets[i]);
      if (!document.hidden) await new Promise((r) => requestAnimationFrame(r));
      maps.push(put(Math.min(i, 5), image));
      if (i < 5) gl.uniform1i(loc(Object.keys(fixed)[i]), i);
    }
    gl.uniform1i(loc("sequence"), 8);
    gl.activeTexture(gl.TEXTURE8);
    gl.bindTexture(gl.TEXTURE_2D, maps[5]);
    if (atlas) {
      // Missing optional time series still leaves two full-disc observations.
      try {
        const image = await decode(atlas, await assets.at(-1));
        put(8, image, false);
        liveSun = true;
      } catch {
        /* use the two-frame observation */
      }
    }
  } finally {
    worker?.terminate();
  }
  const textures = maps.slice(5);
  const body = loc("body"),
    build = loc("build"),
    tilt = loc("tilt");
  gl.uniform1i(loc("solarEast"), 9);
  gl.activeTexture(gl.TEXTURE9);
  gl.bindTexture(gl.TEXTURE_2D, textures[11]);
  gl.uniform1i(loc("solarWest"), 10);
  gl.activeTexture(gl.TEXTURE10);
  gl.bindTexture(gl.TEXTURE_2D, textures[12]);
  gl.uniform1i(loc("skin"), 5);
  gl.uniform1i(loc("later"), 7);
  gl.activeTexture(gl.TEXTURE7);
  gl.bindTexture(gl.TEXTURE_2D, textures[10]);
  gl.uniform1i(loc("ice"), 6);
  gl.activeTexture(gl.TEXTURE6);
  gl.bindTexture(gl.TEXTURE_2D, textures[9]);
  gl.activeTexture(gl.TEXTURE5);
  gl.enable(gl.SCISSOR_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const sun3D = solarMesh(gl, loc);
  let slowFrames = 0,
    lastSunFrame = 0,
    economy = false;
  function render(
    w,
    h,
    x,
    y,
    r,
    phase,
    turn,
    horizon,
    longitude,
    bodies = [],
    earthRadius,
    earthCenter,
    opening = 1,
    spin = 0,
    seconds = 0,
    activity = seconds,
  ) {
    // Scale detail once if sustained frame cost is too high for the device.
    // Avoid reallocation during every camera move or using GPU identification.
    if (!economy && !location.search.includes("bake")) {
      const now = performance.now();
      const elapsed = now - lastSunFrame;
      const close = bodies.some(
        (b) =>
          b.id === 0 &&
          b.r > 100 &&
          Math.abs(b.x - w * 0.5) < w * 0.5 + b.r &&
          Math.abs(b.y - h * 0.5) < h * 0.5 + b.r,
      );
      slowFrames = close && elapsed > 48 && elapsed < 550 ? slowFrames + 1 : 0;
      lastSunFrame = close ? now : 0;
      if (slowFrames >= 3) {
        economy = true;
        gl.uniform1i(loc("economy"), 1);
      }
    }
    const ratio = Math.min(
      2,
      devicePixelRatio,
      Math.sqrt((economy ? 600000 : 3.1e6) / (w * h)),
    );
    const W = Math.round(w * ratio),
      H = Math.round(h * ratio);
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
      gl.viewport(0, 0, W, H);
    }
    gl.scissor(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1i(body, -1);
    gl.uniform1f(loc("time"), seconds);
    gl.uniform1f(loc("activity"), activity);
    gl.uniform1f(loc("sequenceReady"), liveSun ? 1 : 0);
    if (horizon < h * 1.3) {
      const R = earthRadius || Math.max(w * 0.93, h * 1.1);
      gl.scissor(
        0,
        0,
        W,
        Math.max(1, Math.ceil((h - horizon + R * 0.24) * ratio)),
      );
      gl.uniform3f(
        sphere,
        (earthCenter ?? w * 0.63) * ratio,
        (h - horizon - R) * ratio,
        R * ratio,
      );
      gl.uniform1f(rotation, longitude);
      gl.uniform1f(loc("widen"), opening);
      gl.uniform1f(loc("beforeAngle"), spin);
      gl.uniform1i(earth, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    for (const item of bodies) {
      const {
        id,
        x,
        y,
        r,
        rotation: rot,
        ink = 1,
        paint = 1,
        tilt: roll = 0,
      } = item;
      const rad = r * (id === 6 ? 2.36 : id === 0 ? 1.64 : 1.04) + 3;
      if (r < 0.5 || x + rad < 0 || x - rad > w || y + rad < 0 || y - rad > h)
        continue;
      gl.uniform1i(body, id);
      if (id === 0) gl.uniform1f(loc("resolve"), item.resolve || 0);
      gl.bindTexture(gl.TEXTURE_2D, textures[id]);
      gl.uniform3f(sphere, x * ratio, (h - y) * ratio, r * ratio);
      gl.uniform3f(build, ink, paint, item.sunlight ?? 2.12);
      if (paint < 1)
        gl.uniform3f(loc("pulse"), item.scanX ?? 1, item.scanY ?? 0, item.scan);
      gl.uniform1f(tilt, roll);
      gl.uniform1f(loc("userPitch"), item.pitch ?? 0);
      gl.uniform1f(rotation, rot);
      gl.scissor(
        Math.floor((x - rad) * ratio),
        Math.floor((h - y - rad) * ratio),
        Math.ceil(rad * 2 * ratio) + 2,
        Math.ceil(rad * 2 * ratio) + 2,
      );
      if (id === 0)
        sun3D.draw(r * ratio, rot, roll, paint, item.resolve || 0, economy);
      else gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.uniform1i(body, -1);
    if (r > 0) {
      gl.uniform3f(sphere, x * ratio, (h - y) * ratio, r * ratio);
      gl.uniform2f(
        sun,
        Math.sin(phase * Math.PI * 2),
        -Math.cos(phase * Math.PI * 2),
      );
      gl.uniform1f(rotation, turn);
      gl.uniform1i(earth, 0);
      gl.scissor(
        Math.floor((x - r) * ratio - 2),
        Math.floor((h - y - r) * ratio - 2),
        Math.ceil(2 * r * ratio) + 5,
        Math.ceil(2 * r * ratio) + 5,
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }
  render.sun = sun3D;
  return render;
}
