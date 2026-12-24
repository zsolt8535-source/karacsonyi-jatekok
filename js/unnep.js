// Ünnepi ég a nyitóképre: sarki fény a hegyek mögött és tűzijáték a két oldalon. Mindkettő a videokártyán számol, két rajzolás.
import * as T from '../vendor/three.module.js';

export function unnepiEg(sc){
  // sarki fény: nagy, hajlított függöny a hegyek mögött
  const fm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,uniforms:{t:{value:0}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float t;varying vec2 u;
      void main(){float x=u.x*18.,h=u.y;
        float e=sin(x*1.3+t*.23+sin(x*.55-t*.17)*2.)*.5+.5,f=sin(x*3.7-t*.41+sin(x*.9+t*.11)*3.)*.5+.5;
        float also=.14+.16*sin(x*.8+t*.19)+.07*sin(x*2.1-t*.3);
        float a=smoothstep(also-.05,also+.06,h)*(1.-smoothstep(also+.1,1.,h));
        a*=.25+.75*e*(.55+.45*f);a*=smoothstep(0.,.12,u.x)*(1.-smoothstep(.88,1.,u.x));
        vec3 c=mix(vec3(.15,1.,.62),vec3(.55,.3,1.),smoothstep(also,also+.5,h));
        gl_FragColor=vec4(c,a*.7);}`});
  const fg=new T.CylinderGeometry(500,500,150,96,1,true,Math.PI*.62,Math.PI*.76),fuggony=new T.Mesh(fg,fm);
  fuggony.position.set(0,88,0);fuggony.renderOrder=-1;fuggony.frustumCulled=false;sc.add(fuggony);

  // tűzijáték: hat hely, felváltva robban; minden szikra helyét a megadott idő alapján a kártya számolja
  const H=6,N=170,n=H*N,p=new Float32Array(n*3),d=new Float32Array(n*3),c=new Float32Array(n*3),q=new Float32Array(n*2);
  const HELY=[[-58,37,-120],[60,42,-125],[-84,46,-140],[40,50,-140],[-38,50,-145],[82,36,-118]],SZIN=[0xffc23a,0xff4d6d,0x49c6ff,0x6dff8a,0xd58bff,0xffffff],s=new T.Color();
  for(let h=0;h<H;h++){s.set(SZIN[h]);for(let i=0;i<N;i++){const k=h*N+i,z=1-2*(i+.5)/N,r=Math.sqrt(1-z*z),a=i*2.39996,v=i%5?1:.55;
    p.set(HELY[h],k*3);d.set([Math.cos(a)*r*v,z*v,Math.sin(a)*r*v],k*3);c.set([s.r,s.g,s.b],k*3);q.set([h/H,(i*.618)%1],k*2)}}
  const g=new T.BufferGeometry();for(const[nev,t,m]of[['position',p,3],['d',d,3],['c',c,3],['q',q,2]])g.setAttribute(nev,new T.BufferAttribute(t,m));
  const tm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,uniforms:{t:{value:0},h:{value:1000}},
    vertexShader:`attribute vec3 d,c;attribute vec2 q;uniform float t,h;varying vec3 sz;varying float a;
      void main(){float u=fract(t/4.2+q.x),k=clamp(u/.55,0.,1.);
        vec3 p=position+d*15.*(1.-exp(-k*4.))-vec3(0.,k*k*6.,0.);
        vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
        a=(1.-k)*step(u,.55)*(.75+.25*sin(t*23.+q.y*40.));
        gl_PointSize=(.8+1.1*(1.-k))*h*.5*projectionMatrix[1][1]/-v.z;sz=mix(c,vec3(1.),pow(1.-k,6.));}`,
    fragmentShader:'varying vec3 sz;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.,f=max(0.,1.-r);gl_FragColor=vec4(sz,a*(f*f+smoothstep(.45,.1,r)));}'});
  const szikrak=new T.Points(g,tm);szikrak.frustumCulled=false;szikrak.renderOrder=3;sc.add(szikrak);

  return(t,mag,menu)=>{fm.uniforms.t.value=t;tm.uniforms.t.value=t;tm.uniforms.h.value=mag;szikrak.visible=!menu};
}
