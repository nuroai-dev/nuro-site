import { SphereGeometry } from "three/src/geometries/SphereGeometry.js";
import { Vector3 } from "three/src/math/Vector3.js";
import { Matrix4 } from "three/src/math/Matrix4.js";
import { Matrix3 } from "three/src/math/Matrix3.js";
import { Quaternion } from "three/src/math/Quaternion.js";

// Bright active regions measured in the three AIA views, in solar radii.
// Both the material and the field lines use these local coordinates.
const regions = [
  [
    [-0.706, 0.321],
    [0.625, -0.24],
    [-0.476, 0.436],
    [-0.301, 0.334],
    [-0.098, 0.611],
    [0.348, 0.003],
    [0.416, -0.328],
  ],
  [
    [-0.361, -0.307],
    [-0.416, 0.524],
    [-0.057, 0.578],
    [-0.652, 0.449],
    [-0.253, 0.267],
    [0.625, 0.179],
    [0.078, -0.125],
  ],
  [
    [0.571, -0.111],
    [0.72, 0.314],
    [-0.105, 0.307],
    [0.22, -0.118],
    [0.726, -0.321],
    [-0.645, -0.091],
    [0.382, 0.328],
  ],
];
const tau = Math.PI * 2;
const up = new Vector3(0, 1, 0);
const forward = new Vector3(0, 0, 1);

// A bundle has a common footpoint, direction and cycle. Its individual
// strands expand along different arches and have separate flow phases.
function fieldLines() {
  let state = 57299;
  const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const lines = [];
  function bundle(root, scale, power, count) {
    const across = new Vector3()
      .crossVectors(root, up)
      .normalize()
      .applyAxisAngle(root, random() * tau);
    const along = new Vector3().crossVectors(root, across);
    const phase = tau * random();
    for (let i = 0; i < count; i++) {
      const origin = root
        .clone()
        .addScaledVector(across, (random() - 0.5) * scale * 0.54)
        .addScaledVector(along, (random() - 0.5) * scale * 0.69)
        .normalize();
      const direction = across
        .clone()
        .addScaledVector(along, (random() - 0.5) * 0.8)
        .normalize();
      const length = scale * (0.29 + 0.74 * random());
      lines.push(
        ...origin.toArray(),
        ...direction.toArray(),
        length,
        scale * (0.33 + 0.94 * random()),
        phase,
        random(),
        power * (0.35 + 0.65 * random()),
        random(),
      );
    }
  }
  regions.forEach((face, i) =>
    face.forEach(([x, y], j) => {
      const spot = new Vector3(x, y, Math.sqrt(1 - x * x - y * y)).applyAxisAngle(up, (-i * tau) / 3);
      bundle(spot, j < 2 ? 0.132 : 0.062 + 0.044 * random(), j < 2 ? 1 : 0.6, 54);
      bundle(spot, 0.04 + 0.02 * random(), 0.64, 29);
    }),
  );
  // Smaller, lower loops cover the rest of the star.
  for (let i = 0; i < 740; i++) {
    const y = (2 * (i + 0.5)) / 740 - 1,
      r = Math.sqrt(1 - y * y),
      a = i * 2.39996323;
    bundle(new Vector3(r * Math.cos(a), y, r * Math.sin(a)), 0.009 + random() ** 3 * 0.048, 0.24, 5);
  }
  return new Float32Array(lines);
}

export function solarMesh(gl, loc) {
  function attributes(array, stride) {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, array, gl.STATIC_DRAW);
    for (let i = 0; i < stride / 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, stride * 4, i * 12);
      if (stride > 3) gl.vertexAttribDivisor(i, 1);
    }
    return vao;
  }
  function geometry(steps) {
    const sphere = new SphereGeometry(1, steps, Math.round(steps * 0.56));
    const vao = attributes(sphere.attributes.position.array, 3);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, sphere.index.array, gl.STATIC_DRAW);
    return { vao, count: sphere.index.count };
  }
  const fine = geometry(192);
  const coarse = geometry(88);
  const lines = fieldLines();
  const field = attributes(lines, 12);
  // Keep a representative selection from each bundle at the lower resolution.
  const sparse = attributes(
    lines.filter((_, i) => Math.floor(i / 12) % 10 === 0),
    12,
  );
  gl.bindVertexArray(null);

  // The user's arcball rotation is composed with the star's sidereal turn.
  // Exactly one matrix drives the photosphere, volume and magnetic loops.
  const manual = new Quaternion(),
    delta = new Quaternion(),
    start = new Vector3(),
    to = new Vector3();
  const axis = new Quaternion(),
    spin = new Quaternion(),
    frame = new Matrix4(),
    basis = new Matrix3();
  function point(out, x, y) {
    return out.set(x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))).normalize();
  }
  return {
    reset() {
      manual.identity();
    },
    grab(x, y) {
      point(start, x, y);
    },
    move(x, y) {
      point(to, x, y);
      manual.premultiply(delta.setFromUnitVectors(start, to)).normalize();
      start.copy(to);
    },
    turn(amount) {
      manual.premultiply(delta.setFromAxisAngle(up, amount * tau)).normalize();
    },
    draw(radius, angle, tilt, paint, resolve, economy) {
      spin.setFromAxisAngle(up, tau * angle);
      axis.setFromAxisAngle(forward, tilt).multiply(spin).premultiply(manual);
      basis.setFromMatrix4(frame.makeRotationFromQuaternion(axis));
      gl.uniformMatrix3fv(loc("sunFrame"), false, basis.elements);
      gl.uniform2f(loc("viewport"), gl.drawingBufferWidth, gl.drawingBufferHeight);
      const layer = loc("solarPass");
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      const surface = economy ? coarse : fine;
      gl.bindVertexArray(surface.vao);
      gl.uniform1i(layer, 1);
      gl.drawElements(gl.TRIANGLES, surface.count, gl.UNSIGNED_SHORT, 0);
      gl.bindVertexArray(null);
      gl.disable(gl.CULL_FACE);
      if (paint > 0.02 && resolve < 0.83) {
        gl.depthMask(false);
        gl.uniform1i(layer, 2);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        if (radius > 34) {
          gl.uniform1i(layer, 3);
          gl.bindVertexArray(economy ? sparse : field);
          gl.blendFunc(gl.ONE, gl.ONE);
          gl.drawArraysInstanced(
            gl.TRIANGLE_STRIP,
            0,
            economy ? 20 : 38,
            economy ? Math.ceil(lines.length / 120) : lines.length / 12,
          );
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.bindVertexArray(null);
        }
        gl.depthMask(true);
      }
      gl.disable(gl.DEPTH_TEST);
      gl.uniform1i(layer, 0);
    },
  };
}

// The same orthographic projection and depth range are used at every stop,
// including the printed diagram and the answer transformation.
export const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 direction;
layout(location=2) in vec3 sizePhase;
layout(location=3) in vec3 energy;
uniform int solarPass;
uniform bool economy;
uniform float activity;
uniform vec3 sphere;
uniform vec2 viewport;
uniform mat3 sunFrame;
out vec3 local;
out vec3 strand;
vec4 project(vec3 p){
  return vec4(2.*(sphere.xy+sphere.z*p.xy)/viewport-1.,-.6*p.z,1.);
}
void main(){
 local=vec3(0.);strand=vec3(0.);
 if(solarPass==1){
   local=position;
   gl_Position=project(sunFrame*position);
 }else if(solarPass==3){
   float t=float(gl_VertexID/2)/(economy?9.:18.);
   float side=float((gl_VertexID&1)*2-1);
   float phase=sizePhase.z+activity*1.14;
   float pulse=.5+.5*sin(phase+energy.x*.86);
   float height=sizePhase.y*(.44+.65*pulse);
   float theta=t*3.14159265;
   float arch=sin(theta);
   vec3 tangent=cross(direction,position);
   float bow=.21*sin(phase*.8+energy.x+t*2.)+.32*(energy.z-.5);
   vec3 offset=direction*sizePhase.x;
   vec3 lift=height*(position+tangent*bow);
   vec3 p=position*.996+cos(theta)*offset+arch*lift;
   vec3 eye=sunFrame*p;
   vec2 slope=(sunFrame*(cos(theta)*lift-arch*offset)).xy;
   vec2 normal=vec2(-slope.y,slope.x)/max(.00001,length(slope));
   float width=max(1.15/sphere.z,.0022+.018*energy.z*energy.z);
   eye.xy+=normal*side*width;
   float flow=.52+.48*sin(6.28318*(t*1.14+energy.x)-activity*3.);
   float gain=energy.y*(.24+.76*pulse)*(.32+.68*flow)*(.078+.36*(1.-energy.z));
   strand=vec3(side,gain*(economy?2.45:1.),arch);
   gl_Position=project(eye);
 }else{
   vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
   gl_Position=vec4(p*2.-1.,.98,1.);
 }
}`;
