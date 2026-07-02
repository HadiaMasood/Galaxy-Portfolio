// ============================================================
// GLSL Shaders — Nebula, Sun, Planets, Glitter
// ============================================================

// ---------- NEBULA SHADER ----------
export const nebulaVertexShader = /* glsl */`
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const nebulaFragmentShader = /* glsl */`
  uniform float uTime;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform float uOpacity;
  varying vec2 vUv;

  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }
  float noise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }
  float fbm(vec2 st) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(st * frequency + uTime * 0.05);
      amplitude *= 0.5;
      frequency *= 2.0;
    }
    return value;
  }

  void main() {
    vec2 uv = vUv - 0.5;
    float d = length(uv) * 2.0;
    float n = fbm(vUv * 3.0 + uTime * 0.03);
    float alpha = (1.0 - smoothstep(0.3, 1.0, d)) * n * uOpacity;
    alpha *= (0.5 + 0.5 * sin(uTime * 0.4 + n * 6.28));
    vec3 color = mix(uColor1, uColor2, n);
    gl_FragColor = vec4(color, alpha);
  }
`;

// ---------- SUN SHADER ----------
export const sunVertexShader = /* glsl */`
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const sunFragmentShader = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;

  float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
  }
  float noise(vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a)* u.y * (1.0-u.x) + (d - b) * u.x * u.y;
  }
  float fbm(vec2 st) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 6; i++) {
      v += a * noise(st);
      st = st * 2.0 + vec2(uTime * 0.05, uTime * 0.03);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    uv.x += uTime * 0.04;
    uv.y += sin(uv.x * 3.0 + uTime * 0.5) * 0.05;
    float n = fbm(uv * 4.0);
    float n2 = fbm(uv * 8.0 + 1.5);
    vec3 col1 = vec3(1.0, 0.95, 0.5);   // bright yellow-white
    vec3 col2 = vec3(1.0, 0.5, 0.0);    // orange
    vec3 col3 = vec3(0.9, 0.1, 0.0);    // deep red
    vec3 color = mix(col3, col2, n);
    color = mix(color, col1, n2 * 0.8);
    float rim = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.0);
    color += vec3(1.0, 0.8, 0.3) * rim * 0.5;
    gl_FragColor = vec4(color, 1.0);
  }
`;

// ---------- PLANET SHADERS ----------

// Water / PayWallet
export const waterVertexShader = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec3 pos = position;
    pos += normal * sin(pos.x * 3.0 + uTime) * 0.15;
    pos += normal * sin(pos.y * 4.0 + uTime * 1.3) * 0.1;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;
export const waterFragmentShader = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  float noise(vec2 st) {
    return fract(sin(dot(st, vec2(127.1,311.7))) * 43758.5453123);
  }
  void main() {
    vec2 uv = vUv;
    uv.x += uTime * 0.08;
    float wave = sin(uv.x * 20.0 + uTime * 2.0) * 0.5 + 0.5;
    wave += sin(uv.y * 15.0 - uTime * 1.5) * 0.3;
    vec3 deep = vec3(0.03, 0.18, 0.55);
    vec3 mid  = vec3(0.11, 0.53, 0.89);
    vec3 foam = vec3(0.85, 0.95, 1.0);
    vec3 gold = vec3(1.0, 0.85, 0.0);
    vec3 col = mix(deep, mid, wave);
    col = mix(col, foam, max(wave - 0.7, 0.0) * 2.0);
    col = mix(col, gold, max(wave - 0.85, 0.0) * 4.0 * abs(sin(uTime * 0.5)));
    float rim = pow(1.0 - max(dot(vNormal, vec3(0,0,1)), 0.0), 3.0);
    col += vec3(0.2, 0.6, 1.0) * rim;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// Lava / YouTube Clipper
export const lavaVertexShader = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  float rand(vec2 co){ return fract(sin(dot(co, vec2(12.9898,78.233))) * 43758.5453); }
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    vec3 pos = position;
    float disp = rand(pos.xy + uTime * 0.1) * 0.3;
    pos += normal * disp * 0.5;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;
export const lavaFragmentShader = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  float random(vec2 st){ return fract(sin(dot(st, vec2(12.9898,78.233))) * 43758.5453123); }
  float noise(vec2 st){
    vec2 i = floor(st); vec2 f = fract(st);
    float a = random(i); float b = random(i+vec2(1,0));
    float c = random(i+vec2(0,1)); float d = random(i+vec2(1,1));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(a,b,u.x)+(c-a)*u.y*(1.0-u.x)+(d-b)*u.x*u.y;
  }
  float fbm(vec2 st){
    float v=0.0;float a=0.5;
    for(int i=0;i<4;i++){v+=a*noise(st);st*=2.0;a*=0.5;}
    return v;
  }
  void main(){
    vec2 uv = vUv * 5.0 + vec2(uTime*0.04, uTime*0.02);
    float n = fbm(uv);
    float crack = smoothstep(0.4, 0.5, n);
    vec3 dark = vec3(0.1, 0.02, 0.0);
    vec3 lava = vec3(1.0, 0.3, 0.0);
    vec3 bright = vec3(1.0, 0.8, 0.1);
    vec3 col = mix(dark, lava, crack);
    col = mix(col, bright, max(crack - 0.6, 0.0) * 3.0 * (0.5+0.5*sin(uTime*2.0+n*10.0)));
    float rim = pow(1.0-max(dot(vNormal,vec3(0,0,1)),0.0),2.0);
    col += vec3(1.0,0.2,0.0)*rim*0.6;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// Cloud bands / Sidrabni
export const cloudVertexShader = /* glsl */`
  varying vec2 vUv;
  varying vec3 vNormal;
  void main(){
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
export const cloudFragmentShader = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  float random(vec2 st){return fract(sin(dot(st,vec2(12.9898,78.233)))*43758.5453123);}
  float noise(vec2 st){
    vec2 i=floor(st);vec2 f=fract(st);
    float a=random(i);float b=random(i+vec2(1,0));
    float c=random(i+vec2(0,1));float d=random(i+vec2(1,1));
    vec2 u=f*f*(3.0-2.0*f);
    return mix(a,b,u.x)+(c-a)*u.y*(1.0-u.x)+(d-b)*u.x*u.y;
  }
  void main(){
    vec2 uv = vUv;
    uv.x += uTime * 0.06;
    float bands = sin(vUv.y * 18.0 + noise(uv * 3.0) * 2.0) * 0.5 + 0.5;
    float clouds = noise(uv * 6.0 + uTime * 0.02);
    vec3 green1 = vec3(0.0, 0.55, 0.2);
    vec3 green2 = vec3(0.0, 0.78, 0.32);
    vec3 gold   = vec3(1.0, 0.85, 0.1);
    vec3 white  = vec3(0.95, 1.0, 0.95);
    vec3 col = mix(green1, green2, bands);
    col = mix(col, gold, clouds * 0.3);
    col = mix(col, white, max(clouds - 0.7, 0.0) * 2.0);
    float rim = pow(1.0-max(dot(vNormal,vec3(0,0,1)),0.0),3.0);
    col += vec3(0.0,1.0,0.5)*rim*0.3;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// Paint swirl / Sidra's Brushes
export const paintVertexShader = /* glsl */`
  varying vec2 vUv;
  varying vec3 vNormal;
  void main(){
    vUv=uv;
    vNormal=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
  }
`;
export const paintFragmentShader = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  float random(vec2 st){return fract(sin(dot(st,vec2(12.9898,78.233)))*43758.5453123);}
  float noise(vec2 st){
    vec2 i=floor(st);vec2 f=fract(st);
    float a=random(i);float b=random(i+vec2(1,0));
    float c=random(i+vec2(0,1));float d=random(i+vec2(1,1));
    vec2 u=f*f*(3.0-2.0*f);
    return mix(a,b,u.x)+(c-a)*u.y*(1.0-u.x)+(d-b)*u.x*u.y;
  }
  void main(){
    vec2 uv = vUv;
    float angle = uTime * 0.3;
    vec2 center = vec2(0.5);
    vec2 d = uv - center;
    float r = length(d);
    float a = atan(d.y, d.x) + angle + r * 8.0;
    vec2 swirl = center + r * vec2(cos(a), sin(a));
    float n = noise(swirl * 5.0 + uTime * 0.05);
    vec3 rose = vec3(0.88, 0.11, 0.28);
    vec3 pink = vec3(0.98, 0.47, 0.61);
    vec3 cream = vec3(1.0, 0.97, 0.97);
    vec3 col = mix(rose, pink, n);
    col = mix(col, cream, max(n-0.6,0.0)*3.0);
    float brush = abs(sin(swirl.x*20.0+uTime)*sin(swirl.y*20.0))*0.15;
    col += vec3(1.0,0.8,0.9)*brush;
    float rim=pow(1.0-max(dot(vNormal,vec3(0,0,1)),0.0),2.0);
    col+=vec3(0.9,0.3,0.5)*rim*0.4;
    gl_FragColor=vec4(col,1.0);
  }
`;

// Vortex / SocialSphere
export const vortexVertexShader = /* glsl */`
  varying vec2 vUv;
  varying vec3 vNormal;
  void main(){
    vUv=uv;
    vNormal=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
  }
`;
export const vortexFragmentShader = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  float random(vec2 st){return fract(sin(dot(st,vec2(12.9898,78.233)))*43758.5453123);}
  float noise(vec2 st){
    vec2 i=floor(st);vec2 f=fract(st);
    float a=random(i);float b=random(i+vec2(1,0));
    float c=random(i+vec2(0,1));float d=random(i+vec2(1,1));
    vec2 u=f*f*(3.0-2.0*f);
    return mix(a,b,u.x)+(c-a)*u.y*(1.0-u.x)+(d-b)*u.x*u.y;
  }
  void main(){
    vec2 uv=vUv-0.5;
    float r=length(uv);
    float a=atan(uv.y,uv.x)+uTime*0.5+r*6.0;
    vec2 swirl=0.5+0.5*vec2(cos(a),sin(a));
    float n=noise(swirl*4.0);
    float bands=sin(r*20.0-uTime*2.0)*0.5+0.5;
    vec3 purple=vec3(0.49,0.23,0.93);
    vec3 pink=vec3(0.93,0.28,0.6);
    vec3 violet=vec3(0.7,0.1,0.9);
    vec3 col=mix(purple,pink,n);
    col=mix(col,violet,bands*0.5);
    float rim=pow(1.0-max(dot(vNormal,vec3(0,0,1)),0.0),2.0);
    col+=vec3(0.6,0.1,1.0)*rim*0.5;
    gl_FragColor=vec4(col,1.0);
  }
`;

// Crystal / Hospital
export const crystalVertexShader = /* glsl */`
  varying vec2 vUv;
  varying vec3 vNormal;
  void main(){
    vUv=uv;
    vNormal=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
  }
`;
export const crystalFragmentShader = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  float random(vec2 st){return fract(sin(dot(st,vec2(12.9898,78.233)))*43758.5453123);}
  void main(){
    vec2 uv=vUv*8.0;
    vec2 i=floor(uv);
    vec2 f=fract(uv);
    float minDist=1.0;
    for(int x=-1;x<=1;x++){
      for(int y=-1;y<=1;y++){
        vec2 neighbor=vec2(float(x),float(y));
        vec2 point=vec2(random(i+neighbor+uTime*0.01),random(i+neighbor+vec2(3.7,1.3)+uTime*0.01));
        vec2 diff=neighbor+point-f;
        minDist=min(minDist,length(diff));
      }
    }
    float crystal=smoothstep(0.0,0.5,minDist);
    vec3 teal=vec3(0.05,0.58,0.53);
    vec3 white=vec3(0.94,1.0,0.98);
    vec3 col=mix(teal,white,crystal);
    float pulse=0.5+0.5*sin(uTime*2.0);
    col+=vec3(0.0,0.8,0.7)*pulse*0.2*(1.0-crystal);
    float rim=pow(1.0-max(dot(vNormal,vec3(0,0,1)),0.0),2.0);
    col+=vec3(0.0,1.0,0.8)*rim*0.4;
    gl_FragColor=vec4(col,1.0);
  }
`;

// Neural / AutoRank AI
export const neuralVertexShader = /* glsl */`
  varying vec2 vUv;
  varying vec3 vNormal;
  void main(){
    vUv=uv;
    vNormal=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
  }
`;
export const neuralFragmentShader = /* glsl */`
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  float random(vec2 st){return fract(sin(dot(st,vec2(12.9898,78.233)))*43758.5453123);}
  void main(){
    vec2 uv=vUv;
    float grid=abs(sin(uv.x*30.0))*abs(sin(uv.y*30.0));
    float nodes=0.0;
    for(int i=0;i<6;i++){
      vec2 c=vec2(random(vec2(float(i),0.1)),random(vec2(float(i),0.9)));
      float d=length(uv-c);
      nodes+=0.005/(d*d+0.001)*abs(sin(uTime*1.5+float(i)));
    }
    nodes=clamp(nodes,0.0,1.0);
    float lines=smoothstep(0.96,1.0,grid);
    vec3 dark=vec3(0.02,0.1,0.02);
    vec3 green=vec3(0.13,0.77,0.37);
    vec3 blue=vec3(0.23,0.51,0.96);
    vec3 col=mix(dark,green,lines*0.6);
    col+=blue*nodes;
    float rim=pow(1.0-max(dot(vNormal,vec3(0,0,1)),0.0),2.0);
    col+=vec3(0.1,0.9,0.5)*rim*0.5;
    gl_FragColor=vec4(col,1.0);
  }
`;

// ---------- GLITTER PARTICLE SHADER ----------
export const glitterVertexShader = /* glsl */`
  attribute float aSize;
  attribute float aOffset;
  uniform float uTime;
  varying float vAlpha;
  varying float vColorIndex;
  attribute float aColorIndex;
  void main(){
    vAlpha = abs(sin(uTime * 1.5 + aOffset));
    vColorIndex = aColorIndex;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;
export const glitterFragmentShader = /* glsl */`
  uniform float uTime;
  varying float vAlpha;
  varying float vColorIndex;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    if(d > 0.5) discard;
    float alpha = vAlpha * (1.0 - d * 2.0);
    vec3 colors[5];
    colors[0] = vec3(1.0, 0.84, 0.0);   // gold
    colors[1] = vec3(1.0, 0.41, 0.71);  // pink
    colors[2] = vec3(0.0, 1.0, 1.0);    // cyan
    colors[3] = vec3(1.0, 0.42, 0.42);  // coral
    colors[4] = vec3(0.75, 0.51, 0.99); // purple
    int idx = int(vColorIndex) % 5;
    vec3 col = colors[idx];
    gl_FragColor = vec4(col, alpha * 0.85);
  }
`;

export const shaderMap = {
  water:   { vertex: waterVertexShader,   fragment: waterFragmentShader   },
  lava:    { vertex: lavaVertexShader,    fragment: lavaFragmentShader    },
  cloud:   { vertex: cloudVertexShader,   fragment: cloudFragmentShader   },
  paint:   { vertex: paintVertexShader,   fragment: paintFragmentShader   },
  vortex:  { vertex: vortexVertexShader,  fragment: vortexFragmentShader  },
  crystal: { vertex: crystalVertexShader, fragment: crystalFragmentShader },
  neural:  { vertex: neuralVertexShader,  fragment: neuralFragmentShader  },
};
