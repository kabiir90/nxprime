(function(){
  const C=document.getElementById('BGC');
  const gl=C.getContext('webgl')||C.getContext('experimental-webgl');
  if(!gl){C.style.display='none';return}
  const resize=()=>{C.width=innerWidth;C.height=innerHeight;gl.viewport(0,0,C.width,C.height)};
  resize();window.addEventListener('resize',resize);
  const vs=`attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
  const fs=`precision highp float;
    uniform float T;uniform vec2 R;uniform float SV;
    float h(vec2 p){p=fract(p*vec2(234.34,435.345));p+=dot(p,p+34.23);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){
      vec2 uv=gl_FragCoord.xy/R,pp=uv*2.-1.;pp.x*=R.x/R.y;
      float t=T*.15,w=1.+SV*.1;
      float n1=n(pp*2.5*w+vec2(t*.7,t*.3));
      float n2=n(pp*5.+vec2(-t*.5,t*.8)+n1*.4);
      float n3=n(pp*10.+vec2(t*.3,-t*.6)+n2*.3);
      float nm=n1*.5+n2*.3+n3*.2;
      vec3 c0=vec3(.004,.004,.004),c1=vec3(.11,.018,0.),c2=vec3(0.,.034,.05),c3=vec3(.06,.01,0.);
      vec3 col=mix(c0,c1,smoothstep(.4,.72,nm));
      col=mix(col,c2,smoothstep(.58,.84,n2)*.34);
      col=mix(col,c3,smoothstep(.3,.56,n3)*.27);
      float v=1.-dot(uv-.5,uv-.5)*2.3;
      col*=clamp(v,0.,1.);
      gl_FragColor=vec4(col,1.);}`;
  function sh(t,s){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;}
  const prog=gl.createProgram();
  gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));
  gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));
  gl.linkProgram(prog);gl.useProgram(prog);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const pa=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(pa);gl.vertexAttribPointer(pa,2,gl.FLOAT,false,0,0);
  const uT=gl.getUniformLocation(prog,'T'),uR=gl.getUniformLocation(prog,'R'),uSV=gl.getUniformLocation(prog,'SV');
  let sv=0;
  window.scrollVelCB=v=>{sv=v};
  function draw(t){sv*=.88;gl.uniform1f(uT,t/1000);gl.uniform2f(uR,C.width,C.height);gl.uniform1f(uSV,sv);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);requestAnimationFrame(draw);}
  requestAnimationFrame(draw);
})();
