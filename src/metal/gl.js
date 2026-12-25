// Small WebGL2 helper: one full-quad program per canvas.
const VERT = `#version 300 es
in vec2 p; out vec2 uv; void main(){ uv = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

export function quad(canvas, frag, opts = {}) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance', ...opts });
  if (!gl) return null;
  // Compiling can take seconds on some laptops, so it runs in the background where the
  // browser allows it. Until then ready() is false, drawing is skipped and values are kept.
  const later = gl.getExtension('KHR_parallel_shader_compile');
  const sh = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram(), vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float;
${frag}`);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.bindAttribLocation(prog, 0, 'p');
  gl.linkProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  let ok = false;
  const kept = {}, units = {}, cache = {};
  const at = (n) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(prog, n)));
  const ready = () => {
    if (ok) return true;
    if (gl.isContextLost() || (later && !gl.getProgramParameter(prog, later.COMPLETION_STATUS_KHR))) return false;
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog)); return false; }
    ok = true;
    gl.useProgram(prog);
    for (const n in units) gl.uniform1i(at(n), units[n]);
    api.set(kept);
    return true;
  };
  const api = {
    gl,
    ready,
    set(uniforms) {
      if (!ok) { Object.assign(kept, uniforms); return; }
      for (const n in uniforms) {
        const v = uniforms[n], l = at(n);
        if (l === null) continue;
        if (typeof v === 'number') gl.uniform1f(l, v);
        else if (v instanceof Float32Array) gl.uniform4fv(l, v);
        else if (v.length === 2) gl.uniform2f(l, v[0], v[1]);
        else if (v.length === 3) gl.uniform3f(l, v[0], v[1], v[2]);
        else gl.uniform4f(l, v[0], v[1], v[2], v[3]);
      }
    },
    sampler(n, unit) { if (ok) gl.uniform1i(at(n), unit); else units[n] = unit; },
    texture(source, unit) {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    },
    size(w, h) { if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } },
    draw(w = canvas.width, h = canvas.height) { if (!ready()) return; gl.viewport(0, 0, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3); },
    lose() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
  return api;
}

// The studio the metal reflects. Sampled three times, slightly apart, so the
// hard edges between light and dark split into colour like real polished chrome.
export const CHROME = `
uniform float uStripes, uRainbow, uFlow, uBright;
float band(float v){
  float a = .5+.5*cos(v*6.2831);
  float s = smoothstep(.10,.34,a);
  float grey = .60+.40*smoothstep(.25,1.,a);
  return mix(.05,grey,s) + .06*sin(v*4.1+1.);
}
vec3 chrome(float v){
  float d = .026*uRainbow;
  vec3 c = vec3(band(v+d), band(v), band(v-d));
  float l = dot(c,vec3(.33));
  c = mix(c, c*vec3(.92,.93,1.12), smoothstep(.55,.0,l));
  return c*uBright;
}
float wave(vec2 p, float t){
  return sin(p.x*1.7+t*.61)*.5 + sin(p.y*2.1-t*.47+p.x)*.5 + sin((p.x+p.y)*1.3+t*.33)*.45;
}`;
