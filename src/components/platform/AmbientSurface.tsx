import { useEffect, useRef } from 'react';

const vertex = `attribute vec2 position; void main(){gl_Position=vec4(position,0.,1.);}`;
const fragment = `
precision mediump float;
uniform vec2 resolution;
uniform float time;
uniform vec3 cyan;
uniform vec3 rose;
uniform vec3 carbon;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+12.7;a*=.5;}return v;}
void main(){
 vec2 uv=gl_FragCoord.xy/resolution;
 vec2 p=uv*vec2(resolution.x/resolution.y,1.);
 float t=time*.025;
 vec2 warp=vec2(fbm(p*2.2+vec2(t,-t)),fbm(p*2.2+vec2(4.1,-t*.7)));
 float field=fbm(p*3.1+warp*2.7+vec2(0.,-t));
 float wave=sin(p.x*4.5+field*5.+t*.7)*.13;
 float spread=smoothstep(.18,.79,1.-uv.y+wave+field*.34);
 float membrane=smoothstep(.21,.75,field);
 float bloom=spread*(.24+membrane*.82);
 float thread=sin((p.x*.73+p.y*.28+warp.x*.31)*22.+t);
 float streak=pow(max(0.,1.-abs(thread)),22.)*smoothstep(.35,.7,field)*spread;
 float grain=hash(gl_FragCoord.xy)*.09;
 vec3 light=mix(cyan,rose,clamp(streak*2.8,0.,1.));
 vec3 color=mix(carbon,light,bloom*.84);
 color*=.88+noise(p*180.)*.19;
 color+=grain*.17;
 gl_FragColor=vec4(color,1.);
}`;

/** Decorative, procedural light beneath a textured membrane; never loads image assets. */
export function AmbientSurface() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false });
    if (!gl) return;
    const shaders: WebGLShader[] = [];
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
      shaders.push(shader); return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, vertex), fs = compile(gl.FRAGMENT_SHADER, fragment);
    const program = gl.createProgram();
    if (!vs || !fs || !program) { shaders.forEach(s => gl.deleteShader(s)); return; }
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); shaders.forEach(s => gl.deleteShader(s)); return; }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const css = getComputedStyle(canvas);
    for (const name of ['cyan','rose','carbon']) {
      const values = css.getPropertyValue(`--ambient-${name}`).trim().split(/\s+/).map(Number);
      gl.uniform3f(gl.getUniformLocation(program, name), values[0] ?? 0, values[1] ?? 0, values[2] ?? 0);
    }
    const resolution = gl.getUniformLocation(program, 'resolution');
    const clock = gl.getUniformLocation(program, 'time');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const start = performance.now();
    const draw = () => {
      const width = Math.max(1, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.25)));
      const height = Math.max(1, Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 1.25)));
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; gl.viewport(0,0,width,height); }
      gl.uniform2f(resolution,width,height);
      gl.uniform1f(clock,motion.matches ? 0 : (performance.now()-start)/1000);
      gl.drawArrays(gl.TRIANGLES,0,6);
      if (!motion.matches && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const restart = () => { cancelAnimationFrame(frame); draw(); };
    const observer = new ResizeObserver(restart); observer.observe(canvas);
    document.addEventListener('visibilitychange',restart);
    motion.addEventListener('change',restart);
    draw();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); document.removeEventListener('visibilitychange',restart); motion.removeEventListener('change',restart); gl.deleteBuffer(buffer); gl.deleteProgram(program); shaders.forEach(s => gl.deleteShader(s)); };
  }, []);
  return <canvas ref={canvasRef} className="ambient-canvas" aria-hidden="true" />;
}