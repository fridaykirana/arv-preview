// Telur kartu beranda: shader PERSIS telur hadiah (mystery-egg.js), fase diam.
(function(){var btn=document.getElementById("egg-beranda");if(!btn)return;
btn.innerHTML='<canvas class="egg-kartu-gl" aria-hidden="true"></canvas>';
var c=btn.querySelector("canvas"),gl=c.getContext("webgl",{alpha:true,antialias:true});
if(!gl)return;
var frag=["precision highp float;uniform vec2 R;uniform float T;uniform float OPEN;","uniform float SHAKE;uniform float CRACK;uniform vec2 HIT;","mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}","float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}","float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);","return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),","mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}","float eggSDF(vec3 p){float grow=(.82+CRACK*.34+SHAKE*.06)*(1.+OPEN*1.15);p/=grow;","p.y+=.12*sin(T*2.2)*(1.-OPEN);p.x+=SHAKE*sin(T*72.)*.075;p.y+=SHAKE*cos(T*64.)*.05;","p.xz*=rot(T*.55+OPEN*2.2);p.xy*=rot(sin(T*1.7)*.05+SHAKE*sin(T*55.)*.09);","vec3 q=p/vec3(.92,1.24,.92);float taper=1.+.16*smoothstep(-1.2,1.3,p.y);","return (length(q*taper)-1.12)*.92*grow;}","vec3 eggNormal(vec3 p){float e=.012;vec2 k=vec2(1.,-1.);","return normalize(k.xyy*eggSDF(p+k.xyy*e)+k.yyx*eggSDF(p+k.yyx*e)+k.yxy*eggSDF(p+k.yxy*e)+k.xxx*eggSDF(p+k.xxx*e));}","void main(){vec2 uv=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);vec3 col=vec3(0.);float alpha=0.;","float halo=exp(-length(uv-vec2(0.,-.08))*1.9);","col+=vec3(.84,.15,.24)*halo*(.2+CRACK*.42+SHAKE*.4+OPEN*.8);alpha=max(alpha,halo*.45);","float ringY=-1.08+.10*sin(uv.x*2.2);","float ring=exp(-abs(uv.y-ringY)*38.)*smoothstep(1.3,.45,abs(uv.x));","float dashes=.55+.45*sin(atan(uv.y+1.,uv.x)*26.-T*7.);","col+=vec3(.84,.15,.24)*ring*dashes*1.8;alpha=max(alpha,ring);","vec3 ro=vec3(0.,.05,4.6),rd=normalize(vec3(uv,-2.35));float t=0.;bool hit=false;vec3 p;","for(int i=0;i<80;i++){p=ro+rd*t;float d=eggSDF(p);if(d<.008){hit=true;break;}t+=d*.8;if(t>10.)break;}","if(hit&&OPEN<.98){vec3 lp=p;lp.xz*=rot(T*.55+OPEN*2.2);","float holes=noise(lp*5.2+vec3(0.,OPEN*3.,0.));","if(OPEN>.04&&holes<OPEN*1.05){col+=vec3(.95,.94,.91)*exp(-abs(holes-OPEN*1.05)*16.)*2.;alpha=max(alpha,.95);}","else{vec3 n=eggNormal(p);","float crack=pow(1.-abs(noise(lp*3.2)-.5)*2.,13.);","float crack2=pow(1.-abs(noise(lp*6.8+4.7)-.5)*2.,20.);","float crack3=pow(1.-abs(noise(lp*11.+9.1)-.5)*2.,30.);","float glow=(crack*1.7+crack2+crack3*CRACK)*(.08+CRACK*1.65)+exp(-length(uv-HIT)*3.)*SHAKE*1.6;","vec3 base=mix(vec3(.035,.07,.16),vec3(.24,.37,.62),clamp(n.y*.5+.62,0.,1.));","base=mix(base,vec3(.07,.09,.15),clamp(-p.y*.32+.2,0.,.65));","vec3 L=normalize(vec3(-.55,.75,.85));float dif=max(dot(n,L),0.);","float spec=pow(max(dot(reflect(-L,n),-rd),0.),72.);","float rim=pow(1.-max(dot(n,-rd),0.),2.5);","vec3 c=base*(.32+dif*1.08)+vec3(1.)*spec*.9+vec3(.84,.15,.24)*rim*.9;","c+=vec3(.84,.15,.24)*glow*(1.2+SHAKE*1.5+OPEN*3.);","c+=vec3(.95,.94,.91)*pow(glow,2.2)*1.5;","c+=vec3(.95,.94,.91)*exp(-abs(holes-OPEN*1.05)*13.)*OPEN*2.2;","col=c;alpha=1.;}}","for(int i=0;i<60;i++){float fi=float(i);","vec2 sp=vec2(sin(fi*37.7)*(1.1+OPEN*.7),mod(fi*.37+T*(.16+fract(fi*.61)*.3),2.4)-1.3);","float s=exp(-length(uv-sp)*84.)*(.25+1.2*CRACK+SHAKE+OPEN*1.4)*(.45+.55*sin(T*4.+fi));","col+=vec3(.95,.94,.91)*s;alpha=max(alpha,s*.85);}","gl_FragColor=vec4(col,alpha);}"].join("\n");
function sh(t,src){var x=gl.createShader(t);gl.shaderSource(x,src);gl.compileShader(x);return x}
var pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,"attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,frag));gl.linkProgram(pr);gl.useProgram(pr);
var buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
var loc=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
var u={};["R","T","OPEN","SHAKE","CRACK","HIT"].forEach(function(n){u[n]=gl.getUniformLocation(pr,n)});
var t0=performance.now(),jalan=true;
function gambar(now){if(!jalan)return;
var r=btn.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);
var w=Math.max(2,Math.round(r.width*d)),h=Math.max(2,Math.round(r.height*d));
if(c.width!==w||c.height!==h){c.width=w;c.height=h;gl.viewport(0,0,w,h)}
gl.uniform2f(u.R,w,h);gl.uniform1f(u.T,(now-t0)/1000);
gl.uniform1f(u.OPEN,0);gl.uniform1f(u.SHAKE,0);gl.uniform1f(u.CRACK,0.12);gl.uniform2f(u.HIT,9,9);
gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
requestAnimationFrame(gambar)}
if("IntersectionObserver" in window){new IntersectionObserver(function(e){jalan=e[0].isIntersecting;if(jalan)requestAnimationFrame(gambar)}).observe(btn)}
requestAnimationFrame(gambar);})();
