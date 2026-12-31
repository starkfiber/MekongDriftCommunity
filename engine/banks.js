import {riverfront} from './riverfront.js';
import {rideHeight} from './rapids.js';
import {height as swell} from './ride.js';
import {monument} from './landmarks.js';
import {country,regions} from './delta.js';
import {dockhands} from './river-life.js';
import * as T from '../game/vendor/three.module.min.js';

// Distances run along -Z. All generated features belong to one reach, including
// both banks, so a restart or a second camera never has to reseed the trees.
const {sin,cos,PI,atan2}=Math, REACH=48;
const wood=[0x77442b,0x91553b,0xa57041,0x4b3b2d,0x785342];
const green=[0x3b6c38,0x778931,0x407a38,0x2d653f,0x679242,0x6f9030];
const tin=[0x905332,0xa34931,0x546560,0x3f7e7b,0x785047];
const paint=[0xc98e59,0x3b807e,0x856248,0xd4b367,0xc47249,0x94a896];
const awnings=[0xd54322,0x137776,0xd67e23,0xc84d47,0x215784];
const fruit=[0xe67a20,0xc4391b,0xf4ba2d,0x8fae33,0x609043];

function shape(vertices,colors){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
  geo.computeVertexNormals();
  return geo;
}

// A single folded blade shares a spine between two rows of drooping leaflets.
// Each coconut crown uses instances of the same blade with changing pitch.
function frond(rows){
  const pos=[],rgb=[];
  for(let i=0;i<rows;i++)for(const side of [-1,1]){
    const row=t=>[t,1.56*t-2.14*t*t,.065*sin(PI*t)];
    const tip=t=>[t+.112-.021*t,row(t)[1]-.092-.038*sin(i*3.86+side),side*(.052+.167*sin(.27+t*2.61))];
    const t=i/rows, next=(i+1)/rows;
    const light=Math.round(110+120*t)+(side>0?18:0);
    pos.push(...row(t),...tip(t),...row(next));
    if(i<rows-1)pos.push(...row(next),...tip(t),...tip(next));
    for(let j=0;j<(i<rows-1?6:3);j++)rgb.push(light,light,light-15);
  }
  return shape(pos,rgb);
}

function reeds(){
  const pos=[],rgb=[];
  for(let i=0;i<11;i++){
    const a=i*2.4,r=.21*(i%4)/4,x=cos(a),z=sin(a),height=.61+.22*sin(i*2);
    const l=[x*(r+.18)-z*.059,height*.72,z*(r+.18)+x*.059];
    const h=[x*(r+.18)+z*.059,height*.72,z*(r+.18)-x*.059];
    pos.push(x*r,0,z*r,...l,...h, ...l,...h,x*(r+.51),height*(.94+.25*sin(i)),z*(r+.51));
    rgb.push(45,54,37, 181,192,156, 135,155,128, 181,192,156, 135,155,128, 244,255,211);
  }
  return shape(pos,rgb);
}

// A seamless, mipmapped, single-channel tile made once per river. All washes
// derive from it, keeping the same grain in the river and its reflection.
function patina(){
  const n=128,pixels=new Uint8Array(n*n),field=new Float32Array(n*n);
  let seed=7193,amplitude=.35;
  for(let c=4;c<=n;c*=2){
    const samples=new Float32Array(c*c);
    for(let i=0;i<c*c;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      samples[i]=seed/4294967296-.5;
    }
    for(let y=0;y<n;y++){
      const v=y*c/n,j=v|0,b=v-j,lo=j*c,hi=(j+1)%c*c;
      for(let x=0;x<n;x++){
        const u=x*c/n,i=u|0,a=u-i,k=(i+1)%c;
        field[y*n+x]+=amplitude*((1-b)*(samples[lo+i]*(1-a)+samples[lo+k]*a)
                        +b*(samples[hi+i]*(1-a)+samples[hi+k]*a));
      }
    }
    amplitude*=.85;
  }
  for(let j=0;j<field.length;j++)pixels[j]=Math.min(255,Math.max(0,Math.round((field[j]+.5)*255)));
  const texture=new T.DataTexture(pixels,n,n,T.RedFormat);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;texture.needsUpdate=true;
  return texture;
}

// One sheet of painted shop panels shared by every porch and its
// reflection. The words describe fictional stalls, never sponsored brands.
function signSheet(country){
  if(typeof document==='undefined')return null;
  const board=document.createElement('canvas');
  board.width=512;board.height=768;
  const ctx=board.getContext('2d');
  if(!ctx)return null;
  const labels=(regions[country]||regions.vn).signs;
  const ink=['#81301c','#184438','#efc359','#6f2518','#103c57','#ede0ae'];
  for(let n=0;n<labels.length;n++){
    const y=n*128;
    ctx.fillStyle=ink[n];ctx.fillRect(0,y,512,128);
    ctx.strokeStyle=ctx.fillStyle=n===2||n===5?'#401c18':'#ffe5ac';
    ctx.lineWidth=3;ctx.strokeRect(8,y+9,496,110);
    ctx.font=country?'700 56px system-ui,sans-serif':'900 70px system-ui,sans-serif';ctx.textAlign='center';
    ctx.fillText(labels[n],256,y+90,435);
    for(const x of [24,488])for(const dy of [25,103])ctx.fillRect(x-4,y+dy-4,8,8);
  }
  const map=new T.CanvasTexture(board);map.colorSpace=T.SRGBColorSpace;
  return map;
}

// A two-band trim sheet for metal roof folds and nailed timber. Four
// horizontal repeats on each band, mitred ends and nail heads included.
function planks(){
  const w=128,h=64,pixels=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const t=x%32,u=y%32;
    const d=Math.hypot(t-4,u-5);
    const plank=(u<2||t===0?-.33:.026*sin(.32*x+u*3))+
      (d<1.6?-.32:d<2.4?.21:0)+.08*cos(.5*x+.13*y);
    const zinc=.105*cos(x*PI/8)+.083*sin(x*PI/4)+.04*sin(x*.59+u*.3)-(u<2?.2:0);
    pixels[y*w+x]=Math.round(144+210*(y>=32?zinc:plank));
  }
  const tex=new T.DataTexture(pixels,w,h,T.RedFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;
  return tex;
}

function leaves(){
  const g=new T.IcosahedronGeometry(1,0);
  const p=g.attributes.position;g.attributes.normal.copy(p);
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.082*sin(x*6+y*2-z*13);
    p.setXYZ(i,x*r,y*r,z*r);
  }
  return g;
}

// One shared, gently fluted profile per mountain route. Continuous normals
// across the closing seam and a mossy cap keep distant ridgelines soft.
function massif(steep){
  const radii=steep?[1,.8,.7,.62,.57,.54,.47,.34,.19,0]:[1,.88,.75,.61,.52,.4,.3,.23,.14,0];
  const levels=[0,.16,.32,.5,.67,.81,.91,.965,.993,1];
  const n=16,v=[],idx=[];
  for(let j=0;j<radii.length;j++){
    const h=levels[j];
    for(let i=0;i<n;i++){
      const a=2*PI*i/n;
      const r=radii[j]*(1+.096*sin(5*a+h)+.075*cos(7*a+h*3)+.075*sin(3*a+h));
      v.push(r*cos(a)+h*.17,h+r*h*(.052*cos(3*a+h)+.027*sin(5*a)),r*sin(a)-h*.11);
      if(j){
        const k=(j-1)*n+i,m=(j-1)*n+(i+1)%n;
        idx.push(k,k+n,m,m,k+n,m+n);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setIndex(idx);g.computeVertexNormals();return g;
}

const washes={
  ridge:`
    float flute=texture2D(deltaTile,vec2(vBank.x+vBank.z,vBank.y)*vec2(.14,.029)).r;
    float stratum=texture2D(deltaTile,grainUV*.46+vec2(0.,vBank.y*.12)).r;
    float openRock=smoothstep(.42,.63,flute*.64+weather*.36)
                 *(1.-smoothstep(.67,.97,vGrain.y+.16*stratum));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.235,.196),openRock*.88)
       *(.26+.91*weather+.48*stratum)*(.65+.45*vGrain.y);
  `,
  terrace:`
    float forest=texture2D(deltaTile,vBank.xz*.17).r;
    diffuseColor.rgb*=(.26+weather*.75+forest*.7)*(.55+.69*vGrain.y);
  `,
  tower:`
    vec2 plate=vec2(vGrain.x+vGrain.z,vGrain.y)/vec2(1.53,2.65);
    vec2 panel=abs(fract(plate)-.5);
    vec2 aa=min(fwidth(plate)*.56,vec2(.19));
    vec2 glass=1.-smoothstep(vec2(.395,.327)-aa,vec2(.395,.327)+aa,panel);
    float shade=texture2D(deltaTile,(floor(plate)+.5)/128.).r;
    vec3 tint=mix(vec3(.029,.086,.094),vec3(.48,.49,.40),.36*shade+.64*smoothstep(3.,36.,vBank.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,tint*(.51+shade),glass.x*glass.y);
  `,
  canopy:`
    // Openings between clusters, with extra light on the new leaves.
    float crown=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
    float light=smoothstep(.26,.76,weather);
    float leaves=texture2D(deltaTile,grainUV*2.78).r;
    float sparkle=texture2D(deltaTile,grainUV*5.4).r;
    float fringe=leaves*.51+sparkle*.27+weather*.22;
    float edge=smoothstep(.06,.99,crown);
    if(fringe<.274+.54*edge)discard;
    diffuseColor.rgb*=mix(vec3(.39,.51,.46),vec3(1.58,1.39,1.04),light);
    diffuseColor.rgb*=(.16+1.17*leaves+.37*sparkle)*(.94+.26*vGrain.y);
  `,
  timber:`
    // Water-stained piles and the ringed bark of a coconut trunk.
    float bands=(vGrain.y+weather*.039)*52.;
    float rings=sin(bands)*(1.-smoothstep(.6,2.4,fwidth(bands)));
    diffuseColor.rgb*=(.64+.67*weather+.085*rings)*mix(.58,1.,smoothstep(.27,.56,vBank.y));
  `,
  house:`
    // Corrugations run down the roof, timber and plaster weather vertically.
    vec2 uv=vec2(vGrain.z+vGrain.x,vGrain.y);
    float streak=texture2D(deltaTile,uv*vec2(.94,.116)).r;
    float ridges=vGrain.x*43.;
    float boards=uv.y*26.;
    vec2 tc=vec2(uv.x*1.5,uv.y*4.);
    float strip=texture2D(trimSheet,vec2(tc.x,.04+.42*fract(tc.y)+.5*step(.7,roofFace))).r;
    diffuseColor.rgb*=1.+(strip-.56)*.94*(1.-smoothstep(24.,45.,length(vViewPosition)));
    float ribs=sin(ridges)*(1.-smoothstep(.55,2.8,fwidth(ridges)));
    float seam=smoothstep(.73,.99,cos(boards))*(1.-smoothstep(.62,2.5,fwidth(boards)));
    diffuseColor.rgb*=(.63+.45*weather+.29*streak)
        *(1.+.153*ribs*step(.72,roofFace)-.17*seam*(1.-roofFace));
    // Plaster darkens under the eaves. Rain streaks collect on the lower
    // wall while raised clay tiles catch the light along the overlap.
    if(facade.y>.5){
      float soot=smoothstep(.65,1.,facade.z+.12*weather);
      float rainMark=1.-smoothstep(.0,.33,facade.z+.23*streak);
      diffuseColor.rgb*=1.-.49*soot-.34*rainMark;
    }
    if(facade.x>0.&&roofFace>.7){
      float rows=vGrain.z*23.;
      float tile=cos(vGrain.x*28.+.5);
      float aa=1.-smoothstep(.48,3.1,fwidth(rows));
      diffuseColor.rgb*=1.+aa*(.14*tile-.32*smoothstep(.60,.96,cos(rows)));
    }
    if(facade.x<0.&&abs(boardUV.z)>.7){
      vec2 painted=vec2(.01+.98*boardUV.x,1.-(-facade.x-.02-.96*boardUV.y)/6.);
      diffuseColor.rgb=texture2D(shopNames,painted).rgb*(.86+.26*weather);
    }
  `,
  ground:`
    float scuff=texture2D(deltaTile,vBank.xz*.91).r;
    float tide=smoothstep(.14,.24,vBank.y-.15*weather);
    diffuseColor.rgb*=(.36+.7*weather+.63*scuff)*mix(.44,1.,tide);
    diffuseColor.rgb+=vec3(.091,.103,.011)*smoothstep(.82,1.34,vBank.y)*smoothstep(.5,.72,weather);
  `,
  palm:`
    // Two sides of a blade are combed into overlapping drooping leaflets.
    float span=vGrain.z-.065*sin(vGrain.x*3.14159);
    float pinna=(vGrain.x-.59*abs(span))*18.+.41*sign(span);
    float gap=smoothstep(.018,.18,abs(span))*(1.-smoothstep(.22,.88,fwidth(pinna)));
    float ribs=sin(vGrain.x*286.)*(1.-smoothstep(.63,2.76,fwidth(vGrain.x*286.)));
    if(fract(pinna)<.305*gap)discard;
    diffuseColor.rgb*=.68+.7*weather+.135*ribs;
  `,
  reeds:`diffuseColor.rgb*=.62+.81*weather;`
};

function surface(uniforms,type,cascades){
  const wind=type==='palm';
  const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:wind||type==='ground'||type==='reeds'});
  mat.customProgramCacheKey=()=>'delta-'+type+(cascades?'-falls':'');
  const vary='varying vec3 vGrain,vBank;\n'+(type==='house'?'varying float roofFace;varying vec3 facade,boardUV;\n':'');
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.fragmentShader='uniform sampler2D deltaTile,trimSheet,shopNames;\n'+vary+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 grainUV=vec2(vBank.x-vBank.z*.57,vBank.y+vBank.z*.63)*.127;
      float weather=texture2D(deltaTile,grainUV).r;
      ${washes[type]}
    `);
    shader.vertexShader=(cascades&&type==='ground'?'attribute float bedY;\n':'')+vary+'uniform float bankTime,bankAO,bankShade,bankNight;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 localBank=(instanceMatrix*vec4(position,1.)).xyz;
      #else
        vec3 localBank=position;
      #endif
      // Keep ground shading and texture anchored to the local waterline.
      ${cascades&&type==='ground'?'localBank.y-=bedY;':''}
      vBank=localBank;
      vGrain=position;
      ${type==='house'?`
        roofFace=abs(normal.y);
        float panelID=floor(instanceColor.b*.5);
        float wall=step(2.35,length(instanceMatrix[1].xyz))*step(3.,length(instanceMatrix[0].xyz));
        facade=vec3(panelID>0.?-panelID:step(.6,length(instanceMatrix[2].xyz))*step(4.9,length(instanceMatrix[0].xyz)),wall,position.y+.5);
        boardUV=vec3(uv,length(instanceMatrix[2].xyz)>1.?normal.x:normal.z);
        if(panelID>.5)vColor.rgb=vec3(.22,.105,.04);
        // Cloth panels flutter along the free lower edge, never their seams.
        if(instanceColor.r>1.5){
          vColor.r-=2.;
          float wind=(.5-position.y)*sin(bankTime*2.35+localBank.z*2.8);
          transformed.x+=wind*.56;
          transformed.y+=.033*wind;
        }
      `:''}
      ${type==='timber'?`
        if(instanceColor.r>1.5){
          vColor.r-=2.;
          // A broad nón lá brim and a tucked peak.
          transformed.xz*=1.-.955*(position.y+.5);
        }
      `:''}
      ${type==='house'||type==='timber'||type==='tower'?'vGrain*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));':''}
      ${type==='reeds'?'transformed.x+=.058*position.y*position.y*sin(bankTime*2.7+localBank.z);':''}
      ${wind?'transformed.z+=position.x*position.x*.042*sin(bankTime*2.5+localBank.x*.19+localBank.z*.093);':''}
      float canopy=sin(localBank.z*.37+localBank.x*.31)+.68*sin(localBank.x*.77-localBank.z*.41+bankTime*.18);
      float shelter=1.-smoothstep(.1,5.6,localBank.y);
      vColor.rgb*=1.-bankShade*shelter*.26*smoothstep(-.7,.74,canopy);
      vColor.rgb*=1.-bankAO*.45*(1.-smoothstep(.05,1.46,localBank.y));
      // Filter sunlight through gaps in the canopy. Keep shaded roots cool.
      float daylight=bankShade*(1.-bankNight);
      float sunbreak=smoothstep(-.3,1.1,-canopy+.34*sin(localBank.y*3.+localBank.x*2.));
      vColor.rgb*=mix(vec3(1.),mix(vec3(.81,.94,1.06),vec3(1.29,1.12,.89),sunbreak),daylight);
      ${['palm','canopy','reeds'].includes(type)?'vColor.rgb+=vec3(.083,.078,.009)*daylight*sunbreak*smoothstep(.4,2.3,localBank.y);':''}
      if(bankNight>.5){
        float porch=1.-smoothstep(.25,4.,abs(mod(localBank.z+12.,12.)-6.));
        vColor.rgb+=vec3(.78,.24,.046)*porch*smoothstep(.1,2.6,localBank.y)*(1.-smoothstep(3.,5.5,localBank.y));
      }
    `);
  };
  return mat;
}

function shoreline(start,bank,shades,course){
  const v=[],rgb=[],idx=[];
  for(const side of [-1,1]){
    const base=v.length/3;
    for(let i=0;i<=REACH;i++){
      const d=start+i, wave=sin(d*.74+side)*.13+.074*sin(d*2.35);
      const x=bank(side,d);
      for(const [r,h,c] of [[-.34,-.56,0x281f14],[wave,.085,0x4d3424],[.27,.33,0x895d39],
                            [.92,.85+wave,0x75623a],[1.35,.97+wave,0x66762d],[6,1.23,0x416032],[46,1.85,0x38572f]]){
        v.push(x+side*r,h+rideHeight(course,d),-d);
        // Bake the soft footprint of overhanging houses and awnings into
        // the launch bank once, when this segment enters the window.
        let baked=1;
        for(const roof of shades){
          if(roof.side!==side)continue;
          const along=Math.max(0,Math.abs(d-roof.d)-2.3);
          baked*=1-.4*Math.exp(-.54*along*along-.072*(r-2.4)**2);
        }
        const tint=new T.Color(c).multiplyScalar((.91+wave)*baked);
        rgb.push(Math.round(tint.r*255),Math.round(tint.g*255),Math.round(tint.b*255));
      }
      if(i)for(let j=0;j<6;j++){
        const a=base+7*(i-1)+j;
        if(side===1)idx.push(a,a+1,a+7,a+7,a+1,a+8);
        else idx.push(a,a+7,a+1,a+7,a+8,a+1);
      }
    }
  }
  const geo=shape(v,rgb);
  geo.setIndex(idx);geo.computeVertexNormals();
  return geo;
}

// Warm paper lanterns with dark hoops and a brighter centre. All glowing
// paper per reach shares one batch, all additive halos share another.
function paperLantern(){
  const g=new T.SphereGeometry(1,10,8),positions=g.attributes.position;
  const rgba=new Uint8Array(positions.count*3);
  for(let i=0;i<positions.count;i++){
    const h=Math.abs(positions.getY(i)),shade=h>.87?.14:h>.53?.79:1;
    rgba.set([255*shade,255*shade*shade,255*shade*shade],i*3);
  }
  g.setAttribute('color',new T.Uint8BufferAttribute(rgba,3,true));
  return g;
}

function lanternGlow(){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 edge; varying vec3 tint;
      void main(){
       vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
       p.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
       p.z+=.15;
       gl_Position=projectionMatrix*p;
       edge=uv*2.-1.;
       tint=instanceColor*(1.-smoothstep(34.,125.,-p.z));
      }`,
    fragmentShader:`varying vec2 edge; varying vec3 tint;
      void main(){
       float s=max(0.,1.-length(edge));
       gl_FragColor=vec4(tint*(.52*s*s*s+.09*s),1.);
       #include <colorspace_fragment>
      }`
  });
}

// One sheet per trip. The type stays in the 3D scene and obeys depth,
// fog and camera perspective. Native font shaping keeps Vietnamese accents.
function ferryNames(stops,geometry){
  if(typeof document==='undefined'||!stops.length)return;
  const sheet=document.createElement('canvas'),w=512,h=128;
  sheet.width=w;sheet.height=h*stops.length;
  const ctx=sheet.getContext('2d');
  if(!ctx)return;
  const tiles=new Map();
  for(const [i,s] of stops.entries()){
    const y=i*h;
    ctx.fillStyle='#052d32';ctx.fillRect(0,y,w,h);
    ctx.lineWidth=6;ctx.strokeStyle='#ffc65b';ctx.strokeRect(7,y+7,w-14,h-14);
    ctx.fillStyle='#fff6d5';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='800 64px system-ui, sans-serif';
    ctx.fillText(s.name,w*.5,y+h*.5+2,w-52);
    const plane=new T.PlaneGeometry(6.8,1.7),uv=plane.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setY(j,1-(i+1-(2+124*uv.getY(j))/h)/stops.length);
    geometry.add(plane);tiles.set(s,plane);
  }
  const map=new T.CanvasTexture(sheet);
  map.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map,toneMapped:false});
  return {mesh:s=>new T.Mesh(tiles.get(s),mat),dispose(){mat.dispose();map.dispose()}};
}

// The market uses shallow berths outside the racing line. Both water
// and shoreline sample the same cross-section, even after a U-turn.
function installMarket(root,course,traders){
  const slips=[];
  for(const stop of course.stops){
    for(const offset of [-30,-14,14,30]){
      const d=stop.d+offset*course.sign;
      if(d<4||d>course.length-4)continue;
      if(slips.some(other=>Math.abs(other.d-d)<10))continue;
      const side=course.sign*(Math.abs(offset)===14?1:-1);
      if(course.items.some(o=>o.kind==='falls'&&Math.abs(o.d-d)<12&&o.side===side))continue;
      const edge=u=>course.center(u)+course.width(u)*side;
      const angle=-Math.atan((edge(d+3)-edge(d-3))/6);
      slips.push({d,side,x:edge(d)+side*1.37,angle,phase:d*.314});
    }
  }
  slips.sort((a,b)=>a.d-b.d);
  course.marketInsets=d=>{
    let distance=53;
    for(const stop of course.stops)distance=Math.min(distance,Math.abs(stop.d-d));
    const f=Math.max(0,Math.min(1,(53-distance)/17));
    return 3.2*f*f*(3-2*f);
  };
  // Reuse hulls, facial rigs, fruit and fabric from the traffic fleet.
  // Stable slots keep each awning the same colour as nearer boats leave.
  const boats=traders.map(template=>{
    const ship=template.clone();
    ship.visible=false;root.add(ship);
    return ship;
  });
  return (d,time)=>{
    let stop=null,range=40;
    for(const port of course.stops){
      const gap=Math.abs(port.d-d);
      if(gap<=range){range=gap;stop=port}
    }
    course.marketStop=stop;
    for(const boat of boats)boat.visible=false;
    if(!boats.length)return;
    for(let i=0;i<slips.length;i++){
      const slip=slips[i],gap=slip.d-d;
      if(gap< -9)continue;
      if(gap>94)break;
      const slot=i%boats.length,ship=boats[slot],template=traders[slot];
      if(ship.visible)break;
      const {x,angle,phase}=slip;
      const close=gap<20;
      template.userData.detail(ship,close);
      ship.visible=true;
      ship.children[0].layers.set(gap>52?1:0);
      const bob=swell(slip.d,x,time,false)*.66;
      const nod=course.tradedUntil>time ? .04*sin((course.tradedUntil-time)*8) : 0;
      ship.position.set(x+.074*sin(time+phase),bob+(course.rapids?rideHeight(course,slip.d):-root.position.y),-slip.d);
      ship.rotation.set(.023*sin(phase+time)+nod,angle+PI+.035*sin(time*.71+phase),.039*cos(time*1.92+phase),'YXZ');
    }

  };
}

export function createBanks(scene,course,traders=[]){
  const wet=course.id==='monsoon',market=course.id==='market';
  const style=course.tour&&course.river.id!=='draft'?country(course.river):null;
  const night=course.id==='night'||!!course.festival, endless=course.id==='endless'||course.tour;
  const region=course.river?.region,city=region==='city'&&!course.rapids,karst=region==='karst'||!!course.rapids,mountains=karst||region==='highlands';
  // Anchor the streamed tile boundaries to the surveyed map. Reversing the
  // boat mirrors a place rather than picking a new seed for that stretch.
  const sign=course.sign||1;
  const origin=course.tour?course.fraction(0)*course.map.meters:0;
  const phase=course.tour?Math.round(((sign*origin)%REACH+REACH)%REACH*10000)/10000:0;
  const surveyAt=d=>Math.round(origin+sign*d);
  const closeToFalls=(d,side,dist)=>course.items?.some(o=>o.kind==='falls'&&(!side||o.side===side)&&Math.abs(o.d-d)<dist);
  const nearPier=(d,dist)=>course.tour&&course.stops.some(s=>Math.abs(s.d-d)<dist);
  const bank=(side,d)=>course.center(d)+side*(course.width(d)+(course.marketInsets?.(d)??0));
  const uniforms={shopNames:{value:signSheet(course.river?.country)},trimSheet:{value:planks()},deltaTile:{value:patina()},bankTime:{value:0},bankAO:{value:1},bankShade:{value:1},bankNight:{value:+night}};
  const finish=Object.fromEntries(Object.keys(washes).map(k=>[k,surface(uniforms,k,!!course.rapids)]));
  const box=new T.BoxGeometry(), log=new T.CylinderGeometry(.8,1,1,6);
  const crown=leaves(),blades=frond(7),tuft=reeds();
  const farShapes=new Map([[blades,frond(3)],[log,new T.CylinderGeometry(.8,1,1,4,1,true)]]);
  const cards=new T.PlaneGeometry(2.04,2.04);
  const geometry=new Set([box,log,crown,blades,tuft,cards,...farShapes.values()]);
  const names=course.tour&&ferryNames(course.stops,geometry);
  const landmark=mountains?massif(karst):city?new T.BoxGeometry():null;
  if(landmark)geometry.add(landmark);
  const paper=night?paperLantern():null, pane=night?new T.BoxGeometry():null, halo=night?new T.PlaneGeometry(1,1):null;
  const fire=night?new T.MeshBasicMaterial({vertexColors:true}):null,windowLight=night?new T.MeshBasicMaterial():null,glow=night?lanternGlow():null;
  if(night){geometry.add(halo);geometry.add(paper);geometry.add(pane)}
  // At long distances replace leafy clusters with two triangles. A
  // camera-facing cutout keeps the irregular outline in both views.
  const billboard=new T.ShaderMaterial({
    uniforms:{leaf:{value:uniforms.deltaTile.value},mist:{value:scene.fog?.color.clone()||new T.Color(0xffdbab)},density:{value:.015}},
    vertexShader:`varying vec2 p;varying vec3 tint;varying float range;
    void main(){
      vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      p=position.xy;range=-center.z;
      center.xy+=p*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
      tint=instanceColor;
      gl_Position=projectionMatrix*center;
    }`,
    fragmentShader:`varying vec2 p;varying vec3 tint;varying float range;
    uniform sampler2D leaf;uniform vec3 mist;uniform float density;
    void main(){
      float grain=texture2D(leaf,p*.62).r;
      if(dot(p,p)>.54+.57*grain)discard;
      float haze=1.-exp(-density*density*range*range);
      gl_FragColor=vec4(mix(tint*(.7+.38*p.y+.47*grain),mist,haze),1.);
      #include <colorspace_fragment>
    }`
  });
  const reaches=[], pose=new T.Object3D(),color=new T.Color();
  const root=new T.Group();root.name='MekongDrift · riverbanks';scene.add(root);

  const marketUpdate=style&&installMarket(root,course,traders);
  const front=style&&!course.slalom&&!course.rapids&&riverfront(root,course,style);

  // Flat arrays avoid per-leaf Object3D instances or large merged meshes.
  const batches=new Map();
  function add(g,c,x,y,z,w,h,l,rz=0,ry=0,rx=0){
    pose.position.set(x,y+rideHeight(course,-z),z);pose.rotation.set(rx,ry,rz,'YXZ');pose.scale.set(w,h,l);pose.updateMatrix();
    let b=batches.get(g);
    if(!b){b={matrices:[],colors:[],extra:[],tints:[]};batches.set(g,b)}
    // Keep small details at the end of the same buffer. Distant reaches
    // skip them by changing instance count, with no extra draw or upload.
    const detail=(g===box&&Math.min(w,h,l)<.17&&Math.max(w,h,l)<2)
      ||(g===crown&&w<.4)||(g===log&&h<1.7&&w<.2)||g===tuft||c>=0x1000000;
    const transforms=detail?b.extra:b.matrices,tints=detail?b.tints:b.colors;
    pose.matrix.toArray(transforms,transforms.length);
    // Components above one are reserved for shop lettering on box instances.
    if(c<0)tints.push(.12,.05,-2*c);
    else if(c>=0x1000000){color.setHex(c-0x1000000);tints.push(color.r+2,color.g,color.b)}
    else color.setHex(c).toArray(tints,tints.length);
  }
  function wire(x,y,z,x2,y2,z2){
    const dx=x2-x,dy=y2-y,dz=z2-z;
    add(box,0x342e23,(x+x2)*.5,(y+y2)*.5,(z+z2)*.5,.033,.033,Math.hypot(dx,dy,dz),
        0,atan2(dx,dz),-atan2(dy,Math.hypot(dx,dz)));
  }
  let seed;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  const pick=palette=>palette[Math.floor(random()*palette.length)];
  function palm(x,z,height,side){
    const lean=(.04+random()*.35)*side;
    let y=.55;
    for(let j=0;j<4;j++){
      const a=lean*(1.2-.29*j),h=height*.25,dx=-h*sin(a),dy=h*cos(a);
      add(log,j<2?0x735238:0x85694b,x+dx/2,y+dy/2,z,.21-j*.023,h+.1,.21-j*.023,a);
      x+=dx;y+=dy;
    }
    for(let j=0;j<12;j++){
      const yaw=j*2.399+random()*.47,s=Math.min(2.6+random()*1.7,height*.68);
      add(blades,pick(green),x,y,z,s,s*.51,s*.61,.74-j*.081,yaw,(random()-.5)*.55);
    }
    for(let j=0;j<3;j++)add(crown,0x786631,x+.26*cos(j*2),y-.21,z+.26*sin(j*2),.23,.3,.24);
  }

  function light(x,y,z,size,c){
    add(paper,c,x,y,z,size*.83,size,size*.83);
    add(halo,c,x,y,z,size*8.4,size*8.4,1);
    for(const sign of [-1,1]){
      add(log,0x542113,x,y+sign*size*.91,z,size*.52,size*.21,size*.52);
    }
    add(log,0xe45d17,x,y-size*1.3,z,.049,size*.59,.049);
  }
  function festival(d){
    const r=course.width(d)+(course.marketInsets?.(d)??0)+.56,m=course.center(d);
    const colours=style?[style.shade,0xffb340,style.roof,0xff6134,0xffe6a4]:[0xff390e,0xffad37,0xff6631,0xff3150,0xffb340];
    const count=12;
    const high=7.15+.34*sin(d*2.2);
    for(const sign of [-1,1]){
      const x=m+sign*r;
      add(log,0x7a5032,x,high*.5,-d,.105,high+.2,.105);
    }
    let x=m-r,y=high;
    for(let j=1;j<=count;j++){
      const f=j/count;
      const next=m-r+2*r*f,h=high-5.1*f*(1.-f);
      wire(x,y,-d,next,h,-d);
      if(j!==count){
        const drop=.4+.37*Math.abs(sin(d+j*3.96));
        wire(next,h,-d,next,h-drop,-d);
        const colour=colours[(j+Math.floor(Math.abs(d)/REACH))%5];
        if(night)light(next,h-drop,-d,j%2?.37:.28,colour);
        else{
          const length=.68+.21*cos(j);
          add(box,0x1000000+colour,next,h-drop-length*.5,-d,.62,length,.045);
          add(box,0xffeaba,next,h-drop,-d,.67,.056,.062);
        }
      }
      x=next;y=h;
    }
  }

  const crew=style&&dockhands(root,style);
  let people=[];
  const shades=[];
  function house(side,d,marketPitch){
    shades.push({side,d});
    const a=-Math.atan((bank(side,d+3)-bank(side,d-3))/6);
    const ca=cos(a),sa=sin(a);
    // Place in the tangent frame. In a bend, shift the whole building out to
    // clear the channel instead of letting its nearest corner protrude.
    let anchor=bank(side,d);
    for(let k=-5;k<=5;k++){
      const dz=k*ca;
      const delta=bank(side,d-dz)-(anchor+sa*k);
      if(side*delta>0)anchor+=delta;
    }
    const build=(g,c,u,y,w,b,h,l,tilt=0,pitch=0)=>
      add(g,c,anchor+side*u*ca+sa*w,y,-d-side*u*sa+ca*w,b,h,l,side*tilt,a,pitch);
    const plank=(...args)=>build(box,...args);
    const post=(c,u,y,w,r,h)=>build(log,c,u,y,w,r,h,r);
    const address=surveyAt(d)+side*sign*797;
    const mixed=Math.imul(address^course.seed,2654435761);
    const variant=(mixed^(mixed>>>16))>>>0;
    const stall=marketPitch&&(market||variant%4!==0);
    const use=variant%6;
    const upper=!mountains&&(city?variant%5!==1:night?variant%4<2:variant%7===2);
    const flat=upper&&city&&variant%3!==2;
    const cottage=mountains||(!upper&&!stall&&variant%3===1);
    const wall=style&&cottage?style.timber:pick(cottage?wood:paint);
    const roof=style&&variant%3?style.roof:pick(tin),frame=pick(wood),canvas=pick(awnings);
    const floor=1.54+random()*.38+(style?.lift||0), lintel=floor+2.46+random()*.64;
    const eave=lintel+(upper?2.66:0);
    // Bare timber, braced piles and thin loading planks over a band of wet earth.
    for(const w of [-2.85,0,2.85]){
      for(const u of [.45,2.35,6.6])post(0x4d3629,u,floor*.48,w,.135,floor+.77);
      plank(0x644831,1.6,floor*.54,w,2.56,.136,.12,.56);
    }
    plank(0x664127,3.6,floor-.17,0,6.8,.28,6.52);
    for(let k=0;k<17;k++)plank(pick(wood),1.22,floor+.02,(k-8)*.37,2.14,.072,.355);
    plank(wall,4.66,(floor+lintel)/2,0,4.85,lintel-floor,5.8);
    for(const w of [-2.9,2.9]){
      plank(frame,2.24,(floor+lintel)/2,w,.16,lintel-floor,.15);
      if(night)build(pane,0xff9030,4.18,floor+1.31,w,1.28,1.28,.11);
      else plank(0x302920,4.18,floor+1.31,w,1.28,1.28,.11);
      for(let j=-1;j<=1;j++)plank(wall,4.18+j*.57,floor+1.31,w*1.025,.08,1.28,.07);
      plank(frame,4.18,floor+.62,w*1.028,1.52,.11,.19);
    }
    if(upper){
      // Recessed second storey, shade line below the parapet and a shallow
      // river-facing balcony. Side glazing reads while approaching a bend.
      const plaster=[0xc59a64,0xd5bb89,0xd8a984,0x82a9a1,0xe8d2a7][variant%5];
      plank(plaster,4.66,lintel+1.33,0,4.85,2.66,5.8);
      plank(0x473029,1.58,lintel-.07,0,1.65,.24,6.03);
      plank(0xebc593,3.98,lintel+.06,0,6.43,.16,6.14);
      plank(0x2a362d,.87,lintel+1.02,0,.094,.094,5.78);
      for(let k=-5;k<=5;k++)post(0x1d3c38,.87,lintel+.56,k*.56,.032,.9);
      for(const w of [-1,1]){
        plank(0xeee0ba,.88,lintel+1.36,w*2.8,.26,2.62,.26);
        plank(0x457875,.89,lintel+.26,w*2.8,.36,.33,.36);
        plank(0x243532,4.6,lintel+1.41,w*2.93,2.62,1.52,.1);
        plank(0xffe2b9,4.6,lintel+.64,w*3,2.94,.13,.2);
        plank(frame,4.6,lintel+1.4,w*3,.092,1.51,.09);
        plank(0x234039,2.17,lintel+1.18,w*1.08,.16,2.14,1.78);
        plank(0xe5bc80,2.07,lintel+1.22,w*1.08,.06,2.17,.085);
        plank(0xebc593,2.06,lintel+2.04,w*1.08,.06,.08,1.86);
        if(night)build(pane,0xf7a739,2.076,lintel+1.1,w*1.53,.035,1.76,.71);
        // A terracotta pot and hanging foliage over the balcony rail.
        post(0xab4924,1.15,lintel+.37,w*2.24,.225,.46);
        build(crown,0x6b9432,1.1,lintel+.86,w*2.24,.42,.43,.51);
      }
    }
    if(style){
      if(!stall)people.push({x:anchor+side*.85*ca,y:floor+.06+rideHeight(course,d),z:-d-side*.85*sa,side,angle:a});
      // Village features stay in the existing per-reach batches.
      if(style.id==='kh'){
        for(let i=0;i<8;i++)plank(frame,1.05,floor-i*.27,3.25+i*.27,1.42,.13,.31);
        for(const w of [-1.5,1.5])plank(frame,1.23,floor*.52,w,.15,.14,3.63,0,w*.41);
      }else if(style.id==='la'){
        for(let i=0;i<11;i++)plank(i%2?0xe0b46c:0xc18a4a,2.14,floor+1.05+i*.116,1.85,.06,.104,1.56);
        plank(frame,1.4,floor+.76,3.22,1.4,.1,.82);
        for(const u of [.8,2])post(frame,u,floor+.38,3.22,.05,.78);
        for(let j=0;j<6;j++)plank(0x734529,.88+j*.2,floor+.84,3.22,.15,.06,.68);
      }else if(style.id==='vn'){
        for(let j=0;j<3;j++){
          post(0xb67732,.75,floor+.18,2.52+j*.58,.32,.37);
          for(let k=-1;k<=1;k++)build(crown,k?0x91b62a:0xf3b52f,.75+k*.14,floor+.39,2.52+j*.58,.13,.14,.135);
        }
      }else{
        for(const w of [-1,1])plank(frame,1.48,eave+2,w*.13,.16,.16,1.36,0,w*.96);
        for(let i=0;i<5;i++)plank(style.shade,2.12,floor+1.78,i*.32-2.46,.08,.94,.16);
      }
    }
    const pitch=style?style.pitch+random()*.055:(cottage?.41:.26)+random()*.16;
    if(flat){
      plank(0xe2c793,4.03,eave,0,6.83,.32,6.26);
      plank(0x8b6445,3.98,eave+.22,0,6.95,.14,6.37);
      plank(wall,.87,eave+.45,0,.26,.48,6.08);
      plank(0xead2a7,.86,eave+.72,0,.39,.12,6.17);
      if(use%2){
        post(0x687e7d,5.41,eave+1.04,.4,.78,1.49);
        for(const y of [.45,1.07,1.63])post(0xadb8a7,5.41,eave+y,.4,.81,.08);
        post(0x40362d,5.41,eave+1.87,.4,.31,.11);
      }
    }else{
      const slope=3.43/cos(pitch);
      const front=upper?.55:1.48,back=7.5;
      const mid=(front+back)/2;
      for(const gable of [-1,1]){
        plank(roof,mid,eave+.78,gable*1.68,back-front,.18,slope,0,gable*pitch);
        plank(0x643729,front,eave+.68,gable*1.68,.19,.24,slope,0,gable*pitch);
        plank(0x4f3226,mid,eave+.78-1.68*Math.tan(pitch),gable*3.34,back-front,.22,.11);
      }
      // Close the gable under the ridge in solid timber. Shrink the
      // staggered courses to the roof angle rather than a fixed triangle.
      const rise=.75+1.68*Math.tan(pitch);
      for(let j=0;j<7;j++){
        const h=rise*j/7;
        plank(j%2?frame:wall,4.58,eave+h+rise/14,0,4.88,rise/7+.006,Math.min(5.8,2*(rise-h)/Math.tan(pitch)));
      }
      plank(0x563725,mid,eave+.89+1.68*Math.tan(pitch),0,back-front+.12,.14,.2);
    }
    plank(0x241f1e,2.21,floor+1,0,.16,2.02,1.01);
    for(const w of [-1.74,1.74]){
      if(night){
        build(pane,0xffb352,2.18,floor+1.38,w,.14,1.27,1.26);
        const x=anchor+side*.28*ca+sa*w,z=-d-side*.28*sa+ca*w;
        light(x,floor+1.6,z,.31,w>0?0xff4215:0xff9f20);
      }else plank(0x26322c,2.18,floor+1.38,w,.14,1.27,1.26);
      for(const sign of [-1,1]){
        plank(0xffdaa0,2.08,floor+1.38,w+sign*.62,.09,1.44,.082);
        for(let j=0;j<5;j++)plank(frame,2.13,floor+.87+j*.26,w+sign*.94,.14,.22,.49,-.2);
      }
      plank(0xf5b96e,2.1,floor+.71,w,.2,.085,1.54);
      plank(0x523629,2.09,floor+1.41,w,.095,1.28,.069);
    }
    for(const w of [-2.85,2.85])post(frame,.5,floor+1.05,w,.074,2.19);
    if(!night&&!stall&&variant%3){
      // A line of drying cloth inside the sheltered porch.
      plank(0x3c3024,.53,floor+1.89,0,.018,.018,5.7);
      for(let j=0;j<4;j++){
        const w=j*1.13-1.72,h=.53+.27*sin(address+j*4);
        const dye=awnings[(j+variant)%awnings.length];
        plank(dye+0x1000000,.53,floor+1.88-h*.5,w,.096,h,.69,.084*sin(address+2*j));
      }
    }
    if(stall){
      const stripe=variant%4!==2,trim=use===4?0x2d716b:canvas;
      if(stripe){
        for(let k=-5;k<=5;k++){
          const c=k%2?trim:0xffdda1;
          plank(c,1.28,floor+2.28,k*.563,2.2,.095,.565,.22);
          plank(c,.22,floor+1.9,k*.563,.06,.29,.556);
        }
      }else{
        plank(trim,1.28,floor+2.28,0,2.2,.095,6.23,.22);
        plank(trim,.22,floor+1.9,0,.06,.29,6.22);
        plank(0xffdda1,.177,floor+1.82,0,.024,.054,6.22);
      }
      // Sales signs face both the channel and the approach to the bend.
      const label=uniforms.shopNames.value?-1-use:frame;
      plank(label,.33,floor+2.48,0,.106,.78,3.36);
      for(const edge of [-1,1]){
        post(frame,.43,floor+2.29,edge*1.32,.042,.76);
        plank(label,3.98,floor+2.12,edge*3.01,2.91,.62,.095);
        post(frame,.55,floor+.31,edge*2.49,.069,.65);
      }
      plank(frame,1.06,floor+.6,0,1.22,.11,5.54);
      plank(0x72442a,.53,floor+.35,0,.13,.48,5.54);
      // The vendor stands on the dry side of the fruit baskets. Keep
      // hat, arms and apron in the same near-only batch as the produce.
      const seller=variant%3?-.83:.89,cloth=awnings[(variant+2)%5];
      post(0x202627,1.85,floor+.43,seller,.178,.81);
      post(cloth,1.85,floor+1.037,seller,.197,.643);
      post(0x8e5633,1.83,floor+1.44,seller,.122,.251);
      post(0x4d3022,1.86,floor+1.567,seller,.143,.088);
      post(0x1000000+0xd6ac6b,1.817,floor+1.688,seller,.341,.251);
      for(const shoulder of [-.179,.179]){
        build(log,cloth,1.718,floor+1.135,seller+shoulder,.075,.39,.074,-.63);
        build(log,0xa46741,1.52,floor+.988,seller+shoulder,.047,.28,.05,-1.37);
      }
      for(let j=-2;j<=2;j++){
        const c=pick(fruit);
        if(use===1||use===3){
          // Tumblers, stainless coffee filters and tall sugarcane bundles.
          if(j===2&&use===3){
            post(0x9f6033,.96,floor+.877,j,.31,.45);
            for(let i=-2;i<=2;i++)post(0x9e9c46,.92,floor+1.25,j+i*.09,.04,.88+.21*sin(j*i));
          }else{
            post(0xb5ad86,1.08,floor+.803,j,.17,.32);
            post(0x594837,1.08,floor+.978,j,.184,.048);
            post(0xffe1a4,.73,floor+.753,j+.262,.078,.194);
          }
        }else{
          plank(use===4?0x487884:0xba7c38,1.1,floor+.73,j,1.06,.22,.92);
          for(let i=0;i<5;i++){
            const u=.86+(i%2)*.31,top=i===4?.169:0;
            const shade=use===5?0x83a138:use===4?0x9aabac:use===2?0xc98535:c;
            build(crown,shade,u,floor+.939+top,j+(i===4?0:i<2?.19:-.19),use===2?.216:.156,use===4?.073:.153,.164);
          }
        }
      }
    }else{
      plank(roof,1.24,floor+2.29,0,2.41,.135,6.2,.24);
      for(const w of [-1.76,1.76]){
        plank(frame,.48,floor+.87,w,.13,.12,2.33);
        for(let j=-2;j<3;j++)post(frame,.48,floor+.46,w+j*.4,.044,.87);
      }
      for(let j=0;j<5;j++)plank(pick(wood),.35+j*.37,floor*(.3+j*.14),0,.41,.15,.94);
    }
  }

  function fringe(side,d,dock){
    const x=bank(side,d);
    if(dock){
      // Old river piles and a water mark on the worn faces.
      for(let j=0;j<3;j++){
        const u=d+j*.38,h=.64+random()*.4;
        add(log,pick(wood),bank(side,u)+side*.1,h*.42,-u,.19,h,.18,(random()-.5)*.1);
      }
      return;
    }
    // At the hairpins a metre along the river can translate into a metre
    // sideways. Narrow low plants there to leave the racing line clear.
    const s=.71+random()*.76,slope=bank(side,d+.5)-bank(side,d-.5);
    const span=s/Math.hypot(1,slope);
    add(tuft,pick(green),x+.48*side,.32,-d,span,s,span,0,random()*PI);
    // Wild ginger clumps. Repeatable without consuming the village seed.
    const patch=.5+.5*sin(d*.42+side*2+sin(d*.83));
    if(patch>.26){
      const broad=span*(1.3+patch);
      add(tuft,0x487537,x+side*1.78,.42,-d,broad,1.22+patch,broad,-side*.13,d*.81);
      add(tuft,0x96ac43,x+side*.94,.38,-d+.27,span*1.25,.96+patch*.38,span,0,d*.65);
      if(patch>.7)add(tuft,0x36654a,x+side*2.58,.5,-d-.55,broad,3.26,broad,side*.14,d);
    }
    // The lower fringe follows the wet contour rather than floating at bends.
    add(tuft,green[2],x+.39*side,.22,-d-.07,span*.63,s*.63,span*.63,0,d*2.3);
    if(random()<.42){
      const c=pick(green);
      for(let j=0;j<3;j++){
        const u=d-j*.26;
        add(crown,c,bank(side,u)+side*random()*.22,.067,-u,.22,.09,.15,.2,j);
      }
    }
    if(random()<.49){
      const c=pick(green),h=.45+random();
      add(crown,c,x+side*1.57,.99,-d,.98,h,1.15);
      const bush=1.92/Math.hypot(1,slope);
      add(tuft,c,x+side*1.24,.71,-d,bush,h*1.8,bush,0,d);
    }
  }

  // Trestles on the dry side of the bank, clear of both the player and the
  // high chase camera. Rail posts and planks share the existing timber batches.
  function crossing(d){
    const m=course.center(d),z=-d,y=9.65;
    let reach=course.width(d);
    for(let k=-3;k<=3;k++)reach=Math.max(reach,course.width(d+k)+Math.abs(m-course.center(d+k)));
    reach+=1.35;
    const span=reach*2;
    add(box,0x885339,m,y,z,span+.84,.24,2.06);
    for(const side of [-1,1]){
      const x=m+side*reach;
      for(const e of [-1,1]){
        const edge=z+e*.904;
        add(log,0x734d34,x,y*.522,edge,.24,y*1.11,.24);
        add(box,0x4b392d,x-side*1.15,y-.62,edge,2.55,.21,.18,side*-.31);
        add(box,0xba7446,x+side*.16,y-.28,edge,.26,.35,.28);
        // Steps descend away from the canal into the canopy.
        add(box,0xa17441,x+side*5.6,y-3.7,edge,13.45,.26,.26,-side*.58);
        add(box,0x785441,x+side*5.6,y-2.56,edge,13.45,.12,.12,-side*.58);
      }
      add(box,0x66402c,x+side*5.6,y-3.65,z,13.45,.16,1.96,-side*.58);
      add(box,0x412b26,m,y-.21,z+side*.89,span+.76,.35,.22);
      add(box,0xa67449,m,y+1.12,z+side*.89,span+.74,.12,.135);
      for(let k=-12;k<=12;k++){
        const px=m+k*reach/12;
        add(box,0x80583a,px,y+.6,z+side*.89,.079,1.1,.079);
      }
    }
    // Dyed cloth signals hang from the near rail.
    for(let k=-10;k<=10;k++){
      const x=m+k*reach/12,h=.62+.31*sin(k*4.5+d);
      add(box,awnings[(k+10)%5],x,y+1.12-h*.5,z+1.015,.57,h,.042,.033*sin(k),0,.11*sin(k*1.7+d));
    }
  }

  let pole;
  function power(side,d){
    const x=bank(side,d)+8*side,y=endless?8.16:7.8+random()*.9,z=-d;
    add(log,0x644434,x,y*.5,z,.136,y,.136);
    add(box,0x52372a,x,y-.14,z,1.76,.14,.11);
    for(const s of [-1,1]){
      add(log,0xd5bc86,x+s*.66,y,z,.083,.32,.083);
      if(!pole)continue;
      let ox=pole.x+s*.66,oy=pole.y,oz=pole.z;
      for(let j=1;j<=6;j++){
        const f=j/6, nx=pole.x+(x-pole.x)*f+s*.66,ny=pole.y+(y-pole.y)*f-3.6*f*(1-f),nz=pole.z+(z-pole.z)*f;
        wire(ox,oy,oz,nx,ny,nz);ox=nx;oy=ny;oz=nz;
      }
    }
    pole={x,y,z};
  }

  function skyline(side,d){
    // Thin parapets, stair cores and roof tanks share the stilt house
    // batches. Only the gridded window walls need their own material.
    const busy=nearPier(d,92);
    if(!busy&&random()<.55)return;
    const n=busy?3:2;
    for(let i=0;i<n;i++){
      const u=d+sign*(i-1)*7.7;
      const x=bank(side,u)+side*(17+random()*11);
      const h=(busy?17:10)+Math.pow(random(),2)*(busy?31:14);
      const w=6+random()*4,l=6+random()*3;
      const c=pick([0xd2c89f,0xb5ada1,0x87ada7,0xd4b28d,0x9ba4a4]);
      add(landmark,c,x,h*.5,-u,w,h,l);
      add(box,0x869594,x,h,-u,w+.3,.34,l+.3);
      add(box,0x9b957e,x+side*w*.18,h+.8,-u,w*.4,1.5,l*.5);
      add(box,0xb2aca0,x-side*w*.5,h*.5,-u+l*.42,.6,h,1.15);
      add(log,0x6b7d7f,x-side*w*.26,h+.97,-u-l*.24,.88,1.8,.88);
      if(h>30)add(log,0x464844,x,h+3.2,-u,.085,6,.085);
    }
  }
  function hills(side,d){
    const x=bank(side,d),phase=surveyAt(d)*.018;
    const height=(karst?25:19)+8*sin(phase)+random()*12;
    const offset=karst?16:25,r=karst?13:23;
    // Lower, closer outcrops and a second desaturated wall behind create
    // a moving parallax edge rather than a horizon that follows the camera.
    add(landmark,karst?0x44665c:0x416b53,x+side*41,-3,-d,24,height*1.32,27,0,random()*PI);
    for(const dz of [-6,6]){
      const h=height*(.44+random()*.59),angle=random()*PI;
      const base=x+side*(offset+random()*5),z=-d+sign*dz;
      add(landmark,pick([0x376844,0x35603e,0x4b753f]),base,-2,z,r,h,r*.83,0,angle);
      // The tilted summit centre follows the displaced cross-sections.
      const tx=base+r*(.17*cos(angle)-.091*sin(angle));
      const tz=z-r*(.17*sin(angle)+.091*cos(angle));
      for(let i=0;i<5;i++){
        const a=i*2.4,haze=1.35+random()*1.6;
        add(crown,pick(green),tx+cos(a)*r*.24,h-3.25+random(),tz+sin(a)*r*.21,haze*1.5,haze,haze*1.36,.1,i);
      }
    }
  }
  function landing(side,d,stop,group,signs){
    // A banded ferry marker and cloth pennant are visible on approach;
    // the boards stop at the bank, keeping the steering corridor free.
    let x=bank(side,d);
    for(let i=-3;i<=3;i++)x=side*Math.max(side*x,side*bank(side,d+i));
    const z=-d;
    for(let j=0;j<12;j++)add(box,pick(wood),x+side*1.7,1.08,z+(j-5.5)*.42,3.73,.15,.405);
    for(const a of [-1,1])for(const b of [0,3])add(log,0x6b4127,x+side*b,.64,z+a*2.24,.14,2.15,.14);
    for(let j=0;j<7;j++)add(log,j%2?0xffedc0:0xba442c,x+side*.5,1.57+j*.52,z,.112,.53,.112);
    add(box,0xffb833,x+side*1.41,4.63,z,1.86,.85,.062,.025);
    add(box,0x155152,x+side*1.41,4.62,z,.56,.55,.079,.78);
    for(let j=0;j<3;j++)add(box,j===2?0x946242:0xb58244,x+side*1.75,1.52+(j===2?.7:0),z+1.34+(j===2?.35:j*.76),.86,.7,.7);
    if(names){
      const face=names.mesh(stop),yaw=-side*.52,mast=x+side*.5;
      // Mast behind the sign face, separate from the pennant below.
      add(log,0x76402a,mast,5.5,z,.091,1.27,.091);
      face.rotation.y=yaw;face.position.set(mast+sin(yaw)*.15,6.1+rideHeight(course,d),z+cos(yaw)*.15);
      face.name=stop.name;face.visible=false;group.add(face);signs.push({face,stop});
    }
  }
  function reach(start){
    // A deterministic wire anchor lets us recycle in either direction.
    if(endless)pole={x:bank(1,start-24)+8,y:8.16,z:24-start};
    seed=(course.seed^Math.imul(start+333,734287))>>>0;
    const group=new T.Group();
    const lod=[],signs=[];shades.length=0;people=[];
    if(course.sight&&course.sight.d>=start&&course.sight.d<start+REACH)
      monument(course,{add,box,log,crown,wire});
    if(course.rapids)for(const gate of course.rapids.drops){
      if(gate.d<start||gate.d>=start+REACH)continue;
      for(const side of [-1,1]){
        const x=gate.x+gate.r*side;
        add(log,0xffefd0,x,1.86,-gate.d,.088,4,.088);
        add(log,0xf04420,x,.26,-gate.d,.37,.68,.37);
        for(let i=0;i<3;i++){
          const y=3.55-i*.72;
          for(const half of [-1,1])
            add(box,i===1?0xffb325:0x12f6cb,x+half*.32,y,-gate.d,.8,.32,.11,half*.51);
        }
      }
    }
    if(course.slalom)for(const gate of course.slalom.gates){
      if(gate.d<start||gate.d>=start+REACH)continue;
      for(const side of [-1,1]){
        const x=gate.x+gate.r*side;
        add(log,0xfffcdb,x,1.46,-gate.d,.078,3.2,.078);
        add(log,0xf1691c,x,.2,-gate.d,.39,.54,.39);
        for(let i=0;i<5;i++)add(box,side>0?0xffbf27:0x26dabb,x+side*(.15+i*.27),2.65,-gate.d+.09*Math.sin(i),.28,.81-i*.12,.075);
      }
    }
    if(night&&(!course.tour||nearPier(start+20,115)))festival(start+20);
    else if(style&&nearPier(start+20,37)&&Math.abs((course.sight?.d??-999)-start-20)>12)festival(start+20);
    const bridge=course.tour?(!mountains&&Math.floor(surveyAt(start+24)/REACH)%7===3):
       (start/REACH)%(market?6:5)===(market?2:0);
    if(Math.abs((course.sight?.d??-999)-start-24)>30&&start>=0&&(endless||start+32<course.length)&&!wet&&!night&&bridge&&!closeToFalls(start+24,0,12))crossing(start+24);
    for(const side of [-1,1]){
      for(let slot=0;slot<4;slot++){
        const d=start+slot*12;
        if(course.tour)seed=(course.seed^Math.imul(surveyAt(d+6)+side*sign*797,734287))>>>0;
        if(slot%2===0&&landmark){
          if(city)skyline(side,d+12);else hills(side,d+12);
        }
        const falls=closeToFalls(d+6,side,13);
        // Move the landing to the other bank if a cascade occupies this one.
        const pierSide=course.tour&&closeToFalls(d+6,sign,13)?-sign:sign;
        const port=nearPier(d+6,38),pier=side===pierSide&&course.tour&&course.stops.find(s=>s.d>=d&&s.d<d+12);
        const density=port?.81:city?.53:mountains?.09:market?.81:wet?.11:night?.71:endless?.38+.26*sin(d*.01):.37;
        const reserve=course.sight&&Math.abs(d+6-course.sight.d)<16&&
          ((course.river.id==='bassac'&&side===1)||(course.river.id==='mun'&&side===-1));
        if(reserve)continue;
        const onDrop=course.rapids&&rideHeight(course,d+12)<rideHeight(course,d);
        const occupied=!onDrop&&!falls&&(pier||random()<density);
        if(occupied){
          if(pier)landing(side,d+6,pier,group,signs);
          else house(side,d+6,market||port||random()<(endless?.32:.16));
        }
        for(let i=0;i<10;i++){
          const dock=occupied&&i>1&&i<8;
          fringe(side,d+i*1.2+(dock?0:.32*sin(d*3.17+i*2.35+side)),dock);
        }
        if(falls||pier)continue;
        const trunk=d+1+random()*(occupied?1:8);
        if((!occupied||random()<.46)&&(!mountains||random()<.29)){
          const u=occupied?d+.85:trunk;
          palm(bank(side,u)+side*2.47,-u,5+random()*7,side);
        }
        if(!occupied&&!mountains&&!city)for(let j=0;j<(wet?4:2);j++){
          const row=d+random()*11;
          palm(bank(side,row)+side*(3+random()*4),-row,1.35+random()*3.3,side);
        }
        const high=d+random()*9;
        if(!landmark&&random()<.83)palm(bank(side,high)+side*10,-high,8+random()*9,side);
        const rows=city?2:mountains?4:5;
        for(let j=0;j<rows;j++){
          const u=d+j*12/rows+random()*2,r=3+random()*(city?1:4.5);
          const x=bank(side,u)+side*(11+random()*7);
          // Vary the lower scrub, orchard crown and high jungle independently.
          add(crown,wet?0x294e38:0x285338,x-1.82*side,r*.36,-u,r*.86,r*.69,r*.93,.21*sin(u),j+1.6,d*.17);
          add(crown,pick(green),x+side,r*1.28,-u,r*.98,r*.81,r*.91,.37*sin(u),j,d*.35);
          if(!landmark)add(crown,wet?0x2b5238:0x48713f,x+9*side,7,-u,8,3+random()*6,7,.41*sin(d+j),j,cos(u));
        }
        if(side===1&&!wet&&!night&&!mountains&&slot%2===0)power(side,d);
      }
    }
    const mud=shoreline(start,bank,shades,course);
    if(course.rapids){
      const pos=mud.attributes.position;
      const bed=new Float32Array(pos.count);
      for(let i=0;i<bed.length;i++)bed[i]=rideHeight(course,-pos.getZ(i));
      mud.setAttribute('bedY',new T.BufferAttribute(bed,1));
    }
    reaches.push({start,group,lod,mud,signs,people});root.add(group);
    geometry.add(mud);group.add(new T.Mesh(mud,finish.ground));
    for(const [g,b] of batches){
      const mat=g===blades?finish.palm:g===tuft?finish.reeds:g===crown?finish.canopy:g===log?finish.timber:
                g===landmark?finish[city?'tower':karst?'ridge':'terrace']:
                g===paper?fire:g===halo?glow:g===pane?windowLight:finish.house;
      const full=(b.colors.length+b.tints.length)/3,coarse=b.colors.length/3;
      const mesh=new T.InstancedMesh(g,mat,full);
      mesh.instanceMatrix.array.set(b.matrices);
      mesh.instanceMatrix.array.set(b.extra,b.matrices.length);
      mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(full*3),3);
      mesh.instanceColor.array.set(b.colors);
      mesh.instanceColor.array.set(b.tints,b.colors.length);
      mesh.computeBoundingSphere();
      lod.push({mesh,full,coarse,near:g,far:farShapes.get(g)||g});
      group.add(mesh);
    }
    batches.clear();
  }

  // Infinite courses generate one new section per 48 m. Return trips and
  // dock previews can jump to arbitrary coordinates without filling all gaps.
  function stream(segment){
    for(let i=reaches.length-1;i>=0;i--){
      const {start,group,mud,lod}=reaches[i];
      if(start>=segment*REACH-phase&&start<(segment+6)*REACH-phase)continue;
      root.remove(group);
      for(const {mesh} of lod)mesh.dispose();
      mud.dispose();geometry.delete(mud);
      reaches.splice(i,1);
    }
    for(let i=segment;i<segment+6;i++){
      const start=i*REACH-phase;
      if(!reaches.some(r=>r.start===start))reach(start);
    }
  }
  if(!endless)for(let start=-REACH;start<course.length+180;start+=REACH)reach(start);
  let segment=-Infinity;
  function update(d,time=0,fx={}){
    if(endless&&Math.floor((d-24+phase)/REACH)!==segment){
      segment=Math.floor((d-24+phase)/REACH);stream(segment);
    }
    if(front){
      // The hull, camera and wakes share a fixed water plane. Lower only
      // the shore and its buildings, compensating floating craft locally.
      const flood=Math.min(1,Math.max(0,course.flood||0));
      root.position.y=-.55*flood;
      front.update(d,time,-root.position.y);
      if(scene.fog)scene.fog.density=(night?.013:.0135)+.009*flood;
    }
    if(scene.fog){
      billboard.uniforms.mist.value.copy(scene.fog.color);
      billboard.uniforms.density.value=scene.fog.density;
    }
    if(course.rapids)root.position.y=-rideHeight(course,d);
    if(marketUpdate)marketUpdate(d,time);
    if(crew)course.neighbours=crew.update(reaches,d,time,course.greeting);
    uniforms.bankTime.value=time;
    uniforms.bankShade.value=fx.shadow===false?0:1;
    uniforms.bankAO.value=fx.ao===false?0:1;
    // Beyond 2.25 fog lengths the original bank contributes under 1%.
    const horizon=fx.economy&&scene.fog?.density?Math.min(150,2.25/scene.fog.density):150;
    for(const {group,start,lod,signs} of reaches){
      group.visible=start+REACH>d-24&&start<d+horizon;
      if(!group.visible)continue;
      for(const {face,stop} of signs)face.visible=stop.d-d<=55&&stop.d-d>=-6;
      const detailed=start<d+(fx.economy?21:fx.rich?58:32);
      // The far edge is already obscured by mist. Use silhouettes in the
      // mirror there and reserve reed tips for the direct camera only.
      const distant=start>d+(fx.economy?58:fx.rich?105:73);
      for(const part of lod){
        part.mesh.count=detailed?part.full:part.coarse;
        part.mesh.visible=part.mesh.count>0;
        part.mesh.layers.set(part.near===tuft||part.near===halo||
          (fx.economy&&(part.near===blades||start>d+55))||
          (distant&&part.near!==crown&&part.near!==landmark)?1:0);
        if(part.near===crown){
          part.mesh.geometry=distant?cards:crown;
          part.mesh.material=distant?billboard:finish.canopy;
        }else part.mesh.geometry=detailed?part.near:part.far;
      }
    }
  }
  update(0);
  return {update,dispose(){
    if(front)front.dispose();
    if(crew)crew.dispose();scene.remove(root);billboard.dispose();if(names)names.dispose();
    root.traverse(o=>{if(o.isInstancedMesh)o.dispose()});
    for(const g of geometry)g.dispose();
    uniforms.deltaTile.value.dispose();uniforms.trimSheet.value.dispose();uniforms.shopNames.value?.dispose();
    for(const material of [...Object.values(finish),fire,glow,windowLight])material?.dispose();
  }};
}
