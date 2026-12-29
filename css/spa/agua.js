// Agua interactiva: piscina de baldosas con ondas que responden al dedo o al mouse.
// Hecho por LV Studio, sin librerías. Si el equipo no soporta WebGL, queda el fondo de color.
(() => {
  const piscina = document.querySelector('.pool'), lienzo = document.getElementById('agua'), boton = document.getElementById('pausa');
  if (!piscina || !lienzo) return;
  const gl = lienzo.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  const N = 14;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;
uniform vec2 uRes;uniform float uT,uScroll,uEsc;uniform vec3 uClaro[5],uHondo[5];uniform float uY[5];uniform vec4 uGota[${N}];
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float red(vec2 p,float t){
  p+=.55*vec2(sin(p.y*1.3+t),cos(p.x*1.1-t*.8));
  p+=.35*vec2(sin(p.y*2.3-t*1.2),cos(p.x*2.6+t));
  float a=abs(sin(p.x*1.25+sin(p.y*.9+t*.5))),b=abs(sin(p.y*1.35+cos(p.x*1.1-t*.4)));
  return pow(1.-min(a,b),7.);
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uEsc;
  vec2 q=(px+vec2(0.,uScroll))/64.;
  vec2 n=.05*vec2(cos(q.x*1.1+uT*.9)+cos(q.y*.7-uT*.6),cos(q.y*1.2+uT*.8)+sin(q.x*.8+uT*.5));
  float brillo=0.;
  for(int i=0;i<${N};i++){
    vec4 g=uGota[i];if(g.w<=0.)continue;
    float e=uT-g.z;if(e<0.||e>4.)continue;
    vec2 d=px-g.xy;float r=length(d)+.001,f=r-e*190.;
    float a=g.w*exp(-e*1.25)*exp(-f*f/2600.);
    float s=sin(f*.13)*a;
    n+=d/r*s*.42;brillo+=s*dot(d/r,vec2(-.6,-.8));
  }
  vec2 b=q+n*1.15;
  vec2 id=floor(b),c=abs(fract(b)-.5);
  float junta=smoothstep(.462,.485,max(c.x,c.y));
  float v=h(id);
  // cada temperatura tiñe su propio tramo, con el borde movido por las ondas
  vec3 claro=uClaro[0],hondo=uHondo[0];
  float yy=px.y+n.y*90.+14.*sin(px.x*.012+uT*.6);
  for(int i=1;i<5;i++){float m=smoothstep(-34.,34.,yy-uY[i]);claro=mix(claro,uClaro[i],m);hondo=mix(hondo,uHondo[i],m);}
  vec3 col=mix(hondo,claro,.35+.5*v);
  col=mix(col,claro*1.06,junta*.65);
  float luz=red((q+n*2.)*.62,uT*.55)*.75+red((q+n*2.4)*1.05+7.,uT*.7)*.35;
  col+=luz*vec3(.24,.25,.22);
  col+=brillo*.34;
  gl_FragColor=vec4(clamp(col,0.,1.),1.);
}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const u = n => gl.getUniformLocation(pr, n);
  const U = { res: u('uRes'), t: u('uT'), scroll: u('uScroll'), esc: u('uEsc'), claro: u('uClaro'), hondo: u('uHondo'), y: u('uY'), gota: u('uGota') };

  // Un color de agua por temperatura: [claro, hondo]
  const TONOS = {
    inicio: [[.60, .91, .93], [.30, .78, .85]],
    tibia: [[.63, .93, .87], [.36, .81, .76]],
    fria: [[.80, .92, .99], [.55, .78, .95]],
    vapor: [[1.0, .83, .70], [.98, .67, .52]],
    reposo: [[.86, .93, .66], [.70, .84, .47]]
  };
  const etapas = [...document.querySelectorAll('[data-agua]')];
  const claros = new Float32Array(etapas.flatMap(e => TONOS[e.dataset.agua][0])), hondos = new Float32Array(etapas.flatMap(e => TONOS[e.dataset.agua][1])), bordes = new Float32Array(5);
  const gotas = new Float32Array(N * 4); let k = 0;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  let corre = !quieto.matches, visible = true, t = 8, antes = 0, cuadro = 0, escala = Math.min(devicePixelRatio || 1, 1.5), lentos = 0, auto = 0, hasta = 0;

  const gota = (x, y, f) => { gotas.set([x, y, t, f], k * 4); k = (k + 1) % N; };
  const medir = () => {
    const w = Math.round(lienzo.clientWidth * escala), a = Math.round(lienzo.clientHeight * escala);
    if (lienzo.width !== w || lienzo.height !== a) { lienzo.width = w; lienzo.height = a; gl.viewport(0, 0, w, a); }
  };
  const pintar = () => {
    medir(); const arriba = lienzo.getBoundingClientRect().top;
    etapas.forEach((e, i) => { bordes[i] = e.getBoundingClientRect().top - arriba; });
    gl.uniform2f(U.res, lienzo.width, lienzo.height); gl.uniform1f(U.t, t); gl.uniform1f(U.esc, escala);
    gl.uniform1f(U.scroll, (arriba - piscina.getBoundingClientRect().top) * .45);
    gl.uniform3fv(U.claro, claros); gl.uniform3fv(U.hondo, hondos); gl.uniform1fv(U.y, bordes); gl.uniform4fv(U.gota, gotas);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const paso = ahora => {
    cuadro = 0; if (!corre || !visible) return;
    const dt = Math.min((ahora - antes) / 1000, .05);
    if (hasta && ahora > hasta) { parar(); return; }
    // En celulares lentos baja la resolución del agua en vez de trabarse
    if (ahora - antes > 26 && ahora - antes < 200) { if (++lentos > 20 && escala > .6) { escala *= .75; lentos = 0; } } else if (lentos) lentos--;
    antes = ahora; t += dt;
    if (!hasta && t - auto > 2.8) { auto = t; gota(lienzo.clientWidth * (.15 + Math.random() * .75), lienzo.clientHeight * (.2 + Math.random() * .65), .8); }
    pintar(); cuadro = requestAnimationFrame(paso);
  };
  const andar = () => { if (corre && visible && !cuadro) { antes = performance.now(); cuadro = requestAnimationFrame(paso); } };
  // Al detenerse, el agua queda lisa: sin gotas congeladas
  const parar = () => { corre = false; hasta = 0; gotas.fill(0); pintar(); rotulo(); };
  const rotulo = () => { boton.textContent = corre && !hasta ? 'Detener el agua' : 'Mover el agua'; };

  let ux = 0, uy = 0;
  const pos = e => { const r = lienzo.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  piscina.addEventListener('pointerdown', e => { if (!corre) return; const [x, y] = pos(e); gota(x, y, 1.5); }, { passive: true });
  piscina.addEventListener('pointermove', e => { if (!corre || hasta) return; const [x, y] = pos(e); if (Math.hypot(x - ux, y - uy) > 54) { ux = x; uy = y; gota(x, y, .55); } }, { passive: true });
  // Con «Reducir movimiento» activo, el agua está quieta y solo responde unos segundos a un toque
  piscina.addEventListener('click', e => {
    if (!quieto.matches || e.target.closest('a,button') || (corre && !hasta)) return;
    const [x, y] = pos(e); if (!corre) gota(x, y, 1.2); corre = true; hasta = performance.now() + 3600; andar();
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; andar(); }).observe(piscina);
  addEventListener('scroll', () => { if (!corre && visible) pintar(); }, { passive: true });
  addEventListener('resize', () => { if (!corre) pintar(); });
  boton.hidden = false; rotulo();
  boton.addEventListener('click', () => { if (corre && !hasta) return parar(); corre = true; hasta = 0; rotulo(); andar(); });
  lienzo.addEventListener('webglcontextlost', () => { corre = false; lienzo.hidden = true; boton.hidden = true; });
  gota(lienzo.clientWidth * .7, lienzo.clientHeight * .42, corre ? 1.4 : 0); pintar(); lienzo.classList.add('listo'); andar();
})();
