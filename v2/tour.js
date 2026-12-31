const T=THREE,$=id=>document.getElementById(id),PI=Math.PI,TAU=PI*2,clamp=T.MathUtils.clamp;
let seed=107;function rnd(){return (seed=seed*16807%2147483647)/2147483647}
const rooms=[
['全屋','户型总览','客餐厅沿南北展开，向西进入主卧套区，东侧次卧与南阳台相通。','',6.25,7.15,0,0,0,0,0],
['客厅','南向 · 连通阳台','沙发靠西侧主卧墙，面向东侧次卧墙上的电视。入户一侧有 12 号转角柜，南边通往阳台。','',7,10,7.16,7.43,7.01,13,5.9],
['餐厅','北侧 · 岛台','14 号酒柜配长虹玻璃、西雅胡桃色高门。16 号岛台水槽左下方预留洗碗机位，旁边是三抽。餐桌和座椅为示意。','',6.5,2.65,6.75,5.86,6.5,1.6,5.8],
['厨房','东北 · 玻璃移门','15 号冰箱柜靠餐厅一侧，主立面宽 1915 mm。柜身按设计图定位，冰箱仅为试放体量。其余橱柜按现场照片估建。','',8.93,2.47,8.49,3.97,9,1.15,4.8],
['主卧','西南 · 南向飘窗','床头双壁灯与墙线依实拍，东侧 2 号衣柜宽 3844 mm，入口配 1、3 号储物柜。床、床头柜及床品用于展示比例。','',3.15,10.63,4.07,8.62,2.46,11.01,5.9],
['衣帽间','西侧 · 原书房','4 号转角衣柜及窗边悬空三抽台按图分面，错台按墙体近似处理，开口连通主卫和主卧。','',1.68,5.44,2.198,6.49,1.185,4.57,4.2],
['主卫','西侧 · 套内','南端是独立淋浴间，由玻璃门与坐便器隔开。东侧为单盆洗手台。洗手台左侧的错缝玻璃砖隔断连着衣帽间。','',1.49,7.98,1.12,8.19,2.84,7.46,4.55],
['电竞房','西北 · 预留桌位','尚未安装电竞桌。自购桌椅只供试摆。','',1.68,2.52,2.54,3.19,.53,2.28,4.35],
['客卫','北侧 · 干湿分区','外侧洗手台和里侧湿区由实墙和门洞分隔。里侧有坐便器和淋浴区。','',4.08,2.43,3.39,4.74,4.19,2.97,4.15],
['次卧','东南 · 玻璃隔断','南面是通往阳台的玻璃移门，北侧 9 号衣柜按四扇门定位，10 号圆弧柜暂放在衣柜靠入口端。实拍记录了午后侧墙上的直射光。','',10.69,9.98,9.63,8.55,11.24,11.38,5.25],
['南阳台','南侧 · 封窗','7 号高低柜及 8 号储物柜暂按西、东两端定位。洗烘机在客卫干区对面。可切换视角查看两端柜体。','',8.58,13.26,6.769,12.84,6.96,19.68,7.9],
['门厅','东侧 · 入户','入户朝西，北侧 11 号鞋柜宽 1290 mm，过道有 13 号胡桃色窄柜。门厅与客餐厅相通。','',7.49,5.92,8.94,6.47,5.45,5.05,5.4],
['洗衣区','客卫干区对面','按实拍与 12 号转角柜定位，上烘下洗。图示上柜下沿 1739 mm，机型、支架、封板和管线净空仍需复核。','',4.314,4.98,3.74,2.93,4.15,5.15,3.72]];
let renderer,scene=new T.Scene(),cam,ortho=new T.OrthographicCamera(),persp=new T.PerspectiveCamera(70,1,.035,80);
const stage=$('stage'),canvas=$('gl'),V=(a,b,c)=>new T.Vector3(a,b,c);
const plaster=0xf6f0e6,white=0xfffbf2,cream=0xeee6d6,gold=0xb68a51,ink=0x35393a,deep=0x514139,glass=0xb1cccf,slate=0x465450,wood=0x976143,taupe=0xb3a18a,teal=0x677d74,stone=0xd4cec0;
const parts={},mats={},solids=[],shelves=[],geo={},dynamic=[];
let layer='shell',activeMat='plain',sub=null;
function texture(size,paint){
 let c=document.createElement('canvas');c.width=c.height=size;paint(c.getContext('2d'),size);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
}
const parquet=texture(1024,(ctx,S)=>{
 ctx.fillStyle='#9d7453';ctx.fillRect(0,0,S,S);ctx.translate(S/2,S/2);ctx.rotate(PI/4);
 let w=S/(Math.sqrt(2)*10),l=w*5;
 for(let j=-28;j<28;j++)for(let k=-4;k<=4;k++){
 for(let dir=0;dir<2;dir++){
  ctx.save();ctx.translate(j*w+2*k*l,j*w);if(dir){ctx.translate(l+w,w-l);ctx.rotate(PI/2)}
  let hue=25+rnd()*4,L=49+rnd()*8;
  ctx.fillStyle='hsl('+hue+',30%,'+L+'%)';ctx.fillRect(.7,.7,l-1.4,w-1.4)
  for(let h=0;h<90;h++){ctx.fillStyle=rnd()>.5?'rgba(85,44,20,.056)':'rgba(255,245,204,.08)';ctx.fillRect(rnd()*l*.6,rnd()*(w-1),rnd()*.37*l,.4+rnd()*1.6)}
  ctx.restore()
 }
 }
});
const tiles=texture(512,(ctx,s)=>{ctx.fillStyle='#e5e1d6';ctx.fillRect(0,0,s,s);for(let i=0;i<4;i++)for(let j=0;j<4;j++){ctx.strokeStyle='#c4bdae';ctx.lineWidth=1.25;ctx.strokeRect(i*128,j*128,128,128);ctx.fillStyle='#5c5c54';ctx.translate(i*128,j*128);ctx.rotate(PI/4);ctx.fillRect(-8,-8,16,16);ctx.setTransform(1,0,0,1,0,0)}})
const shade=texture(128,(c,s)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#ffffff82');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function material(name,props={}){mats[name]=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,...props})}
material('plain');material('metal',{metalness:.38,roughness:.36});material('glazing',{transparent:true,opacity:.055,roughness:.15,depthWrite:false,side:T.DoubleSide});
material('matte',{transparent:true,opacity:.43,roughness:.35,depthWrite:false,side:T.DoubleSide});
material('timber',{map:parquet});material('tile',{map:tiles});material('lamp',{emissive:0xffdd9a,emissiveIntensity:.56});
mats.shadow=new T.MeshBasicMaterial({map:shade,transparent:true,opacity:.51,vertexColors:true,depthWrite:false});
// Finishes in local coordinates
let savedSeed=seed
const grain=texture(512,(g,s)=>{
 g.fillStyle='#fcf6ef';g.fillRect(0,0,s,s)
 for(let j=0;j<1800;j++){let x=rnd()*s,y=rnd()*s;g.strokeStyle='rgba(63,33,23,'+(.04+rnd()*.21)+')';g.lineWidth=.25+rnd()*.85;g.beginPath();g.moveTo(x,y-210);g.bezierCurveTo(x-6,y-130,x+4,y-23,x,y+181);g.stroke()}
})
const weave=texture(256,(g,s)=>{
 g.fillStyle='#fffdfa';g.fillRect(0,0,s,s)
 for(let j=0;j<s;j+=3){g.fillStyle='rgba(71,45,33,'+(.02+rnd()*.12)+')';g.fillRect(j,0,1.5,s);g.fillRect(0,j,s,1.4)}
 for(let i=0;i<9000;i++){g.fillStyle=rnd()>.5?'#5734252a':'#ffffff80';g.fillRect(rnd()*s,rnd()*s,1.1,1.4)}
})
const veining=texture(512,(g,s)=>{
 g.fillStyle='#fffefd';g.fillRect(0,0,s,s)
 for(let j=0;j<19;j++){let a=rnd()*660-44;g.strokeStyle='rgba(104,83,58,'+(.018+rnd()*.052)+')';g.lineWidth=.8+rnd()*2.2;g.beginPath();g.moveTo(0,a);for(let x=2;x<514;x+=2){a+=2.95*(rnd()-.62);g.lineTo(x,a+9*Math.cos(x/41))}g.stroke()}
})
const botanical=texture(768,(g,s)=>{
 g.fillStyle='#ece5d8';g.fillRect(0,0,s,s)
 for(let i=0;i<14;i++){
 g.save();g.translate(50+620*rnd(),100+570*rnd());g.rotate((rnd()-.5)*2.8)
 g.strokeStyle='#655f4b';g.lineWidth=1.4;g.beginPath();g.moveTo(0,5);g.quadraticCurveTo(-34,97,22,206);g.stroke()
 for(let j=0;j<6;j++){g.save();g.translate(-11,58+21*j);g.rotate(j%2?.8:-1.02);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(24,-27,0,-78);g.quadraticCurveTo(-22,-47,0,0);g.fillStyle='#89857095';g.fill();g.stroke();g.beginPath();g.moveTo(0,0);g.lineTo(0,-71);g.stroke();g.restore()}
 for(let k=0;k<3;k++)for(let j=0;j<8;j++){g.rotate(PI/4+.038);g.beginPath();g.ellipse(0,22-k*7,16-k*4,24-7*k,.26,0,TAU);g.fillStyle=['#d7d1bd','#ded6c8','#bca993'][k];g.fill();g.stroke()}
 g.restore()}
})
seed=savedSeed
material('leafprint',{map:botanical});material('walnut',{map:grain,roughness:.56});material('woven',{map:weave,bumpMap:weave,bumpScale:.001,roughness:.98})
material('marble',{map:veining,roughness:.36});material('steel',{metalness:.29,roughness:.29})
material('brass',{roughness:.3,metalness:.32});material('screen',{metalness:.14,roughness:.23})
material('prism',{roughness:.23,metalness:.24,flatShading:true,emissive:0xffefcd,emissiveIntensity:.47})
mats.timber.roughness=.53
function porcelain(x,z,w,d,b){
 layer='built'
 const pts=[[.01,0],[.67,0],[.85,.01],[.99,.081],[1,.101],[.998,.117],[.94,.119],[.91,.108],[.875,.075],[.805,.047],[.653,.027],[.23,.018],[.001,.018]].map(q=>new T.Vector2(q[0],q[1]))
 let g=new T.LatheGeometry(pts,64);mesh(g,x,z,b,w*.5,d*.5,1,0xfefcf8)
 C(x,z,.05,b+.018,.008,0xb3a894,'metal')
}
function stems(x,z,b,s){
 let a0=seed
 C(x,z,.194*s,b,.028*s,0x897563);C(x,z,.187*s,b+.018*s,.247*s,0xe3d9c9)
 C(x,z,.177*s,b+.265*s,.007*s,deep)
 for(let i=0;i<9;i++){
 let a=i*2.4,r=(.056+rnd()*.184)*s,hh=(.49+rnd()*.395)*s
 let curve=new T.QuadraticBezierCurve3(V(0,.20*s,0),V(-.027*s,hh*.71,0),V(r,hh,0))
 mesh(new T.TubeGeometry(curve,8,.0031*s,5,false),x,z,b,1,1,1,0x6c6239,a)
 for(let j=2;j<10;j++){
  const q=curve.getPoint(j/10),ang=a+(j%2?1.25:-1.25),l=s*(.071+.068*rnd())
  mesh(ball,x+Math.cos(a)*q.x+Math.cos(ang)*l*.42,z-Math.sin(a)*q.x-Math.sin(ang)*l*.42,b+q.y+.015*s,l*1.34,.068*s,.012*s,[0x577457,0x9daa6c,0x809762,0x4e6d4b][j%4],ang+.24*Math.sin(j*i),'plain',.85+.52*Math.cos(3*i+j),.34+.45*Math.sin(i+j))
 }
 }
 seed=a0
}
function fineLamp(x,z,S){
 layer='lighting'
 const ring=(h,r,t,col=gold)=>mesh(new T.TorusGeometry(r,t,8,64),x,z,h,1,1,1,col,0,'brass',PI/2)
 for(let j=0;j<6;j++)ring(2.663+j*.004,(.28+j*.049)*S,.008,white)
 for(let i=0;i<48;i++){const a=i*TAU/48;O(x+.426*S*Math.cos(a),z+.426*S*Math.sin(a),.043*S,.04*S,2.66,.034,white)}
 const jewel=new T.OctahedronGeometry(1)
 for(let j=0;j<3;j++){
 let h=2.296-j*.094,r=(.423-j*.119)*S,n=36-10*j
 ring(h,r,.009);ring(h+.026,r,.004)
 for(let i=0;i<n;i++){
 let a=TAU*i/n,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r,l=.056+.024*Math.cos(6*a)
 C(u,v,.005,h-.047,.071,gold)
 mesh(jewel,u,v,h-l-.026,.031,.031,l,0xece4d3,a,'prism')
 if(i%4===0)O(x+Math.cos(a)*r*.85,z+Math.sin(a)*r*.85,.049,.049,h+.029,.085,white,0,'lamp')
 if(i%3===0)B(x+Math.cos(a)*r/2,z+Math.sin(a)*r/2,r,.009,h,.009,gold,-a,'brass')
 }}
 C(x,z,.017,2.021,.66,gold,'brass');mesh(jewel,x,z,2.013,.045,.045,.085,white,0,'prism')
}

const temp=new T.Object3D(),v0=new T.Vector3(),nm=new T.Matrix3(),color=new T.Color();
const bakedGroups=new Set(["cab5_caseH|ashwood", "cab5_caseH|metal", "cab5_caseH|lacquer", "cab5_doorH|metal", "cab5_doorH|lacquer", "cab5_doorH|brass", "cab5_doorH|plain", "cab6_caseL|ashwood", "cab6_caseL|leather", "cab6_caseL|metal", "cab6_caseL|lacquer", "cab6_caseH|ashwood", "cab6_caseH|lacquer", "cab6_doorL|lacquer", "cab6_doorL|metal", "cab6_doorH|lacquer", "cab6_doorH|metal", "cab4_caseL|lacquer", "cab4_caseL|metal", "cab4_caseL|leather", "cab4_caseH|lacquer", "cab4_caseH|plain", "cab4_caseH|leather", "cab4_doorL|lacquer", "cab4_doorH|lacquer", "cab12_caseL|lacquer", "cab12_caseL|marble", "cab12_caseL|plain", "cab12_caseH|lacquer", "cab12_caseH|marble", "cab12_caseH|plain", "cab12_doorL|lacquer", "cab12_doorH|lacquer", "cab13_caseL|lacquer", "cab13_caseL|ashwood", "cab13_caseL|plain", "cab13_doorL|ashwood", "cab2_caseL|lacquer", "cab2_caseL|leather", "cab2_caseH|lacquer", "cab2_caseH|plain", "cab2_doorL|lacquer", "cab2_doorH|lacquer", "cab3_caseL|lacquer", "cab3_caseL|metal", "cab3_caseH|lacquer", "cab3_caseH|plain", "cab3_doorL|lacquer", "cab3_doorH|lacquer", "cab1_caseL|lacquer", "cab1_caseL|leather", "cab1_caseL|plain", "cab1_doorL|lacquer", "cab1_caseH|lacquer", "cab1_doorH|lacquer", "cab1_doorH|brass", "cab11_caseL|lacquer", "cab11_caseH|lacquer", "cab11_doorL|lacquer", "cab11_doorH|lacquer", "cab14_caseL|lacquer", "cab14_caseL|leather", "cab14_caseL|marble", "cab14_caseL|ashwood", "cab14_caseL|plain", "cab14_caseH|lacquer", "cab14_caseH|marble", "cab14_caseH|plain", "cab14_caseH|ashwood", "cab14_doorL|lacquer", "cab14_doorL|ashwood", "cab14_doorH|lacquer", "cab14_doorH|ashwood", "cab0_caseL|lacquer", "cab0_caseL|metal", "cab0_caseL|marble", "cab0_doorL|ashwood", "cab0_caseH|lacquer", "cab0_doorH|lacquer", "cab15_caseL|lacquer", "cab15_caseH|lacquer", "cab15_doorH|lacquer", "cab15_doorL|lacquer", "cab16_caseL|lacquer", "cab16_caseL|leather", "cab16_caseL|marble", "cab16_caseL|plain", "cab16_doorL|lacquer", "cab9_caseL|lacquer", "cab9_caseL|leather", "cab9_caseL|brass", "cab9_caseH|lacquer", "cab9_doorL|lacquer", "cab9_doorH|lacquer", "cab10_caseL|lacquer", "cab10_caseL|plain", "cab10_doorL|lacquer", "cab10_caseH|plain", "cab7_caseL|lacquer", "cab7_caseL|marble", "cab7_caseH|lacquer", "cab7_doorL|lacquer", "cab7_doorH|lacquer", "cab8_caseL|lacquer", "cab8_caseH|lacquer", "cab8_doorL|lacquer", "cab8_doorH|lacquer", "trim|ornament", "cab1_caseH|ornament", "ceiling|ornament", "sofa|woven", "furniture|woven", "furniture|plain", "furniture|walnut", "furniture|metal", "furniture|brass", "furniture|glazing"]);
function mesh(g,x,z,h,w,d,y,col,rot=0,mat=activeMat,rx=0,rz=0){
 if(mat==='plain'){
 if(col===gold)mat='brass'
 else if((col===deep||col===0x997450||col===0xd9ad7f||col===0x946947||col===0x654c3d)&&g!==ball)mat='walnut'
 else if((layer==='fridgeHigh'||layer==='fridgeLow')&&col===0xa8adaa)mat='steel'
 else if(layer==='sofa'||layer==='furniture'&&g!==unit&&g!==cyl&&g!==ball&&h<1.1)mat='woven'
 else if(layer==='built'&&col===white&&h>.78&&h<.98&&y<.06)mat='marble'
}
const key=layer+'|'+mat;if(bakedGroups.has(key))return;const b=parts[key]??={p:[],n:[],c:[],uv:[],idx:[]};
 temp.position.set(x,h,z);temp.rotation.set(rx,rot,rz,'YXZ');temp.scale.set(w,y,d);temp.updateMatrix();nm.getNormalMatrix(temp.matrix);color.set(col);
 const {position:P,normal:N,uv:U}=g.attributes,f=b.p.length/3;
 for(let i=0;i<P.count;i++){
  v0.fromBufferAttribute(P,i).applyMatrix4(temp.matrix);b.p.push(v0.x,v0.y,v0.z);
  if(mat==='timber'||mat==='tile'){let q=mat==='tile'?1.1:1.48;b.uv.push(v0.x/q,v0.z/q)}
  else if(['walnut','woven','marble','steel','ashwood','leather','flutedGlass'].includes(mat)){
 let f=mat==='flutedGlass'?.388:mat==='leather'?.32:mat==='ashwood'?.82:mat==='woven'?.37:mat==='walnut'?.93:1.15
 v0.fromBufferAttribute(N,i).applyNormalMatrix(nm)
 let p=b.p.length,wx=b.p[p-3],wy=b.p[p-2],wz=b.p[p-1]
 if(Math.abs(v0.y)>.65)b.uv.push(wz/f,wx/f)
 else b.uv.push((Math.abs(v0.x)>.65?wz:wx)/f,wy/f)
}
else if(U)b.uv.push(U.getX(i),U.getY(i));else b.uv.push(0,0);
  v0.fromBufferAttribute(N,i).applyNormalMatrix(nm);b.n.push(v0.x,v0.y,v0.z);b.c.push(color.r,color.g,color.b);
 }
 if(g.index){for(let i of g.index.array)b.idx.push(f+i)}else for(let i=0;i<P.count;i++)b.idx.push(f+i)
}
const unit=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,28),ball=new T.SphereGeometry(.5,16,10);
function B(x,z,w,d,h,y,col,rot=0,m){if(w>0&&d>0&&y>0)mesh(unit,x,z,h+y/2,w,d,y,col,rot,m)}
function C(x,z,w,h,y,col,m){mesh(cyl,x,z,h+y/2,w,w,y,col,0,m)}
function O(x,z,w,d,h,y,col,r=0,m){mesh(ball,x,z,h,w,d,y,col,r,m)}
function R(x,z,w,d,h,y,col,r=.04,rot=0){
 r=Math.min(r,w/2-.001,d/2-.001,y/2-.001);let k=[w,d,y,r].join(':')
 if(!geo[k]){let g=new T.BoxGeometry(w,y,d,6,5,6),P=g.attributes.position,N=g.attributes.normal,inner=V(w/2-r,y/2-r,d/2-r),min=inner.clone().negate();
 for(let i=0;i<P.count;i++){let a=v0.fromBufferAttribute(P,i);for(let key of ['x','y','z']){let v=inner[key]+r;if(Math.abs(a[key])>v*.44&&Math.abs(a[key])<v*.9999)a[key]=Math.sign(a[key])*(v-r*.56)}
 let b=a.clone().clamp(min,inner),n=a.sub(b).normalize();N.setXYZ(i,n.x,n.y,n.z);b.addScaledVector(n,r);P.setXYZ(i,b.x,b.y,b.z)}geo[k]=g}
 mesh(geo[k],x,z,h+y/2,1,1,1,col,rot)
}
function soft(x,z,w,d,h=.009){mesh(geo.p??=new T.PlaneGeometry(),x,z,h,w,1,d,0x4f3729,0,'shadow',-PI/2)}
function bake(){
 for(let [key,b] of Object.entries(parts)){
 let [name,m]=key.split('|'),g=new T.BufferGeometry();for(let [k,a,n] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(k,ArrayBuffer.isView(a)?new T.BufferAttribute(a,n):new T.Float32BufferAttribute(a,n));g.setIndex(ArrayBuffer.isView(b.idx)?new T.BufferAttribute(b.idx,1):b.idx);
 let obj=new T.Mesh(g,mats[m]);
 if(key==='furniture|glazing'){obj.material=mats.glazing.clone();obj.material.opacity=.28}
 obj.name=key;obj.receiveShadow=true;obj.castShadow=!['glazing','shadow','matte','crystal','clearDoor','smokeGlass','flutedGlass','pendantIce','candleClear'].includes(m)&&name!=='floor';
 (shelves[name]??=[]).push(obj);scene.add(obj);delete parts[key]
 }}
const H=2.70,cut=1.08;
function floor(x,z,X,Z,til=false){
 layer='floor';B((x+X)/2,(z+Z)/2,X-x,Z-z,-.235,.205,0xaba699);
 B((x+X)/2,(z+Z)/2,X-x,Z-z,-.03,.03,0xffffff,0,til?'tile':'timber');
 layer='ceiling';B((x+X)/2,(z+Z)/2,X-x,Z-z,H,.05,white)
}
floor(0,.73,3.07,4);floor(3.07,0,5,4,true);floor(5,0,7.84,4);floor(7.84,0,10.1,5.18,true);
floor(0,4,7.84,6.8);floor(7.84,5.18,9.32,6.8);floor(0,6.8,3.16,8.5,true);floor(0,8.5,1.2,10.39,true);
floor(3.16,6.8,9.32,7.01);floor(3.16,7.01,10.52,8.5);floor(1.2,8.5,9.1,13.03);floor(9.1,8.5,10.52,13.03);floor(10.52,7.53,12.53,13.03);floor(4.16,13.03,12.53,14.295)
function wall(a,b,k,axis=0,t=.14,lo=0,hi=H,col=plaster){
 if(b<=a)return
 let p=(a+b)/2,l=b-a;
 function piece(bottom,top,style,c,width=t){
 if(top-bottom<=.0001)return;
 layer=style;B(axis?k:p,axis?p:k,axis?width:l,axis?l:width,bottom,top-bottom,c)}
 piece(lo,Math.min(hi,cut),'shell',col);
 piece(Math.max(lo,cut),hi,'high',col);
 if(lo<=cut&&hi>cut)piece(cut,cut+.015,'tops',0x605c50,t+.003)
 if(lo===0){solids.push(axis?[k-t/2,a,k+t/2,b]:[a,k-t/2,b,k+t/2]);
 piece(.01,.11,'shell',white,t+.036);piece(.11,.14,'shell',cream,t+.045);
 layer='shell';soft(axis?k:p,axis?p:k,axis?.62:l*1.45,axis?l*1.45:.62)}
 if(hi===H){piece(H-.125,H-.076,'high',cream,t+.075);piece(H-.077,H,'high',white,t+.12)}
}
function edge(a,b,k,axis=0,t=.14,holes=[]){
 let last=a
 for(let [l,r,type='door',sill=0,top=2.29] of holes){
  wall(last,l,k,axis,t);last=r;
  if(sill>0)wall(l,r,k,axis,t,0,sill)
  wall(l,r,k,axis,t,top,H)
  let len=r-l,mid=(l+r)/2;
  function bar(p,w,h,y,c,dep=.065,mat='plain',off=0){
    let X=axis?k+off:p,Z=axis?p:k+off;
    function part(lay,bt,tt){if(tt<=bt)return;layer=lay;B(X,Z,axis?dep:w,axis?w:dep,bt,tt-bt,c,0,mat)}
    part('shell',h,Math.min(h+y,cut));part('high',Math.max(h,cut),h+y)
  }
  if(type==='arch'){
   layer='high';for(let side of [0,1]){let sh=new T.Shape(),w=.38;
    sh.moveTo(0,0);sh.lineTo(0,-w);sh.quadraticCurveTo(0,0,side?-w:w,0);sh.lineTo(0,0);
    mesh(new T.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false}),side?r:l,k-t/2,top,1,1,1,plaster)
   }continue
  }
  const isWin=type==='win',isGlass=type==='slide'||type==='kitchen',col=isWin?ink:white
  for(let p of [l+.024,r-.024])bar(p,.048,sill,top-sill,col,isWin?.09:t+.04)
  bar(mid,len,top-.052,.052,col,isWin?.09:t+.04)
  if(isWin||isGlass){
   bar(mid,len,sill,.055,col,.12)
   if(isWin){let n=len>2.2?3:2;
    for(let i=1;i<n;i++)bar(l+i*len/n,.054,sill,top-sill,col)
    if(sill<.8&&!(k===14.175&&l===5.27))bar(mid,len,.81,.038,col)
    bar(mid,len-.06,sill+.04,top-sill-.1,glass,.012,'glazing')
    if(sill>.04)bar(mid,len,sill-.03,.04,white,t+.09)
   }else{
    let count=type==='kitchen'?4:2,pw=len/count
    for(let i=0;i<count;i++){
     let p=type==='kitchen'?(i<2?l+pw/2+(i*.16):r-pw/2-(i-2)*.16):l+pw*.5+i*.24,ofs=(i%2)*.048-.024
     for(let s of [-1,1])bar(p+s*pw*.48,.035,.02,top-.064,col,.035,'plain',ofs)
     bar(p,pw-.04,.06,top-.11,glass,.007,type==='kitchen'?'matte':'glazing',ofs)
     if(type==='kitchen'){for(let h of [.32,1.21,1.88])bar(p,pw,.015+h,.035,col,.032,'plain',ofs);bar(p,pw,.03,.31,cream,.035,'plain',ofs)}
    }
   }
  }else if(type==='entry'){bar(mid,len-.065,.008,top-.06,deep,.075);bar(l+.18,.034,.89,.45,gold,.17)}
 }
 wall(last,b,k,axis,t)
}
const W=(l,r,s=.94,h=2.45)=>[l,r,'win',s,h],D=(l,r)=>[l,r];
edge(0,3.2,.85,0,.24,[W(.92,2.39)]);edge(.73,10.39,.12,1,.24,[W(4.61,6.15),W(7.28,8.1,1.18),W(8.74,9.47,1.18)]);
edge(0,.97,3.13,1,.12);edge(3.07,10.1,.12,0,.24,[W(3.76,5.06,1.2),W(5.5,7.25,.25,2.56),W(7.99,9.36,.97)]);
edge(0,5.18,9.98,1,.24);edge(9.08,10.1,5.06,0,.24);
edge(5,7.1,9.2,1,.24,[[5.37,6.56,'entry',0,2.3]]);
edge(9.08,10.52,6.89,0,.24);edge(6.77,7.77,10.4,1,.24);edge(10.28,12.53,7.65,0,.24);
edge(7.53,13.48,12.41,1,.24);edge(13.47,14.295,12.47,1,.12,[W(13.51,14.06,.18)]);
edge(4.16,12.53,14.175,0,.24,[W(5.27,8.23,.11,2.36),W(9.25,11.22,.11,2.36)]);
edge(13,14.295,4.28,1,.24,[W(13.12,13.94,.3)]);
edge(1.2,4.4,12.91,0,.24,[W(1.95,3.92,.51,2.44)]);edge(10.15,13.03,1.29,1,.18);edge(0,1.24,10.27,0,.24);
edge(.83,5.83,3.14,1,.13,[D(2.87,3.75)]);edge(0,3.16,3.91,0,.12);
edge(.18,3.99,4.88,1,.24);edge(3.14,4.95,2.73,0,.12,[D(3.32,4.07)]);
edge(.24,5,7.84,1,.12,[[.9,4.23,'kitchen',0,2.36]]);
edge(7.78,9.85,5,0,.12);
edge(3.08,4.94,5.77,0,.12);edge(5.55,12.46,4.96,1,.14,[D(7.02,8.31)]);
edge(.15,2.39,6.88,0,.12,[D(1.21,2.13)]);wall(2.39,2.99,6.88,0,.12,0,1.035);wall(2.99,3.21,6.88,0,.12);edge(6.82,8.51,3.16,1,.12);edge(1.18,3.22,8.46,0,.12);edge(8.4,10.15,1.29,1,.18);
edge(6.91,12.42,9.15,1,.13,[D(7.1,7.97)]);
edge(4.37,9.19,12.325,0,.22,[[5.7,8.8,'arch',0,2.44]]);
edge(9.08,12.42,12.33,0,.15,[[9.72,11.48,'slide',0,2.33]]);


function cabinet(x,z,w,d,dir='S',height=2.49,col=cream,base=0,type='panel'){
 const side=dir==='W'||dir==='E',s=dir==='S'||dir==='E'?1:-1,L=side?d:w,F=side?w:d,n=Math.max(1,Math.round(L/.46)),pw=L/n;
 function piece(u,l,v,t,b,h,c){
  let X=side?x+s*v:x+u,Z=side?z+u:z+s*v
  if(b<cut){layer='built';B(X,Z,side?t:l,side?l:t,b,Math.min(h,cut-b),c)}
  if(b+h>cut){layer='joinery';B(X,Z,side?t:l,side?l:t,Math.max(cut,b),b+h-Math.max(cut,b),c)}
 }
 piece(0,L,0,F-.02,base+.02,height-.02,col)
 if(!base){solids.push([x-w/2,z-d/2,x+w/2,z+d/2]);layer='built';soft(x,z,w+.63,d+.53)}
 for(let i=0;i<n;i++){
 let u=-L/2+pw*(i+.5),b=base+.08,h=height-.11,fc=type==='glass'&&i>n/2-1?slate:col;
 piece(u,pw-.01,F/2,.024,b,h,fc);
 if(type==='panel'||type==='glass'&&fc===slate){
  let frame=fc===slate?ink:col===deep?0x654c3d:white;
  for(let q of [-1,1])piece(u+q*(pw/2-.048),.024,F/2+.016,.015,b+.05,h-.1,frame)
  for(let y of [b+.05,b+h-.07])piece(u,pw-.094,F/2+.016,.015,y,.024,frame)
 }
 const grip=height>1.2?b+.88:b+h*.72
 let gu=u+(i%2?-1:1)*(pw*.5-.058)
 if(height>1.2){piece(gu,.013,F/2+.055,.014,grip,.137,gold);for(let dy of [.01,.116])piece(gu,.016,F/2+.036,.036,grip+dy,.016,gold)}
 else {layer=grip>cut?'joinery':'built';O(side?x+s*(F/2+.047):x+gu,side?z+gu:z+s*(F/2+.047),.036,.036,grip,.036,gold)}
 if(type==='panel'){
 for(let q of [-1,1])piece(u+q*(pw/2-.068),.006,F/2+.014,.009,b+.068,h-.136,fc)
 for(let y of [b+.066,b+h-.071])piece(u,pw-.13,.014+F/2,.01,y,.006,fc)
 }
 }
 if(height<1.15&&base===0)piece(0,L+.03,0,F+.06,height,.04,white)
}
function frame(x,z,w,h,b,axis=0,c=white){
 function piece(u,l,y,yh){
 let X=axis?x:x+u,Z=axis?z+u:z;
 layer='trim';B(X,Z,axis?.026:l,axis?l:.026,y,yh,c)
 }
 for(let i of [-1,1])piece(i*w/2,.027,b,h)
 for(let i of [b,b+h])piece(0,w+.02,i,.024)
}
function lamp(x,z,h=2.04,d=.22){
 layer='lighting';C(x,z,.025,h,H-h,gold,'metal');C(x,z,.13,H-.055,.05,gold);
 O(x,z,d,d,h,d*1.13,0xfff0cd,0,'lamp');C(x,z,.079,h+d*.39,.062,gold,'metal')
}
function chandelier(x,z,S=1){return fineLamp(x,z,S);
 layer='lighting';C(x,z,1.02*S,H-.03,.035,cream);C(x,z,.91*S,H-.043,.02,white);C(x,z,.68*S,H-.060,.02,plaster);C(x,z,.21,H-.093,.06,gold,'metal');
 C(x,z,.024,2.24,.38,gold);C(x,z,.12,2.2,.086,gold)
 for(let i=0;i<10;i++){let a=i*TAU/10,q=.43*S;
 B(x+Math.cos(a)*q/2,z-Math.sin(a)*q/2,q,.014,2.235,.019,gold,a,'metal');
 let X=x+Math.cos(a)*q,Z=z-Math.sin(a)*q;
 O(X,Z,.108,.108,2.24,.115,0xfff5df,0,'lamp');
 for(let j=-1;j<=1;j++){let h=.07+rnd()*.15;O(X+.062*j,Z,.047,.044,2.18-h*.45,h,0xf9eac8,0,'lamp')}
 }}
function taps(x,z){layer='built';C(x,z,.026,.9,.285,ink);B(x,z+.081,.025,.18,1.17,.026,ink);C(x,z+.155,.028,1.117,.073,ink)}
function basin(x,z,w=.57,d=.37,b=.9,c=0x979d98){
 layer='built';R(x,z,w,d,b,.039,c,.016);R(x,z,w-.096,d-.077,b+.034,.015,0xb7bcb7,.007);C(x,z,.065,b+.048,.008,slate)
}
function toilet(x,z){
 layer='built';soft(x,z,.85,1);R(x,z-.25,.42,.18,0,.73,white,.052);R(x,z,.38,.59,.03,.37,white,.116);
 O(x,z+.05,.419,.55,.41,.099,cream);O(x,z+.052,.405,.537,.448,.054,white)
}
function shower(x,z,w,d){
 layer='built';B(x,z,w,d,0,.049,stone);C(x,z-d*.38,.034,.05,1.01,gold);layer='joinery';C(x,z-d*.38,.026,1.05,1.08,gold);B(x,z-d*.27,.03,d*.27,2.1,.034,gold);C(x,z-d*.14,.25,2.075,.032,gold)
 for(let q of [-1,1])B(x+q*w*.488,z+d*.5,.025,.034,.03,2.14,ink);
 B(x,z+d/2,w,.026,.05,2.12,glass,0,'matte');B(x,z+d/2,w,.04,2.15,.035,ink)
}
function rail(x,z,l,axis=0){
 layer='trim';B(x,z,axis?.13:l,axis?l:.13,x===4.225?2.405:2.38,x===4.225?.295:.32,plaster); B(x,z,axis?.14:l-.14,axis?l-.14:.14,2.41,.074,ink)
}
const J={white:0xf5f1e9,pearl:0xedeae3,linen:0xb7997c,walnut:0x704e40,grey:0x988e86,green:0xb2c3ab,dark:0x242828,brass:0xb58c52};
const cabParts=[],cabGroups={},cabDoors=[],cabWalls=[];
const texturesSeed=seed;
const oakFinish=texture(512,(c,s)=>{
 c.fillStyle='#fffdf8';c.fillRect(0,0,s,s)
 for(let i=0;i<2100;i++){
  let u=rnd()*s, y=rnd()*s, a=1+rnd()*2
  c.strokeStyle='rgba(83,53,37,'+(.018+rnd()*.123)+')';c.lineWidth=.22+.95*rnd();c.beginPath();
  for(let j=0;j<=28;j++){let v=y-178+j*12,x=u+2*Math.sin(v*.019+u*.02)+a*Math.sin(v*.009+u*.033)+.7*Math.sin(v*.05);j?c.lineTo(x,v):c.moveTo(x,v)}
  c.stroke()
 }
});
const skinFinish=texture(256,(c,s)=>{
 c.fillStyle='#faf9f6';c.fillRect(0,0,s,s)
 for(let i=0;i<16000;i++){let x=rnd()*256,y=rnd()*256;c.fillStyle=rnd()<.55?'#35271d14':'#ffffffa1';c.fillRect(x,y,.65+rnd()*2,rnd()*2)}
});
const ribs=texture(512,(c,s)=>{
 for(let x=0;x<s;x++){let t=(x%16)/16,k=Math.floor(176+60*Math.sin(t*PI)+14*Math.cos(t*2*PI+.4));c.fillStyle='rgb('+[k,k,k].join(',')+')';c.fillRect(x,0,1,s)}
});
seed=texturesSeed;
material('ashwood',{map:oakFinish,bumpMap:oakFinish,bumpScale:.0006,roughness:.55});
material('leather',{map:skinFinish,bumpMap:skinFinish,bumpScale:.0015,roughness:.86});
material('lacquer',{roughness:.49,metalness:.014});
material('smokeGlass',{roughness:.17,metalness:.17,opacity:.83,transparent:true,depthWrite:false,side:T.FrontSide});
material('flutedGlass',{map:ribs,bumpMap:ribs,bumpScale:.009,roughness:.24,opacity:.54,transparent:true,depthWrite:false,side:T.FrontSide});
function makeCab(id,x,z,dir,W,D){
 const [ux,uz,vx,vz]=({S:[1,0,0,1],E:[0,-1,1,0],N:[-1,0,0,-1],W:[0,1,-1,0]})[dir],side=ux===0;
 const xy=(u,v)=>[x+(u-W/2)*ux+v*vx,z+(u-W/2)*uz+v*vz];
 const name=(y,isDoor)=>'cab'+id+'_'+(isDoor?'door':'case')+(y>=cut?'H':'L');
 const save=(y,door,action)=>{const was=layer;layer=name(y,door);action();layer=was};
 const ref={id,x,z,dir,W,D,parts:[],doors:[],solids:[]};cabParts.push(ref);(cabGroups[id]??=[]).push(ref);
 function part(u,v,y,w,d,h,col=J.pearl,mat='plain',door=false){
  if(![u,v,y,w,d,h,col].every(Number.isFinite)||!mats[mat])throw new Error('cabinet '+id+': '+[u,v,y,w,d,h,col,mat])
  if(Math.min(w,d,h)<.00001)return
  const [X,Z]=xy(u+w*.5,v+d*.5);let style=mat;
  if(mat==='plain'&&(col===J.white||col===J.pearl))style='lacquer';
  if(mat==='plain'&&(col===J.walnut||col===J.linen))style='ashwood';
  if(mat==='plain'&&col===J.grey)style='leather';
  ref.parts.push([u,v,y,w,d,h,style,door]);
  const block=(start,end)=>{if(end-start<.00001)return;save(start,door,()=>B(X,Z,side?d:w,side?w:d,start,end-start,col,0,style))};
  block(y,Math.min(y+h,cut));block(Math.max(y,cut),y+h);
 }
 function solid(u=0,v=0,w=W,d=D+.025){
  let [a,b]=xy(u,v),[c,e]=xy(u+w,v+d),bounds=[Math.min(a,c),Math.min(b,e),Math.max(a,c),Math.max(b,e)];
  ref.solids.push(bounds);
  if(id!==15){solids.push(bounds);cabWalls.push([id,...bounds]);}
 }
 function box(u,y,w,h,col=J.pearl,mat='plain',v=0,d=D){
  const t=.018;for(let l of [u,u+w-t])part(l,v,y,t,d,h,col,mat);
  for(let a of [y,y+h-t])part(u+t,v,a,w-2*t,d,t,col,mat);
  part(u+t,v+.001,y+t,w-2*t,.009,h-2*t,col,mat);
 }
 function shelf(u,y,w,col=J.pearl,mat='plain',d=D-.023,v=.01,t=.018){part(u,v,y,w,d,t,col,mat)}
 function rod(u,y,w,v=D*.5){
  let [X,Z]=xy(u+w*.5,v);
  save(y,false,()=>mesh(cyl,X,Z,y,.024,.024,w,0xbdb8ad,0,'metal',side?PI/2:0,side?0:PI/2))
  for(let i of [u,u+w-.016])part(i,v-.018,y-.018,.016,.036,.036,0xa29d96,'metal')
 }
 function knob(u,y,v=D+.02,col=J.brass){
  const [X,Z]=xy(u,v+.027),m=col===J.brass?'brass':'metal';
  part(u-.0065,v-.001,y-.0065,.013,.027,.013,col,m,true)
  save(y,true,()=>{O(X,Z,side?.028:.033,side?.033:.028,y,.033,col,0,m);let [a,b]=xy(u,v+.003);O(a,b,side?.008:.03,side?.03:.008,y,.03,col,0,m)})
 }
 function door(u,y,w,h,style='panel',col=J.white,handle='none',v=D,mat='plain',gripY){
  const glass=style==='smoke'||style==='flute',p=style==='panel',gap=.0015,trim=glass?(style==='smoke'?.019:.052):.048,
  left=u+gap,low=y+gap,l=w-2*gap,H=h-2*gap,face=v+.02;
  if(l<=0||H<=0)return;
  let trimCol=style==='smoke'?J.dark:col,trimMat=style==='smoke'?'metal':mat;
  ref.doors.push({u,y,w,h,style,handle,v});cabDoors.push([id,u,y,w,h,style]);
  const panel=(a,b,wi,he,f,t,co=trimCol,m=trimMat)=>part(a,f,b,wi,t,he,co,m,true)
  function surround(a,b,Wd,Ht,th,v1,dep,c,m){
   if(Wd<2*th||Ht<2*th)return;
   for(let U of [a,a+Wd-th])panel(U,b,th,Ht,v1,dep,c,m)
   for(let Y of [b,b+Ht-th])panel(a+th,Y,Wd-2*th,th,v1,dep,c,m)
  }
  if(glass||p&&l>trim*2&&H>trim*2){
   surround(left,low,l,H,trim,v,.02)
   const a=left+trim,b=low+trim,wi=l-2*trim,he=H-2*trim;
   if(glass)panel(a,b,wi,he,v+.008,.005,style==='smoke'?0x262a2d:0xc8d0cb,style==='smoke'?'smokeGlass':'flutedGlass')
   else panel(a,b,wi,he,v,.0135,col,mat);
   if(style!=='smoke'){
    surround(a-.004,b-.004,wi+.008,he+.008,.008,face-.004,.0065,trimCol,trimMat)
    surround(a+.004,b+.004,wi-.008,he-.008,.006,face-.0065,.004,trimCol,trimMat)
   }
  }else panel(left,low,l,H,v,.02,col,mat)
  if(handle==='none')return
  const mid=handle==='mid',right=handle==='right'||handle==='knobR',isKnob=mid||handle.startsWith('knob')
  const g=mid?u+w/2:u+(right?w-.043:.043);
  let a=gripY??(mid?y+h/2:clamp(1.04,y+(isKnob?.05:.105),y+h-(isKnob?.05:.105)));
  const c=style==='smoke'?J.dark:J.brass;
  if(isKnob){knob(g,a,face,c);return}
  const m=style==='smoke'?'metal':'brass';
  for(let L of [-1,1]){
   panel(g-.007,a+L*.069-.007,.014,.014,face,.035,c,m)
   const [X,Z]=xy(g,face+.007);
   save(a+L*.069,true,()=>O(X,Z,side?.016:.023,side?.023:.016,a+L*.069,.023,c,0,m));
  }
  const [A,Bz]=xy(g,face+.035)
  save(a,true,()=>{C(A,Bz,.012,a-.08,.16,c,m);for(let t of [-1,1]){O(A,Bz,.02,.02,a+t*.069,.025,c,0,m);O(A,Bz,.014,.014,a+t*.085,.015,c,0,m)}})
 }
 return {part,box,shelf,rod,door,solid,xy,knob,id,W,D}
}

// 电竞房 · 西侧吊柜与东侧衣柜。5、6 号的开向用现场 04、05 核对。
// 桌、椅、主机另走自购预览图层。
const graphite=0x232729,ebony=0x131a1d;
{
 // 主框 2786 × 885，底标高 1500，外包 2872 × 935，柜身深 295。
 const c=makeCab(5,.240,2.410,'E',2.872,.295);
 const wood=(u,v,y,w,d,h)=>c.part(u,v,y,w,d,h,J.linen,'ashwood');
 // 两端切角宽与深见图框 41。凸墙按柜体切角推拟，不作为桌墙现场净宽。
 for(const [x,z,w,d] of [[.24,3.531,.100,.319],[.24,.970,.195,.140]]){
  layer='shell';B(x+w/2,z+d/2,w,d,0,cut,plaster);
  B(x+w/2+.009,z+d/2,w+.018,d+.009,.008,.095,J.white);
  B(x+w/2+.011,z+d/2,w+.022,d+.012,.104,.021,J.white);
  layer='high';B(x+w/2,z+d/2,w,d,cut,H-cut,plaster);
  solids.push([x,z,x+w,z+d]);
 }
 for(const [u,w,mid] of [[.050,.796,1.812],[.846,.796,1.812],[1.642,.796,1.812],[2.438,.398,1.868]]){
  const left=u===.050,right=u===2.438;
  // 端柜在后侧避开墙垛，中柜为通深直板。
  const a=left?.265:0,b=right?.10:0,dep=left?.100:right?.195:0;
  const l=left?dep:0,r=right?dep:0;
  wood(u,l,1.50,.018,.295-l,.885);
  wood(u+w-.018,r,1.50,.018,.295-r,.885);
  wood(u+.018+a,0,1.50,w-.036-a-b,.009,.885);
  if(left||right){
   wood(left?u+.018:u+w-.018-b,dep,1.50,a+b,.009,.885);
   wood(left?u+a:u+w-b-.018,0,1.50,.018,dep,.885);
  }
  for(const [y,h] of [[1.5,.018],[mid,.018],[2.367,.018]]){
   wood(u+.018,dep+.009,y,w-.036,.286-dep,h);
   if(dep)wood(u+.018+a,.009,y,w-.036-a-b,dep,h);
  }
  // 下口与翻门上方灯槽
  for(const bottom of right?[true]:[true,false]){
   const y=bottom?1.494:mid-.006;
   c.part(u+.018,.244,y,w-.036,.015,.006,0xcdbf9b,'metal');
   c.part(u+.02,.246,y-.0004,w-.04,.011,.001,0xffedcc,'lamp');
  }
  if(!right)c.door(u,1.4995,.796,.327,'smoke',J.dark,'none');
 }
 for(let i=0;i<7;i++){
  const u=.05+i*.398, y=i===6?1.4995:1.8265;
  c.door(u,y,.398,2.4245-y,'flat',J.white);
  // 白色小花拉手，按实景成对布置。
  const t=u+((i%2===0&&i!==6)?.365:.033),k=y+.078;
  c.part(t-.006,.315,k-.006,.012,.018,.012,J.brass,'brass',true);
  c.part(t-.012,.332,k-.019,.024,.012,.038,J.white,'plain',true);
  c.part(t-.018,.333,k-.012,.036,.012,.024,J.white,'plain',true);
  c.part(t-.008,.344,k-.008,.016,.004,.016,0xe2d9c9,'plain',true);
 }
 c.part(0,.294,1.5,.050,.02,.935,J.white);
 c.part(2.836,.294,1.5,.036,.02,.935,J.white);
 c.part(.05,.275,2.385,2.786,.019,.05,J.white);
 c.solid(0,.195,2.872,.122);
 layer='trim';B(.391,2.410,.302,2.872,2.435,.265,plaster);
 // 保留原来的两组插座和墙上开关。
 for(let z of [1.337,3.207]){
  layer='built';B(.247,z,.014,.205,.872,.088,white);B(.255,z,.009,.083,.877,.078,z>3?ink:white);
  B(.248,z,.017,.267,.284,.083,plaster);
  for(let j of [-1,0,1])for(let k of [-1,1])B(.258,z+j*.084+k*.012,.004,.005,.31,.017,ink);
 }
}
{
 // 北次卧 6 号，靠窗白门，靠房门一侧为窄铝框灰玻。
 const c=makeCab(6,3.075,1.895,'W',1.850,.580);
 for(let k=0;k<2;k++){
  const u=.050+k*.900,v=k?.004:0;
  if(!k)c.box(u,.05,.9,2.335,J.linen,'ashwood',v,.58-v);
  else{
   c.part(u,v,.05,.018,.576,2.335,J.linen);
   c.part(u+.882,v,.05,.016,.576,2.335,J.linen);
   for(const y of [.05,2.367])c.part(u+.018,v,y,.864,.576,.018,J.linen);
   c.part(u+.018,v+.001,.068,.864,.009,2.299,J.linen);
  }
  c.part(u+.002,.505,0,.896,.018,.05,J.linen,'ashwood');
  c.part(u+.018,.010+v,.068,.864,.017,.074,J.linen,'ashwood');
  c.shelf(u+.018,k?1.949:1.932,.864,J.linen,'ashwood');
  if(!k)c.shelf(u+.018,.918,.864,J.linen,'ashwood');
  c.rod(u+.022,k?1.894:1.877,.856,.292);
 }
 // 玻璃门内两只 196 高抽屉及上方条灯。
 c.shelf(.968,.468,.864,J.linen,'ashwood');
 for(const y of [.070,.270]){
  c.part(1.018,.112,y,.764,.366,.016,J.grey,'leather');
  for(const t of [1.018,1.766])c.part(t,.112,y+.016,.016,.366,.148,J.grey,'leather');
  c.part(1.034,.112,y+.016,.732,.016,.148,J.grey,'leather');
  c.part(1.020,.478,y,.760,.018,.196,J.linen,'ashwood');
  c.part(1.362,.496,y+.139,.076,.014,.019,J.dark,'metal');
 }
 for(const u of [.969,1.824]){
  c.part(u,.516,.506,.006,.014,1.440,0x887359,'metal');
  c.part(u,.531,.507,.006,.004,1.438,0xffe2af,'lamp');
 }
 c.part(0,.574,0,.05,.024,2.435,J.white);
 // 门口一侧的饰面在照片中为雅致白，保持柜体内部的亚麻胡桃。
 c.part(1.848,.004,0,.002,.578,2.435,J.white);
 c.part(.05,.551,2.385,1.80,.020,.05,J.white);
 for(let i=0;i<4;i++){
  c.door(.05+i*.45,.010,.45,2.4145,i<2?'flat':'smoke',i<2?J.white:J.dark,'none');
 }
 // 两对白门、灰玻门的竖向拉手颜色与实拍相配。
 for(const t of [.50,1.40])for(const s of [-1,1]){
  const col=t<1?0xb09a71:J.dark;
  c.part(t+s*.009-.005,.600,.052,.010,.012,.932,col,'metal',true);
  c.part(t+s*.009-.005,.612,.942,.010,.007,.038,col,'metal',true);
 }
 c.solid();
 // 顶部出风格栅，按现场位置，长度随柜宽调整。
 layer='trim';B(2.753,1.906,.644,1.872,2.435,.265,plaster);
 B(2.429,1.891,.010,1.704,2.491,.124,ebony);
 for(let y of [2.515,2.548,2.581])B(2.421,1.891,.008,1.700,y,.006,0x343a3a);
 layer='lighting';for(let z of [1.48,2.43,3.38])C(1.443,z,.082,2.674,.026,ink);
}





























function station(z,num){
 let board=0x34383b,bright=num===1?0x5cb0b4:0x848cce;
 layer='desk'+num
 // 独立桌架 120 × 70 cm
 soft(.684,z,1.15,1.37)
 R(.65,z,.7,1.2,.718,.036,board,.012)
 B(.99,z,.02,1.167,.724,.013,0x505459)
 for(let j of [-1,1]){
  let p=z+j*.534
  R(.643,p,.611,.07,.026,.038,graphite,.01)
  for(let dx of [-.255,.255])C(.643+dx,p,.047,0,.03,ink)
  B(.581,p,.089,.073,.058,.425,graphite)
  B(.581,p,.074,.06,.48,.222,ink);B(.638,p,.51,.072,.679,.039,graphite)
 }
 B(.581,z,.084,1.012,.627,.083,graphite)
 // 显示器、键鼠与独立机箱
 const delta=num===1?-.439:.439
 let m=z-delta*.19
 B(.501,m,.187,.269,.756,.018,ebony);B(.435,m,.044,.062,.763,.294,graphite)
 R(.52,m,.054,.627,.889,.375,ebony,.021);B(.549,m,.006,.603,.91,.341,num===1?0x234049:0x2f364e)
 for(let i=0;i<7;i++)B(.556,m+.122-.04*i,.006,.039,.916,.036+.014*i,0x415c65)
 B(.553,m,.009,.056,.895,.004,bright)
 R(.817,m,.306,.785,.755,.006,0x1d2226,.002)
 R(.814,m+.059,.134,.371,.762,.021,ink,.01)
 for(let j=0;j<5;j++)for(let i=0;i<14;i++)B(.772+.022*j,m+.214-.024*i,.017,.019,.784,.006,j===4?bright:0x63686a)
 O(.823,m-.233,.096,.058,.78,.043,graphite)
 R(.56,z+delta,.423,.2,.755,.433,ebony,.016)
 B(.559,z+delta-Math.sign(delta)*.102,.383,.006,.783,.356,0x354048)
 for(let i=0;i<3;i++){
  mesh(cyl,.775,z+delta,.835+i*.132,.107,.107,.01,bright,0,'plain',0,PI/2)
  mesh(cyl,.781,z+delta,.835+i*.132,.086,.086,.01,graphite,0,'plain',0,PI/2)
 }
 layer='seat'+num
 let x=1.352
 soft(x,m,1.07,1.044);C(x,m,.063,.068,.396,graphite)
 for(let i=0;i<5;i++){
  let a=i*TAU/5,t=Math.cos(a),u=-Math.sin(a)
  B(x+t*.148,m+u*.148,.301,.041,.076,.038,ink,a)
  O(x+t*.292,m+u*.292,.079,.069,.041,.082,graphite)
 }
 R(x,m,.503,.518,.415,.106,graphite,.047)
 R(x-.022,m,.448,.403,.502,.048,0x4c5155,.02)
 R(x+.221,m,.139,.501,.49,.627,graphite,.061)
 R(x+.20,m,.151,.389,1.02,.262,graphite,.063)
 R(x+.134,m,.093,.31,1.104,.128,0x555f61,.042)
 R(x+.131,m,.082,.374,.582,.206,0x484f54,.033)
 for(let j of [-1,1]){
  B(x+.149,m+j*.214,.027,.021,.628,.421,bright)
  B(x,m+j*.277,.048,.051,.446,.217,graphite);R(x-.04,m+j*.277,.253,.071,.659,.041,ink,.014)
 }
}
station(1.717,1);station(2.924,2)
layer='built'
// 图框 50–62，衣帽间。A 东，B 北，C 西窗，D 南。按原模型完成面定位，门片的净缝由 makeCab 扣除。
{
 const backX=.242, backZ=4.006
 const east=makeCab(4,3.052,backZ+.95,'W',1.8,.58)
 const north=makeCab(4,backX+1.105,backZ,'S',2.21,.58)
 const desk=makeCab(4,backX,backZ+1.35,'E',2.7,.48)
 const south=makeCab(4,backX+.494,backZ+2.74,'N',.988,.37)
 const toe=(c,u,w,d)=>c.part(u,d-.067,.001,w,.018,.049,J.pearl)
 const bay=(c,u,w,d=.58)=>{
  c.box(u,.05,w,2.31);toe(c,u,w,d)
 }
 function pair(c,u,w,base,top,style='panel'){
  for(let i=0;i<2;i++)c.door(u+i*w/2,base,w/2,top-base,style,J.white,i?'left':'right')
 }
 function upper(c,u,w,side){
  c.door(u,1.833,w,.567,'panel',J.white,side==='right'?'knobR':'knobL',.58,'plain',1.893)
 }
 function drawer(c,u,y,w,h,d=.58,dep=.416){
  const v=d-dep, base=Math.max(.073,y+.033)
  c.part(u+.021,v,base,w-.042,dep,.013,J.grey,'leather')
  for(let i of [u+.021,u+w-.035])c.part(i,v,base+.013,.014,dep,h-.082,J.grey,'leather')
  for(let i of [v,d-.014])c.part(u+.035,i,base+.013,w-.070,.014,h-.082,J.grey,'leather')
  c.door(u,y,w,h,'panel',J.white,'mid',d,'plain',y+h*.5)
 }
 function cornice(c,w,d,y=2.41){

  c.part(0,.003,y,w,d-.009,H-y,plaster)
  c.part(0,d-.006,y,w,.022,H-y,cream)
  for(let p=.009;p<w-.012;p+=.038)c.part(p,d+.016,y+.008,.026,.007,H-y-.071,J.white)
  c.part(0,d-.001,H-.076,w,.035,.025,J.white)
  c.part(0,d+.019,y,w,.012,.014,J.white)
 }
 // A 面，1000 转角长挂区与 800 短挂区。柜内左装穿衣镜为收起状态。
 east.solid()
 for(const [u,w] of [[0,1],[1,.8]]){
  bay(east,u,w);east.shelf(u+.018,1.824,w-.036);east.rod(u+.018,1.751,w-.036)
 }
 east.shelf(1.018,.408,.764)
 east.part(1.018,.073,.526,.018,.416,1.03,0xa7a49a,'metal')
 east.part(1.036,.087,.54,.003,.388,1.0,0xb3c4c4,'metal')
 east.part(0,.58,.01,.599,.02,2.395,J.white)
 east.part(1.8,.002,.008,.018,.599,2.397,J.white)
 east.part(0,.512,2.36,1.799,.068,.05,J.white)
 east.door(.600,.01,.400,1.823,'panel',J.white,'right')
 pair(east,1,.8,.01,1.833)
 for(let j=0;j<3;j++)upper(east,.6+j*.4,.4,j===2?'left':'right')
 cornice(east,1.818,.58)
 // B 面。左窄塔下柜内缩 70，上柜下方双抽。中间挂衣，右端长虹玻璃对开门。
 north.solid()
 north.box(.12,.05,.38,.75)
 toe(north,.12,.38,.58)
 north.part(0,.578,.001,.12,.022,.797,J.white)
 north.door(.12,.01,.38,.577,'panel',J.white,'right')
 drawer(north,.12,.587,.38,.213)
 north.box(.05,.82,.45,1.54)
 north.part(0,.578,.82,.05,.022,1.586,J.white)
 north.part(2.17,.578,0,.04,.022,2.407,J.white)
 for(let y of [1.211,1.556,1.962])north.shelf(.068,y,.414)
 for(let i=0;i<2;i++)drawer(north,.05,.822+.2*i,.45,.2)
 north.door(.05,1.222,.45,1.178,'panel',J.white,'knobR',.58,'plain',1.286)
 for(const u of [.50,1.335]){
  bay(north,u,.835);north.shelf(u+.018,1.824,.799)
  upper(north,u,.4175,'right');upper(north,u+.4175,.4175,'left')
 }
 north.rod(.518,1.751,.799)
 north.shelf(.518,.418,.799)
 pair(north,.50,.835,.01,1.833)
 for(const y of [.458,.908,1.357]){
  north.shelf(1.353,y,.799,J.pearl,'plain',.552)
  north.part(1.371,.517,y-.003,.763,.01,.003,0xffefcf,'lamp')
 }
 north.part(1.37,.517,1.821,.765,.010,.003,0xffefcf,'lamp')
 for(let j=0;j<2;j++)drawer(north,1.335,.01+.229*j,.835,.229)
 pair(north,1.335,.835,.468,1.833,'flute')
 north.part(0,.513,2.36,2.21,.067,.05,J.white)
 cornice(north,2.21,.58)
 // C 面，通长 2700 台板，1650 三抽悬挂，台面顶标高 820，台下净高 600。
 desk.solid(0,0,2.7,.5)
 desk.part(0,0,.8,2.7,.5,.02,J.white)
 desk.box(.43,.6,1.65,.20)
 for(let i=0;i<2;i++)desk.part(.971+.55*i,.010,.618,.018,.47,.164,J.pearl)
 for(let i=0;i<3;i++)drawer(desk,.43+.55*i,.60,.55,.20,.48,.366)
 // 西窗竖纹楣板，窗洞尺寸遵循原建筑模型。
 desk.part(0,0,2.45,2.7,.091,.176,cream)
 for(let i=.011;i<2.685;i+=.038)desk.part(i,.091,2.45,.025,.009,.167,J.white)
 desk.part(0,.087,2.443,2.7,.019,.017,J.white)
 // D 面，靠主卫。原模型没有图框 50 右端墙垛退台，延用直墙定位，保留分柜、宽度及进深。
 south.solid()
 bay(south,.018,.47,.37)
 for(let y of [.461,.900,1.338,1.824])south.shelf(.036,y,.434)
 south.part(0,.001,.009,.018,.388,2.403,J.white)
 south.door(.018,.01,.47,1.823,'panel',J.white,'right')
 south.door(.018,1.833,.47,.567,'panel',J.white,'knobR',.37,'plain',1.9)
 south.box(.488,.05,.38,.75);toe(south,.488,.38,.37)
 south.part(.868,.368,.001,.12,.022,.797,J.white)
 south.door(.488,.01,.38,.577,'panel',J.white,'left')
 drawer(south,.488,.587,.38,.213,.37,.31)
 // 图框 61 的 L 形搁板，靠墙角留缺口，分段成形。
 south.part(.488,.0,.82,.018,.37,1.54,J.pearl)
 south.part(.920,.106,.82,.018,.264,1.54,J.pearl)
 south.part(.506,0,.82,.314,.009,1.54,J.pearl)
 south.part(.82,0,.82,.018,.106,1.54,J.pearl)
 south.part(.838,.097,.82,.1,.009,1.54,J.pearl)
 for(let y of [.82,1.188,1.556,1.949,2.342]){
  south.part(.506,.009,y,.314,.097,.018,J.pearl)
  south.part(.506,.106,y,.414,.264,.018,J.pearl)
 }
 south.part(.938,.37,.82,.05,.02,1.592,J.white)
 south.door(.488,1.564,.45,.844,'panel',J.white,'knobL',.37,'plain',1.625)
 south.part(0,.304,2.36,.988,.066,.055,J.white)
 cornice(south,.988,.37,2.415)
 
}



cabinet(4.527,3.253,.565,.95,'W',.83,0x99a591)
layer='joinery';B(3.096,7.683,.01,1.443,1.173,1.524,white,0,'leafprint')
for(let [x,w] of [[2.26,.259],[3.045,.11]]){
 B(x,6.946,w,.011,1.184,1.512,white,0,'leafprint')
 B(x,6.951,w,.023,1.122,.062,cream)
 for(let xx=x-w/2+.031;xx<x+w/2;xx+=.064)O(xx,6.966,.029,.017,1.154,.029,white)
}
for(let i=0;i<18;i++)B(3.092,6.99+.08*i,.016,.078,.84,.334,0xd0c3b5)
for(let i=0;i<11;i++)B(2.18+.087*i,6.949,.085,.014,.119,(i>=3&&i<=9?.91:1.003),0xd0c3b5)
porcelain(4.464,3.25,.373,.57,.871)
toilet(4.37,2.26);shower(3.99,1.31,1.51,1.05);
// 主卫玻璃砖：保留洞口上下的实体墙，错缝砌筑
const glassPattern=texture(256,(g,s)=>{
 const bg=g.createLinearGradient(0,0,234,116);bg.addColorStop(0,'#879997');bg.addColorStop(.18,'#c9c6b6');bg.addColorStop(.47,'#9daaa8');bg.addColorStop(.8,'#c9d6d3');bg.addColorStop(1,'#829794');g.fillStyle=bg;g.fillRect(0,0,s,s)
 for(let i=0;i<6600;i++){
  let x=rnd()*256,y=rnd()*256,t=Math.sin(x*.072+y*.11)+Math.cos(y*.23)
  g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd()*10-4,y+t*2.6);g.lineWidth=.6+rnd()*2.1
  g.strokeStyle=rnd()>.45?'rgba(255,255,246,'+rnd()*.62+')':'rgba(38,56,66,'+rnd()*.39+')';g.stroke()
 }
 for(let [w,c] of [[6,'#d2d4cd'],[3,'#748f91'],[1.2,'#fefef7']]){g.lineWidth=w;g.strokeStyle=c;g.strokeRect(w*2,w*2,s-w*4,s-w*4)}
})
material('crystal',{map:glassPattern,transparent:true,opacity:.78,bumpMap:glassPattern,bumpScale:.011,emissiveMap:glassPattern,emissive:0xcaeaff,emissiveIntensity:.31,roughness:.2,metalness:.12,depthWrite:false})
material('clearDoor',{transparent:true,opacity:.21,side:T.DoubleSide,depthWrite:false,roughness:.1})
layer='joinery'
for(let i=0;i<11;i++){
 let step=.151,low=1.035+i*step,x=2.39
 for(let w of (i%2?[.10,.20,.20,.1]:[.20,.20,.20])){
 B(x+w/2,6.88,w-.005,.107,low,step-.005,i%3===1?0xf2f9ff:white,0,'crystal')
 B(x+.001,6.88,.003,.118,low,step,0xf0e7d8)
 B(x+w/2,6.88,w,.116,low,.004,white);x+=w
 }}
B(2.69,6.88,.615,.14,1.007,.029,white)
B(4.745,3.302,.046,.976,1.112,1.192,0xb1bfbe)
B(4.713,3.302,.02,.981,1.087,.026,cream)
for(let z of [2.813,3.304,3.787])B(4.717,z,.015,.008,1.106,1.189,0x88887c)
function wallTap(x,z,y){
 C(x,z,.034,y,.247,gold,'metal');B(x-.062,z,.152,.029,y+.227,.023,gold,0,'metal')
 C(x-.133,z,.025,y+.196,.044,gold,'metal');B(x,z,.024,.1,y+.251,.014,gold,0,'metal')
}
layer='built';wallTap(4.696,3.259,.91)
toilet(.72,7.485);cabinet(2.876,7.68,.46,1.41,'W',.84,teal)
porcelain(2.822,7.684,.369,.650,.881);wallTap(3.027,7.681,.885)
layer='joinery';B(3.047,7.68,.074,1.375,1.14,1.03,0xa9babb)
for(let z of [7.018,8.341])B(3.004,z,.016,.015,1.14,1.035,gold)
B(3.002,7.679,.018,1.346,1.139,.02,gold)
layer='built'
// 淋浴间在主卫南端，花洒贴南墙
B(.72,9.303,.96,1.673,.004,.031,0xbcb7ab)
for(let j=0;j<6;j++)for(let i=0;i<3;i++)B(.402+.317*i,8.611+j*.278,.313,.274,.035,.007,0xd5d4cc)
B(.729,9.97,.55,.068,.043,.005,slate)
for(let i=0;i<9;i++)B(.499+i*.057,9.969,.009,.069,.048,.003,stone)
B(.717,8.472,.967,.062,.006,.048,0x847d73)
for(let i=0;i<6;i++)for(let j=0;j<4;j++){
 layer=i<2?'built':'joinery'
 B(.363+j*.237,10.132,.234,.023,.044+i*.439,.436,(i+j)%3?0xd1cdc1:0xc8c5bc)
}
layer='built';C(.694,10.043,.031,.88,.2,gold,'metal')
B(.694,10.045,.339,.076,.933,.056,gold,0,'metal')
layer='joinery';C(.694,10.043,.022,1.08,1.105,gold,'metal')
B(.694,9.876,.026,.362,2.156,.028,gold,0,'metal');C(.694,9.726,.272,2.108,.057,gold,'metal')
C(.694,9.726,.248,2.101,.009,ink)
for(let i of [-1,1]) B(.694,10.089,.038,.087,1.625+i*.398,.027,gold)
C(.937,10.042,.021,1.24,.454,gold);O(.937,10.027,.068,.047,1.744,.154,gold)
for(let [L,y,h] of [['showerLow',.062,1.018],['showerGlass',1.08,1.159]]){
 layer=L
 for(let x of [.257,1.186])B(x,8.453,.024,.034,y,h,slate)
 for(let [x,w] of [[.373,.205],[.831,.693]])B(x,8.453,w,.013,y,h,0x96c4ca,0,'clearDoor')
 B(.48,8.453,.01,.016,y,h,0x729699);B(.493,8.453,.005,.015,y,h,0xc5d5ce)
 B(.567,8.388,.024,.025,L==='showerLow'?.879:1.08,L==='showerLow'?.201:.18,slate)
 B(.567,8.417,.024,.075,L==='showerLow'?.89:1.22,.024,slate)
 B(1.152,8.444,.073,.035,L==='showerLow'?.289:1.884,.088,slate)
}
B(.72,8.453,.956,.037,2.238,.031,slate)
layer='built'

// 客卫干区对面，洗衣机在下，烘干机在上
function laundryUnit(bot,upper){
 layer=upper?'dryer':'washer'
 const x=3.7225,z=5.374,body=0xeeeae1
 const disc=(dx,dy,depth,d,th,c,m='plain')=>mesh(cyl,x+dx,5.04-depth,bot+dy,d,d,th,c,0,m,PI/2)
 R(x,z,.598,.635,bot,.838,body,.021)
 R(x,5.036,.585,.025,bot+.014,.806,0xe4e1dc,.011)
 B(x,5.02,.582,.012,bot+.677,.004,0x979491)
 R(x-.172,5.016,.202,.019,bot+.711,.072,white,.008)
 B(x-.171,5.004,.162,.009,bot+.739,.009,0xb5b3ac)
 R(x+.151,5.017,.196,.021,bot+.708,.086,0x242d2d,.009)
 for(let i=0;i<3;i++) B(x+.129+i*.029,5.005,.018,.004,bot+.754,.007,upper?0xe6ab65:0x7fc8cb)
 disc(0,.748,.028,.085,.037,0x777978,'metal');disc(0,.748,.05,.069,.016,white)
 disc(0,.364,.022,.499,.019,0x8f9493,'metal')
 disc(0,.364,.04,.477,.03,0x20272b)
 disc(0,.364,.057,.40,.019,0x434a4a,'metal')
 disc(0,.364,.071,.364,.019,upper?0x333230:0x273339)
 disc(0,.365,.085,.32,.015,upper?0x393734:0x303c42,'metal')
 for(let i=0;i<9;i++){let a=-.97+i*.089
 B(x+.152*Math.sin(a),4.945,.019,.003,bot+.36+.152*Math.cos(a),.005,upper?0x706c64:0x5e747e)}
 if(!upper){disc(.221,.098,.019,.069,.008,0xc6c7c4);disc(.221,.098,.024,.064,.007,body)}
}
laundryUnit(.008,false);laundryUnit(.870,true)
layer='built';soft(3.7225,5.24,1.17,1.16);
B(3.7225,5.359,.602,.659,.846,.024,0xb3b0a9)
solids.push([3.417,4.945,4.027,5.71])



































{

 // 两段柜背对齐薄背衬和原过道墙。右侧机位为无底结构，洗烘设备由洗衣区独立管理。
 // 以原过道墙 x5.03 为后沿。相对旧柜模型调整转角定位，保留原有门洞。
 const c=makeCab(12,5.03,5.7025,'E',1.205,.43);
 c.solid();c.part(0,0,0,.05,.447,2.4,J.white);
 c.part(.05,0,0,1.155,.404,.05,J.pearl);
 c.box(.05,.05,1.155,2.30);
 c.part(.426,.018,.068,.018,.410,2.264,J.pearl);
 for(const y of [.432,.813,1.320,1.826]){
  c.shelf(.068,y,.358);c.shelf(.444,y,.743);
 }
 c.part(.05,0,2.350,1.155,.423,.05,J.white);
 for(let i=0;i<3;i++){
  const u=.05+i*.385,handle=i===2?'knobL':'knobR';
  c.door(u,.0105,.385,.812,'panel',J.white,handle,.43,'plain',.778);
  c.door(u,.8225,.385,1.5675,'panel',J.white,handle,.43,'plain',.867);
 }
 // D 向横向组合 430 + 975 + 665 + 40。底柜、台面、上柜分别采用标注高度。
 const d=makeCab(12,4.405,5.71,'N',2.11,.59);
 d.solid(.43,0,.975,.61);
 d.part(.43,0,0,.975,.547,.05,J.pearl);
 d.box(.43,.05,.31,1.242);
 d.box(.74,.05,.665,.772);
 d.part(.44,.01,.41,.285,.557,.018,J.pearl);
 d.shelf(.758,.426,.629);
 d.part(.74,0,.822,.665,.612,.016,0xf3f0e9,'marble');
 d.part(.74,.005,.838,.665,.019,.454,0xedeae5,'marble');
 d.part(1.387,.024,.838,.018,.565,.454,J.pearl);
 for(let i=0;i<2;i++)d.door(.43+i*.4875,.0105,.4875,.812,'panel',J.white,i?'knobL':'knobR',.59,'plain',.777);
 d.door(.43,.8225,.31,.470,'panel',J.white,'knobR',.59,'plain',1.241);
 d.box(.43,1.292,.975,1.058);
 d.shelf(.448,1.812,.939);
 d.box(1.405,1.739,.665,.611);
 d.part(.43,.451,1.286,.975,.018,.006,0xffedc6,'lamp');
 for(let i=0;i<2;i++){
  const h=i?'knobL':'knobR';
  d.door(.43+i*.4875,1.292,.4875,1.098,'panel',J.white,h,.59,'plain',1.338);
  d.door(1.405+i*.3325,1.739,.3325,.651,'panel',J.white,h,.59,'plain',1.786);
 }
 d.part(1.405,0,0,.018,.61,1.739,J.white);
 d.part(2.052,0,0,.018,.61,1.739,J.white);
 d.solid(1.405,0,.018,.61);d.solid(2.052,0,.058,.61);
 d.part(1.423,.001,1.719,.629,.609,.02,J.white);
 d.part(2.070,0,0,.04,.608,2.4,J.white);
 d.part(0,0,2.35,2.07,.589,.05,J.white);
 // 12 号柜的侧封板也有门型线框。固定板在查看内部时保留。
 const trim=(cc,u,y,w,h,v)=>{
  cc.part(u,v,y,w,.019,h,J.white);
  for(let a of [u+.045,u+w-.056])cc.part(a,v+.019,y+.045,.011,.006,h-.09,white);
  for(let a of [y+.045,y+h-.056])cc.part(u+.056,v+.019,a,w-.112,.006,.011,white);
 };
 trim(d,0,.012,.43,.809,.591);trim(d,0,.824,.43,1.564,.591);
 // 13 · 494×822×170，图框 16。17 号中部胡桃木三片联动门，图上 271/271/270。
 const n=makeCab(13,5.29,6.602,'E',.594,.17);
 n.box(.05,.05,.494,.772);n.solid(0,-.26,.594,.461);
 n.part(.05,.002,0,.494,.113,.05,J.walnut,'ashwood');
 n.shelf(.068,.427,.458);
 for(let i=0;i<3;i++){
  const y=.01+.271*i,h=i===2?.27:.271;
  n.door(.05,y,.494,h,'panel',J.walnut,'mid',.17,'ashwood',y+h/2);
 }
 for(let u of [.030,.544])n.part(u,0,0,.02,.189,.822,J.walnut,'ashwood');
 n.part(.030,0,.822,.534,.195,.02,J.walnut,'ashwood');
 n.part(0,-.26,0,.594,.261,2.7,plaster);
 for(let u of [0,.564])n.part(u,.001,0,.03,.199,2.7,plaster);

 n.part(.03,0,2.382,.534,.2,.318,plaster);
 layer='cab13_caseH';
 for(const i of [0,1]){
  const sh=new T.Shape(),r=.218;
  sh.moveTo(0,0);sh.lineTo(0,-r);
  sh.bezierCurveTo(0,-r*.4477,r*.4477,0,r,0);sh.lineTo(0,0);
  const edge=new T.ExtrudeGeometry(sh,{depth:.199,bevelEnabled:false});
  mesh(edge,i?5.49:5.291,i?6.335:6.869,2.382,1,1,1,plaster,i?-PI/2:PI/2);
 }
 // 玄关柜、转角储物柜与原吊顶的接口，按照片中通顶效果近似。
 layer='trim';B(4.407,5.406,2.113,.613,2.4,.30,plaster);
 B(5.256,6.006,.453,.597,2.4,.30,plaster);
}



{
 // 1、2、3 号定位沿用既有套间墙体，柜体尺寸取图框 44–49、63–64。
 const c1=makeCab(1,3.222,7.674,'E',1.408,.31)
 const c2=makeCab(2,4.888,10.292,'W',3.844,.58)
 const c3=makeCab(3,4.888,6.409,'W',1.128,.58)
 const tall=(c,u,w,d=.58)=>{
  c.box(u,.05,w,2.31)
  c.part(u,d-.068,.001,w,.018,.049,J.pearl)
 }
 function topDoors(c,u,w,side){
  c.door(u,1.833,w,.567,'panel',J.white,side==='left'?'knobL':'knobR',.58,'plain',1.893)
 }
 function finish(c,w,d){
  c.part(0,d-.061,2.36,w,.061,.05,J.white)
  c.part(0,.001,2.410,w,d-.003,H-2.410,plaster)
  c.part(0,d-.002,2.410,w,.024,.021,J.white)
  c.part(0,d-.002,H-.089,w,.031,.042,J.white)
  c.part(0,d-.002,H-.047,w,.056,.047,J.white)
 }
 function drawer(c,u,y,w,h,d,dep){
  const v=d-dep, base=Math.max(.073,y+.037),dh=y+h-.032-base
  c.part(u+.023,v,base,w-.046,dep,.012,J.grey,'leather')
  for(let a of [u+.023,u+w-.037])c.part(a,v,base+.012,.014,dep,dh-.012,J.grey,'leather')
  for(let a of [v,d-.014])c.part(u+.037,a,base+.012,w-.074,.014,dh-.012,J.grey,'leather')
  c.door(u,y,w,h,'panel',J.white,'none',d)
  for(let a of [-1,1])c.knob(u+w/2+a*.149,y+h/2,d+.02)
 }
 // 2 号，3789 柜身加 55 收口。五独立柜身，九扇上门，中央两组三抽。
 c2.solid()
 c2.part(0,0,.002,.018,.600,2.408,J.white)
 c2.part(3.789,.557,.002,.055,.043,2.408,J.white)
 let u=.018
 for(let i=0;i<5;i++){
  const w=i?.838:.419
  tall(c2,u,w)
  c2.shelf(u+.018,1.824,w-.036)
  c2.rod(u+.018,1.751,w-.036)
  if(!i||i===4)c2.shelf(u+.018,.418,w-.036)
  if(i===1){
   c2.shelf(u+.018,.937,w-.036)
   c2.rod(u+.018,.864,w-.036)
  }
  if(i===2||i===3){
   c2.shelf(u+.018,.607,w-.036)
   for(let j=0;j<3;j++)drawer(c2,u,.010+j*.202,.838,.202,.58,.416)
  }
  u+=w
 }
 for(let j=0;j<9;j++){
  const pos=.018+.419*j, side=j===0||j%2?'right':'left', b=j>=3&&j<=6?.616:.010
  c2.door(pos,b,.419,1.833-b,'panel',J.white,side,.58,'plain',1.002)
  topDoors(c2,pos,.419,side)
 }
 finish(c2,3.844,.58)
 rail(4.225,10.48,2.93,1)
 // 3 号，双裤架、双衣通，上下两段各 2 片门。
 c3.solid()
 c3.part(0,.556,.001,.05,.044,2.409,J.white)
 c3.part(1.110,.001,.002,.018,.609,2.408,J.white)
 tall(c3,.05,1.060)
 c3.part(.571,0,.068,.018,.580,2.274,J.pearl)
 for(let j=0;j<2;j++){
  const k=.068+.521*j,side=j?'left':'right'
  for(let y of [.937,1.824])c3.shelf(k,y,.503)
  c3.rod(k,1.751,.503)
  for(let x of [k+.009,k+.336])c3.part(x,.061,.885,.019,.47,.052,0x9d988f,'metal')
  for(let p=0;p<9;p++)c3.part(k+.028,.101+.047*p,.878,.308,.012,.012,0xb7ada1,'metal')
  c3.door(.05+.53*j,.01,.530,1.823,'panel',J.white,side,.58,'plain',1.002)
  topDoors(c3,.05+.53*j,.530,side)
 }
 finish(c3,1.128,.58)

 c1.solid(0,0,1.408,.34)
 c1.box(.04,.05,.895,.930)
 c1.part(.04,.239,.001,.895,.018,.049,J.pearl)
 for(let k=0;k<4;k++)drawer(c1,.04,k*.245,.895,.245,.31,.216)
 for(let x of [0,.935])c1.part(x,.31,.001,.04,.020,.979,J.white)
 c1.part(0,0,.98,.975,.34,.02,J.white)
 c1.part(.975,0,.001,.078,.331,2.409,plaster)
 tall(c1,1.053,.355,.31)
 for(let y of [.509,.968,1.426,1.884])c1.shelf(1.071,y,.319)
 c1.door(1.053,.010,.355,2.390,'panel',J.white,'left',.31,'plain',1.010)
 finish(c1,1.408,.31)
 // 主卧过道拱形壁龛与绿陶瓷花灯。参考现场照片，拱高、灯饰直径、曲率属估算。
 c1.part(0,.001,1,.975,.015,1.359,0xefeae2)
 for(let k of [0,.935])c1.part(k,.016,1,.040,.314,1.36,J.white)
 layer='cab1_caseH'
 const zmid=7.674+.704-.4875, yspring=1.885, radius=.4475, Htop=2.36
 const arch=new T.Shape()
 arch.moveTo(-radius,yspring)
 arch.absarc(0,yspring,radius,PI,0,true)
 arch.lineTo(radius,Htop);arch.lineTo(-radius,Htop);arch.closePath()
 mesh(new T.ExtrudeGeometry(arch,{depth:.314,curveSegments:25,bevelEnabled:false}),3.238,zmid,0,1,1,1,J.white,PI/2)
 for(const [r,t,x] of [[.453,.005,3.553],[.467,.004,3.554]]){
  const pts=[]
  for(let i=0;i<=40;i++){const a=PI*i/40;pts.push(V(0,yspring+r*Math.sin(a),r*Math.cos(a)))}
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),42,t,5,false),x,zmid,0,1,1,1,J.white)
  for(let s of [-1,1])B(x,zmid+s*r,.009,.009,1,yspring-1,J.white)
 }
 layer='cab1_caseH'
 layer='trim'
}




layer='trim';


{
 // 11 · 入户，图框 28。悬空踢脚、两层三扇，腰间和底部各有一根灯条。
 const s=makeCab(11,8.425,5.06,'S',1.29,.33);
 s.solid();
 for(const [u,w] of [[0,.05],[1.25,.04]])s.part(u,0,0,w,.349,2.4,J.white);
 for(const u of [.05,1.232])s.part(u,0,0,.018,.33,2.35,J.pearl);
 s.part(.068,0,0,1.164,.018,.175,J.pearl);
 s.part(.068,.003,.175,1.164,.009,2.157,J.pearl);
 for(const y of [.175,.982,1.374,2.332])s.part(.068,0,y,1.164,.33,.018,J.pearl);
 s.part(.441,.012,.193,.018,.316,.789,J.pearl);
 for(const y of [.355,.535,.714])s.shelf(.068,y,.373);
 for(const y of [.377,.579,.781])s.shelf(.459,y,.773);
 s.part(.841,.012,1.392,.018,.316,.94,J.pearl);
 for(const y of [1.685,1.996]){
  s.shelf(.068,y,.773);s.shelf(.859,y,.373);
 }
 s.part(.05,0,2.35,1.2,.326,.05,J.white);
 for(let j=0;j<3;j++){
  const u=.05+.40*j;
  s.door(u,.1765,.40,.8235,'panel',J.white,j===2?'knobL':'knobR',.33,'plain',.956);
  s.door(u,1.391,.40,.999,'panel',J.white,j===0?'knobR':'knobL',.33,'plain',1.436);
 }
 for(const y of [.168,1.367])s.part(.09,.241,y,1.11,.014,.007,0xffe7b4,'lamp');
 layer='trim';B(8.425,5.236,1.292,.352,2.4,.3,plaster);

 const w=makeCab(14,5.002,2.214,'E',3.468,.37);
 w.solid(0,0,2.448,.402);
 w.solid(2.448,.09,1.02,.313);
 w.part(0,0,0,.018,.4,2.4,J.white);
 w.part(.018,0,0,2.43,.338,.05,J.pearl);
 w.part(.018,0,2.35,2.43,.369,.05,J.white);
 w.box(.018,.05,.81,2.30);
 for(const y of [.501,.932,1.382,1.832]){
  w.shelf(.036,y,.774,J.pearl,'plain',.35);
  w.part(.048,.300,y-.005,.75,.015,.005,0xffe6ae,'lamp');
 }
 w.part(.048,.299,2.325,.75,.013,.007,0xffe6ae,'lamp');
 w.door(.018,.010,.405,2.38,'flute',J.white,'right',.37,'plain',1.058);
 w.door(.423,.010,.405,2.38,'flute',J.white,'left',.37,'plain',1.058);
 for(let i=0;i<2;i++){
  const u=.828+i*.810;
  w.box(u,.05,.81,.88);
  w.shelf(u+.018,.385,.774);
  w.shelf(u+.018,.719,.774);
  w.part(u+.396,.011,.737,.018,.348,.175,J.pearl);
  w.box(u,1.518,.81,.832);
  w.shelf(u+.018,1.934,.774);
  for(let j=0;j<2;j++){
   const m=u+j*.405;
   w.door(m,.011,.405,.718,'panel',J.white,j?'knobL':'knobR',.37,'plain',.685);
   w.door(m,.729,.405,.202,'panel',J.white,'mid');
   w.door(m,1.500,.405,.890,'panel',J.white,j?'knobL':'knobR',.37,'plain',1.541);
   // 四格抽盒，窄边饰面与浅灰皮纹内衬
   w.part(m+.027,.055,.746,.351,.266,.009,J.grey,'leather');
   for(const a of [m+.027,m+.368])w.part(a,.055,.755,.010,.267,.124,J.grey,'leather');
   w.part(m+.037,.055,.755,.331,.011,.124,J.grey,'leather');
  }
 }
 w.part(.828,.005,.93,1.62,.394,.018,0xfaf6ef,'marble');
 w.part(.828,0,.948,1.62,.022,.552,0xf9f7f4,'marble');
 w.part(.842,.315,1.509,1.592,.021,.008,0xffeac3,'lamp');
 w.part(.960,.022,1.085,.264,.007,.084,0xefede5);
 for(let i=0;i<3;i++){
  const u=.97+i*.083;
  w.part(u,.029,1.091,.077,.005,.072,white);
  for(let j of [-1,1])w.part(u+.037+j*.008,.034,1.13,.003,.003,.012,0x999b9b);
 }
 for(const [u,l] of [[2.448,.240],[2.688,.270],[2.958,.510]]){
  w.box(u,.05,l,2.3,J.pearl,'plain',.09,.28);
  if(l>.24)for(let y of [.507,.964,1.420,1.876])w.shelf(u+.018,y,l-.036,J.pearl,'plain',.249,.1);
 }
 w.part(2.448,.09,0,1.02,.242,.05,J.walnut);
 w.part(2.448,.09,2.35,1.02,.28,.05,J.walnut);
 w.part(2.448,0,0,1.02,.09,2.40,plaster);
 for(let j=0;j<2;j++)w.door(2.448+.51*j,.01,.51,2.38,'panel',J.walnut,'none',.37,'ashwood');
 layer='trim';B(5.198,2.214,.4,3.468,2.4,.3,plaster);
 // 厨房仍按现场照片 4710、4712，套用同色系门型与黄铜圆钮；门宽、烟道位置是估值。
 const espresso=0x53392f;
 function runKitchen(x,z,len,dir,count,D,Y,h,top){
  const k=makeCab(0,x,z,dir,len,D),t=len/count;
  for(let j=0;j<count;j++){
   const u=t*j;
   k.box(u,Y,t,h,J.pearl);
   if(top)k.shelf(u+.018,Y+h*.49,t-.036);
   else k.shelf(u+.018,Y+h*.47,t-.036);
   k.door(u,Y,t,h,'panel',top?J.white:espresso,j%2?'knobL':'knobR',D,top?'plain':'ashwood',top?Y+.044:Y+h-.044);
  }
  if(!top){
   k.part(0,.01,0,len,D-.031,Y,0x9c9994,'metal');k.solid();
   k.part(0,0,.869,len,D+.045,.031,0xfaf8f3,'marble');
  }
 }
 runKitchen(8.563,.244,1.313,'S',3,.615,.077,.792,false);
 runKitchen(9.855,1.004,1.52,'W',3,.635,.077,.792,false);
 runKitchen(9.855,1.004,1.52,'W',3,.385,1.56,.84,true);
 runKitchen(9.855,3.2025,2.260,'W',4,.635,.077,.792,false);
 runKitchen(9.855,3.2025,2.260,'W',4,.385,1.56,.84,true);
 // 立管石材包边（来自现场图），台面绕开立管，右侧保留原冰箱。
 for(let [L,b,t] of [['built',0,cut],['joinery',cut,2.4-cut]]){
  layer=L;B(9.495,1.918,.718,.307,b,t,0xf9f7f1,0,'marble');
 }
 solids.push([9.136,1.764,9.855,2.072]);
 layer='trim';B(9.64,2.289,.435,4.086,2.4,.30,plaster);
}



// 15 号，安装图框 65 经顺时针转向与北窗及 14 号对齐，橱柜沿厨房南墙，冰箱邻餐厅。
// 图框 5–8 把内衬框单独平移，1915 为主立面。880 上柜下嵌两片 20 侧板和一片 20 顶板。
{
 const c=makeCab(15,8.8575,4.938,'N',1.915,.580);
 c.solid(0,0,1.915,.62);
 // 左侧 950 柜身。端部避让按图框 9 的 100 × 238 切角。
 c.part(.045,.238,.795,.018,.342,1.555,J.pearl);
 c.part(.145,0,.795,.018,.579,1.555,J.pearl);
 c.part(.977,0,.795,.018,.579,1.555,J.pearl);
 c.part(.063,.238,.813,.082,.009,1.519,J.pearl);
 c.part(.163,.001,.813,.814,.009,1.519,J.pearl);
 for(let y of [.795,.877,1.495,2.332]){
  c.part(.063,.247,y,.082,.332,.018,J.pearl);
  c.part(.163,.01,y,.814,.569,.018,J.pearl)
 }
 c.part(0,.575,.795,.045,.025,1.555,J.white);
 c.part(.045,.57,.795,.95,.010,.082,J.white);
 c.door(.045,1.495,.35,.855,'flat',J.white);
 c.door(.395,1.495,.60,.855,'panel',J.white,'knobR',.58,'plain',1.54);
 c.box(.995,1.94,.88,.410);
 for(let k=0;k<2;k++)c.door(.995+k*.44,1.94,.44,.41,'panel',J.white,k?'knobL':'knobR',.58,'plain',2.00);
 c.part(1.875,.575,0,.04,.025,2.35,J.white);
 c.part(0,.573,2.35,1.915,.027,.05,J.white);
 for(const u of [.995,1.855])c.part(u,0,0,.02,.600,1.94,J.white);
 c.part(1.015,0,1.920,.840,.600,.02,J.white);
 // 350 下柜及分件踢板。下方辅助板的装配、饰面与转角收口暂按原模型拟合。
 c.box(.045,0,.350,.600);
 c.shelf(.063,.174,.314);
 c.part(.211,.01,.192,.018,.55,.39,J.pearl);
 c.door(.045,0,.35,.6,'panel',J.white,'knobR',.58,'plain',.55);
 c.part(.395,.01,0,.018,.56,.60,J.pearl);
 c.part(.977,.01,0,.018,.56,.332,J.pearl);
 c.part(.048,.528,0,.947,.02,.097,J.white);
 c.part(.413,.015,.314,.564,.554,.018,J.pearl);
 layer='trim';B(8.858,4.641,1.916,.597,2.4,.3,plaster);
 // 电器只表示体量，宽 810，高 1875，机身连门深约 575。
 const x=8.38,z=4.623;
 layer='fridgeLow';
 B(x,z,.808,.512,.026,cut-.026,graphite);
 B(x,4.343,.802,.036,.007,.087,graphite);
 for(let j=0;j<15;j++)B(x-.35+j*.05,4.324,.024,.003,.033,.027,0x3e4342);
 for(let d of [-1,1])B(x+d*.33,z,.071,.398,0,.028,ink);
 layer='fridgeHigh';B(x,z,.808,.512,cut,1.875-cut,graphite);
 for(let j of [-1,1]){
  const xx=x+j*.203;
  layer='fridgeLow';
  R(xx,4.342,.404,.062,.097,.627,0x838a89,.012);
  B(xx,4.35,.403,.043,.725,.036,graphite);
  B(xx,4.342,.404,.062,.761,cut-.761,0xa8adaa,0,'steel');
  layer='fridgeHigh';
  B(xx,4.342,.404,.062,cut,1.867-cut,0xa8adaa,0,'steel');
  B(xx+j*.194,4.310,.003,.003,cut,.78,0xd1d3ce)
 }
 B(8.58,4.31,.10,.009,1.275,.275,0x252e31,0,'screen');
 for(let i=0;i<3;i++)B(8.58,4.304,.059,.003,1.326+i*.066,.006,i===2?0x9cdadc:0x698992)
 B(8.16,4.308,.117,.008,1.715,.019,0xd2d3cc,0,'metal');
}






















basin(8.72,.598,.79,.412);taps(8.74,.357)
layer='built';B(9.532,2.655,.498,.842,.9,.022,ink)
for(let z of [2.439,2.866])C(9.525,z,.286,.92,.01,0x6f7068)
{
 // 16 · C 向左侧经业主确认留给洗碗机，三抽靠窗。按第 10、11、13 图框做相向退台。
 const a=makeCab(16,6.586,1.249,'W',1.368,.53);
 const b=makeCab(16,6.586,1.249,'E',1.368,.28);
 a.solid(0,-.30,1.368,.85);
 // C 向 u=18 至 618 对应 A 向 u=750 至 1350。此区地面不设通长踢脚底座。
 a.part(0,.006,0,.75,.477,.05,J.pearl);
 b.part(.618,0,0,.75,.23,.05,J.pearl);
 a.part(.75,.28,0,.60,.203,.05,J.pearl);
 // 水槽侧的底板、背板按 530 转 250 的平面折线处理。
 a.part(0,0,.05,.018,.53,.815,J.pearl);
 a.part(.882,.28,.05,.018,.25,.815,J.pearl);
 a.part(.018,0,.05,.732,.53,.018,0xbdbbb1,'metal');
 a.part(.750,.28,.05,.132,.25,.018,0xbdbbb1,'metal');
 a.part(.018,.001,.068,.714,.009,.797,J.pearl);
 a.part(.732,0,.068,.018,.28,.797,J.pearl);
 a.part(.750,.281,.068,.132,.009,.797,J.pearl);
 a.part(.018,.448,.824,.864,.082,.041,J.pearl);
 a.part(.702,.015,.068,.018,.452,.756,J.pearl);
 a.box(.9,.05,.45,.815,J.pearl,'plain',.28,.25);
 for(let i=0;i<3;i++){
  const u=.45*i;
  a.door(u,.01,.45,.855,'panel',J.white,i?'knobL':'knobR',.53,'plain',.822);
 }
 b.box(.618,.05,.75,.815);
 for(let j=0;j<3;j++){
  let h=j===0?.292:.282,y=j===0?.009:.301+(j-1)*.282;
  b.door(.618,y,.750,h,'panel',J.white,'mid');
  b.part(.657,.025,y+.061,.672,.235,.011,J.grey,'leather');
  for(let u of [.657,1.316])b.part(u,.025,y+.072,.013,.235,.133,J.grey,'leather');
  b.part(.67,.025,y+.072,.646,.011,.133,J.grey,'leather');
 }
 // 两条收边固定。现场收口未实测。
 b.part(.018,.280,.815,.6,.020,.050,J.white,'plain',true);
 b.part(.018,.280,0,.6,.020,.119,J.white,'plain',true);
 // 两端饰面、台面，中央掏空下沉不锈钢水槽。
 for(let u of [0,1.350])a.part(u,-.30,.01,.018,.85,.855,J.white);
 a.part(-.012,-.317,.865,.325,.89,.041,0xf6f4ee,'marble');
 a.part(.738,-.317,.865,.642,.89,.041,0xf6f4ee,'marble');
 a.part(.313,-.317,.865,.425,.215,.041,0xf6f4ee,'marble');
 a.part(.313,.378,.865,.425,.195,.041,0xf6f4ee,'marble');
 const brushed=0x999a97;
 for(let u of [.313,.73])a.part(u,-.102,.727,.008,.48,.176,brushed,'metal');
 for(let v of [-.102,.370])a.part(.321,v,.727,.409,.008,.176,brushed,'metal');
 a.part(.321,-.094,.718,.409,.464,.01,0x8b8b87,'metal');
 a.part(.833,-.304,.906,.541,.86,.018,0xf7f6f1,'marble');
 a.part(1.368,-.164,.720,.011,.548,.079,0xe3e1d9);
 for(let i=0;i<4;i++){
  const v=-.098+.137*i;
  a.part(1.379,v-.032,.725,.009,.064,.067,J.white);
  for(const gap of [-.007,.007])a.part(1.388,v+gap-.001,.756,.003,.003,.013,0x797875);
 }
 // 立式弧形水龙头按实拍轮廓近似。
 layer='cab16_caseL'; C(6.449,1.091,.088,.727,.005,0x4b5151,'metal');
 C(6.449,1.091,.052,.732,.004,0xc7c4be,'metal');
 C(6.451,.792,.058,.905,.08,0xb0b6b4,'metal');
 B(6.515,.792,.098,.018,.968,.012,0xb3b6ba,0,'metal');
 layer='cab16_caseH';const curve=new T.CatmullRomCurve3([V(6.451,.982,.792),V(6.451,1.158,.792),V(6.451,1.25,.82),V(6.451,1.275,.901),V(6.451,1.251,.979),V(6.451,1.176,1.005)]);
 mesh(new T.TubeGeometry(curve,27,.012,10,false),0,0,0,1,1,1,0xbfc2c0,0,'metal');
 C(6.451,1.005,.036,1.127,.054,0xa1a7a6,'metal');
}


layer='trim';
layer='trim';
layer='trim';

rail(7.012,7.927,2.52)

{
 // 南次卧 9 号。图框 30 的 2224 为含左侧独立饰板的投影跨度，
 // 两只 810 宽衣柜接右端 40 收口，与现场 07 四扇门相符。
 const c=makeCab(9,11.460,7.770,'S',1.660,.580);
 for(let k=0;k<2;k++){
  const u=k*.810;
  c.box(u,.050,.810,2.300,J.pearl);
  c.part(u+.002,.515,0,.806,.018,.05,J.pearl);
  c.part(u+.018,.010,.068,.774,.017,.074,J.pearl);
  c.shelf(u+.018,1.914,.774);
  c.shelf(u+.018,k?.9815:.468,.774);
  c.rod(u+.022,1.862,.766,.292);
  if(k)c.rod(u+.022,.929,.766,.292);
 }
 for(const y of [.070,.270]){
  c.part(.068,.111,y,.674,.366,.016,J.grey,'leather');
  for(const t of [.068,.726])c.part(t,.111,y+.016,.016,.366,.148,J.grey,'leather');
  c.part(.084,.111,y+.016,.642,.016,.148,J.grey,'leather');
  c.part(.070,.477,y,.670,.018,.196,J.pearl);
  c.part(.369,.495,y+.140,.072,.012,.018,J.brass,'brass');
 }
 for(let i=0;i<4;i++){
  const u=i*.405;
  c.door(u,i<3?.010:.6525,.405,i<3?2.3795:1.737,'panel',J.white,i%2?'left':'right',.580,'plain',1.134);
 }
 c.door(1.215,.010,.405,.6425,'panel',J.white,'none');
 c.part(1.620,.577,0,.040,.021,2.400,J.white);
 c.part(-.300,.551,2.350,1.920,.020,.050,J.white);
 c.solid();
 // 10 号的具体落位未标。暂按入口侧端柜推拟，门朝西，避开床头。
 const a=makeCab(10,10.630,8.050,'W',.560,.320);
 a.box(0,.050,.560,.932,J.pearl);
 a.part(0,.261,0,.560,.018,.050,J.pearl);
 a.part(.542,0,0,.018,.261,.05,J.white);
 a.part(.018,.010,.068,.524,.017,.074,J.pearl);
 a.part(.018,.027,.068,.009,.293,.074,J.pearl);
 a.shelf(.018,.507,.524,J.pearl);
 a.door(0,.008,.560,.990,'flat',J.white,'none');
 a.box(.040,.982,.480,1.368,J.green);
 for(const y of [1.400,1.818]){
  a.shelf(.058,y,.444,J.green);
 }
 for(const y of [1.400,1.818,2.332]){
  a.part(.062,.031,y-.006,.436,.014,.006,0xffecc3,'lamp');
 }
 // 上柜面框开 480 宽的半圆拱，半径 240，拱顶以上 150。
 for(const u of [0,.520])a.part(u,.320,.998,.040,.020,1.002,J.white);
 const ar=new T.Shape();
 ar.moveTo(0,0);ar.lineTo(.040,0);ar.absarc(.280,0,.240,PI,0,true);
 ar.lineTo(.560,0);ar.lineTo(.560,.390);ar.lineTo(0,.390);ar.closePath();
 const profile=new T.ExtrudeGeometry(ar,{depth:.020,bevelEnabled:false,curveSegments:32});
 const [ax,az]=a.xy(0,.320);
 layer='cab10_caseH';mesh(profile,ax,az,2.000,1,1,1,J.white,-PI/2,'lacquer');
 for(const u of [0,.542])a.part(u,0,.982,.018,.320,1.395,J.white);
 a.part(.018,0,2.35,.524,.32,.027,J.white);
 a.solid();
 layer='trim';
 B(10.796,8.065,2.971,.621,2.400,.300,plaster);
 B(10.826,8.378,2.636,.013,2.468,.109,ebony);
 for(let y of [2.486,2.516,2.546])B(10.826,8.387,2.626,.007,y,.005,0x323839);
}


for(let z of [9.07,10.09,11.09]){layer='lighting';C(10.624,z,.087,2.672,.029,ink)}
// 阳台按安装示意中两个相对端及南次卧向南实拍配位。
{
 const a=makeCab(7,4.403,13.249,'E',1.380,.640);
 a.box(.906,.050,.433,2.275);
 a.part(.906,.564,0,.433,.018,.05,J.pearl);
 a.part(1.091,.010,.068,.018,.625,2.239,J.pearl);
 for(const y of [.502,.954,1.405,1.856]){
  a.shelf(.924,y,.167);
  a.shelf(1.109,y,.212);
 }
 a.part(.906,.610,2.325,.474,.026,.05,J.white);
 a.part(1.339,.635,0,.041,.022,2.375,J.white);
 a.door(.906,.010,.433,2.355,'panel',J.white,'knobR',.64,'plain',1.135);
 a.part(.04,.001,0,.018,.794,.900,J.pearl);
 a.part(.888,.001,0,.018,.794,.900,J.pearl);
 a.part(.058,.04,.882,.830,.755,.018,J.pearl);
 a.part(.058,.042,.05,.83,.018,.832,J.pearl);
 a.part(.058,.06,.05,.83,.735,.018,J.pearl);
 a.part(0,.006,.900,.906,.835,.020,0xf5f3ee,'marble');
 a.part(0,.790,0,.04,.025,.900,J.white);
 for(let k=0;k<2;k++)a.door(.04+.433*k,.01,.433,.89,'panel',J.white,k?'knobL':'knobR',.795,'plain',.813);
 a.solid(.906,0,.474,.67);a.solid(0,0,.906,.841);
 layer='trim';B(4.72,12.795,.66,.475,2.375,.325,plaster);
 const b=makeCab(8,12.289,13.226,'W',1.660,.670);
 b.box(.040,.050,.900,2.275);
 b.part(.04,.585,0,.9,.018,.05,J.pearl);
 b.part(.32,.010,.068,.018,.650,2.239,J.pearl);
 for(const y of [.474,.929,1.384,1.839]){
  b.shelf(.058,y,.262);b.shelf(.338,y,.584);
 }
 b.box(.940,1.490,.670,.835);
 b.shelf(.958,1.899,.634);
 b.part(0,.665,0,.04,.024,2.375,J.white);b.part(1.61,.665,0,.05,.024,2.375,J.white);
 b.part(.04,.644,2.325,1.57,.026,.05,J.white);
 for(let k=0;k<2;k++){
  b.door(.04+.45*k,.010,.45,2.355,'panel',J.white,k?'knobL':'knobR',.67,'plain',1.18)
  b.door(.94+.335*k,1.490,.335,.875,'panel',J.white,k?'knobL':'knobR',.67,'plain',1.545)
 }
 b.solid(0,0,.94,.695);b.solid(.94,.61,.72,.085)
 layer='trim';B(11.966,13.226,.689,1.660,2.375,.325,plaster);
}


layer='lighting';for(let x of [10,10.39])B(x,13.292,1.92,.038,2.34+(x-10)*.3,.038,0xd3cdbe)
function vase(x,z,b,s=1){return stems(x,z,b,s);
 C(x,z,.172*s,b,.204*s,0xd7c7af);C(x,z,.15*s,b+.203*s,.013,deep);C(x,z,.019*s,b+.21*s,.4*s,0x58673e)
 for(let i=0;i<12;i++){
 let a=i*2.399,r=(.071+rnd()*.094)*s
 mesh(ball,x+Math.cos(a)*r,z-Math.sin(a)*r,b+(.344+rnd()*.217)*s,.12*s,.096*s,.376*s,[0x49694e,0x68835e,0x829467][i%3],a,'plain',0,-.44-r/s*2.9)
 }}
function chair(x,z,a=0,c=0xb49979){
 R(x,z,.462,.46,.42,.091,c,.044,a);
 for(let u of [-.173,.173])for(let v of [-.169,.169])C(x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a),.037,0,.439,deep)
 R(x+Math.sin(a)*.195,z+Math.cos(a)*.195,.466,.089,.465,.391,c,.038,a);
 soft(x,z,1,.9)
}
function bed(x,z,w,d,a){
 function r(dx,dz,l,m,h,y,c,rr=.061){R(x+a*dx,z+dz,l,m,h,y,c,rr)}
 soft(x,z,w+1.24,d+1.1)
 r(0,0,w,d,.048,.29,0xab9481);r(0,0,w-.021,d-.028,.33,.223,white);
 r(-w/2+.04,0,.128,d+.103,.039,1.05,0xc7b297)
 r(.321,0,w-.554,d+.039,.549,.111,0xe9e0d0);
 r(.661,0,.428,d+.084,.644,.053,a>0?teal:0xc4876d,.022)
 for(let q of [-1,1]){
 r(-w/2+.389,q*d*.235,.47,d*.412,.547,.181,white,.085)
 r(-w/2+.884,q*d*.212,.246,.453,.62,.145,0xd3bda1)
 if(a>0){r(-.727,q*(d/2+.31),.485,.482,.04,.493,0x946947);C(x-.725,z+q*(d/2+.31),.163,.54,.058,stone)}
 }}
layer='furniture'
R(2.957,10.625,2.508,2.92,.009,.015,0xcab69c,.004);bed(2.49,10.636,2.084,1.809,1)
bed(11.164,10.634,2.068,1.499,-1)
R(6.959,10.241,2.564,3.27,.01,.021,0xe1d4bf,.006)
for(let j=0;j<2;j++)for(let i=0;i<2;i++)B(6.959+(j?1:-1)*(1.201-i*.027),10.241,.008,3.18,.032,.002,taupe)
layer='sofa'
soft(5.695,10.196,1.89,3.96)
R(5.646,10.182,1.006,2.92,.068,.283,0xada08a,.11);
for(let i=0;i<3;i++){
 R(5.769,9.329+.852*i,.77,.833,.32,.16,0xece1cf,.072);
 R(5.328,9.329+.851*i,.264,.847,.326,.536,0xe1d5c3,.099)
}
for(let i of [-1,1]){
 R(5.661,10.18+i*1.348,.98,.221,.285,.417,0xe0d3c1,.09)
 
}
layer='tv'
R(8.792,10.182,.421,2.735,.137,.289,0x997450,.017)
for(let i=0;i<5;i++){B(8.578,9.092+i*.545,.012,.539,.146,.264,0x997450);B(8.569,9.092+i*.545,.01,.106,.365,.009,gold)}
B(8.785,10.182,.423,2.747,.423,.019,cream,0,'marble')
B(8.974,10.182,.092,1.871,.742,1.054,ink);B(8.919,10.182,.023,1.816,.77,.995,0x20272b,0,'screen')
layer='furniture'
soft(6.937,10.264,1.914,1.984,.037);C(6.938,10.26,.604,.041,.315,deep);C(6.938,10.26,1.011,.347,.065,0xf7eee0)
C(7.228,10.688,.484,.046,.21,wood);C(7.228,10.688,.671,.256,.056,0xb58757)
B(6.75,10.24,.233,.35,.415,.042,teal,.23);vase(7.1,10.101,.414,.55)
vase(8.552,11.953,.024,1.87)
R(6.448,2.941,.903,1.936,.74,.089,0xd9ad7f,.043)
for(let z of [2.308,3.51])C(6.438,z,.387,0,.744,0x835b40)
for(let j of [-1,1])for(let z of [2.474,3.29])chair(6.442+j*.697,z,j*PI/2,0x9f876d)
vase(6.455,2.828,.832,.62)
chair(1.29,5.323,PI/2);vase(5.39,13.642,0,1.87)




// 收边、木格栅、壁灯、软装和台面小件
layer='tv'
for(let i=0;i<108;i++)B(8.565,8.856+i*.0248,.009,.011,.151,.2,0x845f43,0,'walnut')
C(8.733,11.132,.11,.442,.091,stone)
O(8.732,11.132,.17,.17,.571,.187,0xc4b6a7)
C(8.733,11.132,.071,.593,.087,0xc4b6a7)
C(8.733,11.132,.056,.681,.004,deep)
for(let i=0;i<3;i++){
 R(8.731,9.153,.188+i*.018,.283,.447+.037*i,.033,[0x363b39,0xf5eae2,0xaf845c][i],.005,i*.059)
}
layer='furniture'
for(let i=0;i<40;i++){
 let a=TAU*i/40;C(6.938+.302*Math.sin(a),10.26+.302*Math.cos(a),.02,.05,.292,0x654633,'walnut')
}
C(6.938,10.26,1.014,.403,.012,cream,'marble')
B(6.753,10.24,.23,.343,.423,.024,cream,.23)
C(6.93,10.55,.173,.417,.021,0x877451,'metal');C(6.93,10.55,.095,.438,.087,white);C(6.93,10.55,.082,.521,.006,0x492c19)
mesh(new T.TorusGeometry(.031,.007,6,24),6.887,10.55,.484,1,1,1,white)
for(let z of [2.46,3.337])for(let x of [6.19,6.72]){
 C(x,z,.305,.831,.007,0xa6825b,'woven');C(x,z,.221,.838,.015,cream);C(x,z,.16,.853,.009,white)
 C(x,z+.19,.066,.832,.108,0xb4cfc8,'glazing')
 B(x,z-.154,.157,.009,.839,.009,gold)
}
layer='built'
for(let x of [9.256,9.796])for(let z of [2.427,2.873])B(x,z,.051,.424,.922,.027,0x242a29)
for(let z of [2.439,2.866]){
 C(9.525,z,.201,.932,.039,ink);C(9.525,z,.138,.969,.014,0x1a2022)
 for(let j=0;j<4;j++){
  let a=PI/2*j;B(9.525+.115*Math.cos(a),z+.115*Math.sin(a),.133,.014,.957,.043,0x222727,a)
 }
 C(9.328,z,.042,.959,.049,0xa69e88,'metal')
}
for(let i=0;i<3;i++){C(9.694,1.306+.176*i,.133,.904,.154+.022*i,0xded3bd);C(9.694,1.306+.176*i,.141,1.061+.022*i,.022,deep)}
R(9.638,3.774,.29,.286,.905,.033,0x9b7049,.012,.14);C(9.655,3.789,.118,.938,.179,0x958a71)
for(let j=0;j<4;j++){let z=3.753+j*.024;C(9.658+.028*Math.sin(j),z,.013,1.081,.156,deep);O(9.658+.028*Math.sin(j),z,.036,.017,1.259,.063,wood)}
layer='joinery'
for(const [a,b] of [[.900,1.764],[2.072,4.332]]){
 B(9.842,(a+b)/2,.016,b-a,.900,.66,0xeeeae5,0,'marble');
 B(9.506,(a+b)/2,.025,b-a-.01,1.552,.008,0xfff1c7,0,'lamp')
}







layer='trim'
for(let x of [5.472,8.625])for(let z of [9.16,10.375,11.59]){
 C(x,z,.127,2.663,.029,cream);C(x,z,.099,2.661,.013,0x746859);C(x,z,.069,2.658,.011,0xfff9e8,'lamp')
}
for(let i=0;i<20;i++){
 B(2.449+.026*i,6.957,.006,.008,.896,.137,0xbab3a7)
}






layer='sofa'
for(let i=0;i<3;i++)for(let d of [-1,1]){
 let z=9.329+i*.852
 B(6.152,z,.007,.696,.409+d*.018,.005,0xcabb9e)
 B(5.457,z,.007,.702,.742+d*.021,.006,0xd2c7b1)
}
for(let d of [-1,1]){
 const p=new T.BoxGeometry(.174,.48,.475,10,18,20),P=p.attributes.position
 for(let j=0;j<P.count;j++){
  const x=P.getX(j),y=P.getY(j),z=P.getZ(j),t=y/.24,u=z/.238
  P.setXYZ(j,x*(.245+1.25*Math.sqrt(Math.max(0,(1-t*t)*(1-u*u))))+.016*Math.sin(23*z)*t*t,y*(.923+.084*u*u),z*(.943+.054*t*t))
 }
 p.computeVertexNormals();mesh(p,5.658,10.18+d*.938,.69,1,1,1,d>0?0x4f7064:0xc38b65,.55*d,'woven',.11,-.322)
}
layer='furniture'
for(let [x,z,a] of [[2.49,10.636,1],[11.164,10.634,-1]]){
 for(let j=0;j<24;j++){
 let xx=x+.658*a+(j-12)*.016
 B(xx,z,.014,1.54+(a>0?.298:0),.691,.012+.011*Math.sin(j*.66),a>0?teal:0xc4876d,0,'woven')
 }
}

layer='furniture';soft(6.938,10.26,1.48,1.48,.038);soft(6.938,10.26,1.32,1.32,.039);soft(7.228,10.688,.881,.881,.04);soft(8.552,11.953,.88,.88,.009)
layer='sofa';soft(5.697,10.19,2.11,4.18,.036);

// 局部尺寸为毫米，垂向坐标从灯体顶点向下，灯底标高及天花接线点为估计。
{
 layer='lighting';
 material('pendantIce',{transparent:true,opacity:.52,depthWrite:false,side:T.DoubleSide,
    roughness:.13,metalness:.16,flatShading:true,emissive:0xfff2db,emissiveIntensity:.145});
 const brass=0xb28a54,emboss=0xe2cb97,frost=0xd9e4ea,pearl=0xfff9e3;
 const cos=Math.cos,sin=Math.sin;
 function diningLight(x,z,bottom,type){
  const green=type==='绿萝',net=type==='渔网',height=green?210:230,top=bottom+height/1000;
  layer=green?'light_02':net?'light_03':'light_01';
  const place=(g,c,m,u=0,t=0,v=0,rot=0,rx=0)=>mesh(g,x+u*.001,z+v*.001,top-t*.001,.001,.001,.001,c,rot,m,rx);
  const profile=(rows,c=brass,m='brass',n=24,u=0,v=0)=>place(new T.LatheGeometry(rows.map(([r,t])=>new T.Vector2(r,-t)).reverse(),n),c,m,u,0,v);
  const tube=(points,r,c,m='brass',loops=false,segments=points.length*2,sides=5)=>{
   let curve=new T.CatmullRomCurve3(points.map(([u,t,v])=>V(u,-t,v)),loops);
   place(new T.TubeGeometry(curve,segments,r,sides,loops),c,m);
  };
  const ring=(d,r,w,c,m='brass')=>place(new T.TorusGeometry(r,w,5,48),c,m,0,d,0,0,PI/2);
  const feed=1000*(top-H);
  profile([[1,feed],[50,feed],[50,feed+10],[48,feed+14],[27,feed+17],[10,feed+18],[8,feed+25],[1,feed+25]]);
  ring(feed+10,49,1,emboss);
  // 编织双股吊线，绿萝为浅金线，另外两盏为棕线。
  let len=18-feed,turns=Math.round(len/33),steps=turns*7;
  for(let j=0;j<2;j++){
   let points=Array.from({length:steps+1},(_,k)=>{let a=j*PI+turns*TAU*k/steps;return [1.4*cos(a),feed+17+(len-17)*k/steps,1.4*sin(a)]});
   tube(points,1.7,(green?[0x9c8350,0xcab68b]:[0x372823,0x59392b])[j],'plain',false,steps,4);
  }
  if(green){
   profile([[2,0],[5,1],[6,16],[9,18],[8,21],[16,27],[17,30],[16,34],[15,35],[15,53],[18,56],[18,84],[13,88],[1,88]]);
   for(const [d,r] of [[18,8],[32,17],[52,15]])ring(d,r,1.3,emboss);
   mesh(cyl,x,z-.021,top-.044,.004,.004,.019,brass,0,'brass',PI/2);
   mesh(cyl,x,z-.031,top-.044,.012,.012,.003,emboss,0,'brass',PI/2);
   O(x,z,.055,.055,top-.105,.055,pearl,0,'lamp');
  }else{
   const spin=net?1.8:.36;
   for(let sign of [-1,1]){
    const loop=[[0,3],[7,6],[11,15],[18,26],[27,30],[22,33],[17,46],[13,52],[0,54]];
    tube(loop.map(([u,t])=>[cos(spin)*u*sign,t,sin(spin)*u*sign]),2.75,brass);
   }
   tube([[0,0,0],[0,52,0]],2.5,0x543324,'plain',false,2);
   profile([[3,51],[10,53],[9,57],[7,60],[15,63],[21,67],[21,70],[12,74],[12,106],[14,109],[14,116],[1,116]]);
   ring(55,9,1,emboss);ring(69,20,1.6,emboss);ring(113,14,1.1,emboss);
   profile([[9,114],[11,127],[16,138],[17,148],[12,164],[4,184],[.1,190]],pearl,'lamp',14);
  }
  // 玻璃压花，叶瓣、网纹及皇冠外翻的多重卷边。
  const petals=green?10:net?8:6,segments=petals*12;
  const rows=green?[[16,55],[28,59],[33,64],[51,69,1],[70,78,2],[83,89,3],[90,100,3],[92,106,2.25,4],[90,112,2.5,7]]
    :net?[[14,68],[21,74],[25,81],[34,87],[47,91,1],[59,97,1],[67,104,1.5],[70,113,2,2],[70,122,1.5,4]]
    :[[16,68],[40,71],[43,74],[47,90,3],[58,97,3,4],[71,95,3,8],[82,89,4,9],[93,86,5,12],[89,98,5,9],[92,107,4,7],[94,118,4,2],[94,124,2,0],[92,128,0,0]];
  function pos([r,t,dr=0,dt=0],a,extra=0){
   const wave=cos(petals*a);r+=dr*wave+.32*dr*cos(3*petals*a)+extra;
   return [r*cos(a),t+dt*wave,r*sin(a)];
  }
  const verts=[],idx=[];
  rows.forEach((row,j)=>{
   for(let i=0;i<segments;i++){
    let [u,t,v]=pos(row,TAU*i/segments);
    verts.push(u,-t,v);
    if(!j)continue;
    const p=j*segments+i,q=j*segments+(i+1)%segments;
    idx.push(p-segments,q-segments,p,p,q-segments,q);
   }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();
  place(g,frost,'pendantIce');
  for(const row of (green||net?[rows.at(-1)]:[rows[7],rows.at(-1)])){
   tube(Array.from({length:segments},(_,i)=>pos(row,TAU*i/segments)),1.6,pearl,'prism',true,segments,4);
  }
  ring(green?62:72,green?30:net?21:40,2,pearl,'pendantIce');
  for(let i=0;i<petals*(net?2:1);i++){
   for(const wind of (net?[-1,1]:[0])){
    const line=rows.slice(1).map((row,j)=>pos(row,(i+.5+wind*j*.22)*TAU/(petals*(net?2:1)),.7));
    tube(line,net?.68:1.3,net?pearl:frost,'prism',false,line.length+2,4);
   }
  }
  // 五金链环、八面连接珠与交替悬挂的泪滴和尖棱水晶。
  const n=green?10:16,link=new T.TorusGeometry(4.35,.69,4,10),bead=new T.OctahedronGeometry(6);
  for(let j=0;j<n;j++){
   let a=TAU*j/n,r=green?83:net?64:89,u=r*cos(a),v=r*sin(a);
   const d=green?119:net?122+4*cos(8*a):128;
   const start=d+(green?34:42),l=height-start;
   for(let k=0;k<3;k++)place(link,emboss,'brass',u,d+4+k*(start-d-8)/2,v,PI/2-a+(k%2)*PI/2);
   for(let k=0;k<2;k++)place(bead,k?pearl:frost,'prism',u,d+4+(k+.5)*(start-d-8)/2,v,a);
   const spike=j%2&&!green;
   const rows2=spike?[[.15,0],[3,.13],[6,.7],[.1,1]]:[[1,0],[4,.13],[green?12:10,.67],[7,.85],[.1,1]];
   const gem=new T.LatheGeometry(rows2.map(([r,p])=>new T.Vector2(r,-l*p)).reverse(),7);
   mesh(gem,x+u*.001,z+v*.001,top-start*.001,.001,.00068,.001,j%3?0xdde4e5:0xf4e0bb,-a,'pendantIce');
   place(new T.OctahedronGeometry(3.6),pearl,'prism',u,start+l*.68,v,a);
  }
 }
 diningLight(6.42,2.37,1.665,'渔网');
 diningLight(6.42,2.87,1.665,'绿萝');
 diningLight(6.42,3.37,1.665,'皇冠');
}



const twinkles=[];
// 主吊灯。商品标注约束灯体包络，吊线与石膏花盘尺寸由实景估计。单位 m。
{
 layer='lighting';
 const silver=0xc3c7cb, rose=0xd49573, peach=0xe7b18c, bronze=0x935740;
 material('capiz',{map:veining,emissive:0xfff8e1,emissiveIntensity:.37,roughness:.44,side:T.DoubleSide});
 material('ribbon',{side:T.DoubleSide,roughness:.38,metalness:.20});
 material('crystalTip',{roughness:.13,metalness:.31,emissive:0xfff5d4,emissiveIntensity:.21,flatShading:true});
 material('candleClear',{transparent:true,opacity:.21,depthWrite:false,roughness:.14,emissive:0xffe9aa,emissiveIntensity:.24,side:T.DoubleSide});
 material('filament',{emissive:0xffd184,emissiveIntensity:1.68,roughness:.36});
 const lathe=(pts,n=24)=>new T.LatheGeometry(pts.map(([r,y])=>new T.Vector2(r,y)),n);
 const polar=(r,a,y)=>V(r*Math.cos(a),y,r*Math.sin(a));
 const arc=(a,b,sag,thickness=.00115,n=5)=>new T.TubeGeometry(new T.QuadraticBezierCurve3(a,a.clone().lerp(b,.5).add(V(0,-2*sag,0)),b),n,thickness,4);
 const bead=new T.IcosahedronGeometry(1,0), dot=new T.SphereGeometry(1,6,4);
 const needle=new T.CylinderGeometry(.5,.5,1,7);
 function floralPlate(x,z,r,style){
  const ledge=lathe([[.0001,-.031],[r*.23,-.031],[r*.25,-.024],[r*.26,-.021],[r*.29,-.024],[r*.33,-.012],[r*.79,-.012],[r*.82,-.017],[r*.91,-.018],[r*.92,-.023],[r*.955,-.024],[r*.974,-.012],[r,-.009],[r,0]],64);
  mesh(ledge,x,z,H,1,1,1,white,0,'plain');
  for(const [k,t] of [[.225,.007],[.792,.005],[.934,.006],[.984,.004]])
   mesh(new T.TorusGeometry(k*r,t,5,64),x,z,H-(k<.3?.032:k<.9?.017:k<.96?.025:.012),1,1,1,white,0,'plain',PI/2);
  // 叶片沿半径浮雕起伏，卧室外圈为连环纹
  const leaf=new T.SphereGeometry(.5,7,4);
  if(style!=='bed'){
   const n=style==='living'?32:18;
   for(let i=0;i<n;i++){
    const a=i*TAU/n;
    for(let j=0;j<4;j++){
     const p=polar(r*(.36+.107*j),a+(style==='living'?0:.038*j),0);
     mesh(leaf,x+p.x,z+p.z,H-.014,r*.221,r*(.05+.013*j)*(32/n),.041-.004*j,white,-a,'plain',0,.14);
    }
   }
  }
  for(let i=0,n=style==='bed'?42:64;i<n;i++){
   const a=i*TAU/n,p=polar(.86*r,a,0);
   if(style==='bed')mesh(new T.TorusGeometry(.055*r,.004,4,12),x+p.x,z+p.z,H-.019,1,1.43,.88,white,-a,'plain',PI/2);
   else mesh(leaf,x+p.x,z+p.z,H-.017,r*.12,r*.05,.019,white,-a+.68,'plain');
  }
 }

 {
  layer="light_06";const x=7.001,z=10.28,top=2.48;
  floralPlate(x,z,.48,'living');
  C(x,z,.145,H-.072,.040,silver,'metal');
  O(x,z,.143,.143,H-.07,.016,silver,0,'metal');
  const line=(a,b,sag,t=.00117,n=5)=>mesh(arc(a,b,sag,t,n),x,z,top,1,1,1,silver,0,'metal');
  for(let i=0;i<3;i++)line(polar(.047,i*TAU/3,H-.075-top),polar(.042,i*TAU/3,-.005),0,.0012,1);
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,H-.074-top,0),V(.005,.069,0),V(.032,.012,.012),V(.036,-.005,.013)]),9,.0017,5),x,z,top,1,1,1,white,0,'plain');
  const prism=lathe([[.0001,-.069],[.0062,-.056],[.0034,-.018],[.001,-.014]],6);
  const rings=[[.042,6,-.005],[.184,12,-.056],[.326,12,-.091],[.397,12,-.166],[.325,12,-.236],[.187,12,-.279],[.042,6,-.331]];
  const net=rings.map(([r,n,h],k)=>Array.from({length:n},(_,i)=>polar(r,(i+(k%2===0&&n===12?.5:0))*TAU/n,h)));
  net.forEach((row,k)=>{
   const next=net[k+1];
   row.forEach((v,i)=>{
    const xx=x+v.x,zz=z+v.z,yy=top+v.y;
    if(next){
     if(next.length===row.length){
      for(const j of [i,i+(k%2?-1:1)])line(v,next[(j+next.length)%next.length],k<3?.033:-.033);
     }else if(row.length<next.length){
      for(const j of [2*i,2*i+1])line(v,next[j],.044);
     }else line(v,next[Math.floor(i/2)],-.044);
    }
    if(k!==3){
     line(v,row[(i+1)%row.length],k===0||k===6?0:k<3?.049:-.049,.00112,k===0||k===6?1:7);
     mesh(needle,xx,zz,yy-.004,.012,.012,.008,silver,0,'metal');
     twinkles.push(xx,yy,zz);
     mesh(dot,xx,zz,yy,.0058,.0058,.005,white,0,'filament');
     mesh(bead,xx,zz,yy-.011,.006,.006,.007,0xfff5dc,0,'prism');
     mesh(prism,xx,zz,yy,1,1,1,[0xe9ecf2,0xc2d1db,0xffefc9][i%3],i*1.54,'crystalTip');
    }else mesh(dot,xx,zz,yy,.003,.003,.004,silver,0,'metal');
   });
  });
 }

 {
  layer="light_04";const x=2.937,z=10.68,top=2.562;
  floralPlate(x,z,.406,'bed');
  C(x,z,.12,H-.061,.03,silver,'metal');
  O(x,z,.115,.115,H-.061,.019,silver,0,'metal');
  C(x,z,.005,top,.076,silver,'metal');
  C(x,z,.011,top-.165,.165,silver,'metal');
  C(x,z,.048,top-.17,.05,silver,'metal');
  for(let i=0;i<8;i++){
   const p=polar(.151,i*PI/4,top-.187);
   mesh(arc(V(0,top-.14,0),p,.014,.003,4),x,z,0,1,1,1,silver,0,'metal');
   C(x+p.x,z+p.z,.023,p.y-.027,.03,0xb19973,'metal');
   O(x+p.x,z+p.z,.033,.033,p.y-.054,.065,white,0,'lamp');
  }
  // 贝片轻微弯曲，内层偏暖、外层珠白，转角按序变化。
  const disk=new T.CircleGeometry(1,16),pos=disk.attributes.position;
  pos.setZ(0,.104);
  for(let i=1;i<pos.count;i++)pos.setZ(i,.032*Math.cos(3*TAU*(i-1)/16));
  disk.computeVertexNormals();
  const link=new T.TorusGeometry(.005,.00069,3,7);
  const tiers=[[.097,13,7],[.151,18,6],[.203,24,5],[.2574,31,4]];
  tiers.forEach(([r,n,count],k)=>{
   const rail=top-.092-k*.025,step=.059;
   const metalBand=lathe([[r-.002,-.005],[r,-.005],[r,.005],[r-.002,.005],[r-.002,-.005]],56);
   mesh(metalBand,x,z,rail,1,1,1,silver,0,'metal');
   for(let j=0;j<4;j++)
    mesh(arc(V(0,top-.103,0),polar(r,j*PI/2,rail),0,.002,1),x,z,0,1,1,1,silver,0,'metal');
   for(let j=0;j<n;j++){
    const a=(j+.35*k)*TAU/n,p=polar(r,a,0),X=x+p.x,Z=z+p.z;
    const first=rail-.049+(j%2===0?.017:0);
    mesh(needle,X,Z,(rail+first+.025)/2,.0016,.0016,rail-first-.023,silver,0,'metal');
    for(let i=0;i<count;i++){
     const y=first-i*step,rot=PI/2-a+1.18*Math.sin(25.77*j+32.55*i+101.9*k);
     mesh(link,X,Z,y+.0295,1,1,1,0x9d9995,rot+.52,'metal');
     mesh(disk,X,Z,y,.024,.024,.025,[0xfff3d4,0xfffbf3,0xf2ead5,0xfaf9ed,0xefeddf][(7*j+11*i+k)%5],rot,'capiz',.09*Math.sin(i+j));
    }
   }
  });
 }

 {
  layer="light_09";const x=1.49,z=5.36,top=2.56;
  floralPlate(x,z,.292,'closet');
  const base=lathe([[.002,-.044],[.017,-.039],[.022,-.031],[.045,-.021],[.05,-.014],[.056,-.012],[.056,0]],28);
  mesh(base,x,z,H-.03,1,1,1,rose,0,'metal');
  for(let i=0;i<3;i++)mesh(new T.TorusGeometry(.011,.0027,5,13),x,z,H-.082-i*.023,1,1,1.37,rose,i*PI/2,'metal');
  C(x,z,.009,top-.407,.408,rose,'metal');
  C(x,z,.087,top-.423,.033,rose,'metal');
  C(x,z,.089,top-.421,.004,bronze,'metal');
  // 宽条带由中心曲线和沿途的扭转角生成，绕线、弓形结和垂带均为实际曲面。
  function ribbon(points,width,angle,twist,finish=peach,axis=V(0,0,1),steps=18){
   const c=new T.CatmullRomCurve3(points.map(p=>V(...p)));
   const pts=[],faces=[];
   for(let i=0;i<=steps;i++){
    const t=i/steps,q=c.getPoint(t),tangent=c.getTangent(t);
    const dir=axis.clone().addScaledVector(tangent,-axis.dot(tangent)).normalize().applyAxisAngle(tangent,twist(t));
    const half=.5*(typeof width==='number'?width:width(t));
    for(let side of [-1,1])pts.push(...q.clone().addScaledVector(dir,side*half).toArray());
    if(i){let u=i*2;faces.push(u-2,u-1,u,u,u-1,u+1)}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(faces);g.computeVertexNormals();
   mesh(g,x,z,top,1,1,1,finish,angle,'ribbon');
  }
  for(let a of [0,PI]){
   ribbon([[.003,-.036,0],[.028,-.064,0],[0,-.112,0],[-.044,-.197,0],[.042,-.300,0],[.014,-.395,0]],.016,a,t=>.25+2.1*PI*t,peach,V(0,0,1),32);
   ribbon([[.003,-.105,0],[.047,-.112,.003],[.061,-.092,-.01],[.084,-.086,0]],.012,a,t=>2.1*t,rose);
  }
  C(x,z,.028,top-.118,.015,rose,'metal');
  const candle=lathe([[.009,0],[.015,.012],[.016,.025],[.014,.039],[.005,.056],[.0001,.067]],14);
  for(let i=0;i<5;i++){
   const a=i*TAU/5+.2,p=polar(.208,a,0),X=x+p.x,Z=z+p.z;
   const arm=new T.CatmullRomCurve3([V(.02,-.399,0),V(.05,-.327,0),V(.18,-.386,0),V(.208,-.333,0)]);
   mesh(new T.TubeGeometry(arm,21,.0043,7),x,z,top,1,1,1,peach,-a,'metal');
   ribbon([[.009,-.395,0],[.055,-.349,0],[.14,-.412,.009],[.202,-.406,0],[.225,-.367,0]],.015,-a,t=>.95*Math.sin(t*TAU),rose);
   for(let sign of [-1,1]){
    ribbon([[.222,-.367,0],[.239,-.337,.039*sign],[.248,-.355,.061*sign],[.244,-.384,.045*sign],[.222,-.369,0]],.016,-a,t=>t*PI+.33,peach,V(1,0,0));
    ribbon([[.226,-.368,0],[.251,-.414,.014*sign],[.246,-.466,.036*sign],[.2668,-.5197+(sign+1)*.009,.047*sign]],.015,-a,t=>.5+2*t,rose);
   }
   const knot=polar(.226,a,top-.368);mesh(dot,x+knot.x,z+knot.z,knot.y,.011,.013,.011,rose,-a,'metal');
   C(X,Z,.026,top-.333,.054,peach,'metal');
   mesh(candle,X,Z,top-.28,1,1,1,white,0,'candleClear');
   O(X,Z,.016,.016,top-.258,.043,0xfff1cf,0,'filament');
   for(let j=0;j<4;j++){
    const b=j*PI/2;
    const local=(r,y)=>[.208+r*Math.cos(b),y,r*Math.sin(b)];
    ribbon([local(0,-.334),local(.015,-.328),local(.023,-.30),local(.035,-.296)],t=>.001+.016*Math.sin(t*PI),-a,t=>.08,rose,V(-Math.sin(b),0,Math.cos(b)),8);
   }
   for(let sign of [-1,1]){
    let b=sign===1?-.037:-.421;
    ribbon([[.001,b,0],[.016,b+sign*.005,0],[.028,b+sign*.029,0],[.041,b+sign*.034,0]],t=>.001+.021*Math.sin(t*PI),-a,t=>0,peach,V(0,0,1),8);
   }
  }
 }
}

{
 const previous=layer, brass=0xd2a85e, shadowGold=0x906c39, bronze=0x5b412e
 material('lilyGlass',{roughness:.24,emissive:0xfff9f1,emissiveIntensity:.46})
 material('celadon',{roughness:.31,emissive:0xfff5a5,emissiveIntensity:.083})
 // 贝壳灯罩的拼片与珠光纹，使用本地独立的固定种子。
 const shell=texture(256,(ctx,s)=>{
  let state=87
  const r=()=>((state=state*16807%2147483647)/2147483647)
  ctx.fillStyle='#faf5ef';ctx.fillRect(0,0,s,s)
  for(let k=0;k<134;k++){
   const x=r()*s,y=r()*s,radius=16+r()*32,start=r()*TAU
   ctx.save();ctx.translate(x,y);ctx.rotate(start)
   const grad=ctx.createLinearGradient(-radius,0,radius,0)
   grad.addColorStop(0,'#e2d8ca');grad.addColorStop(.38,'#fffefa');grad.addColorStop(.62,'#f4e9d8');grad.addColorStop(1,'#d4c7b6')
   ctx.fillStyle=grad;ctx.strokeStyle='#bcaf9a';ctx.lineWidth=.9
   ctx.globalAlpha=.65
   ctx.beginPath()
   for(let i=0;i<10;i++){
    const t=TAU*i/10,d=radius*(.7+r()*.3)
    ctx.lineTo(Math.cos(t)*d,.77*Math.sin(t)*d)
   }
   ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()
  }
 })
 material('capizWall',{map:shell,roughness:.39,emissive:0xffdc9a,emissiveIntensity:.24})
 // 纵剖面回转。灯罩的内外表面沿同一轮廓生成，保持开口与薄边。
 function turn(x,z,h,profile,col,mat='brass',count=32,bend=null,side=false){
  const g=new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),count)
  if(bend){
   const p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i),w=p.getZ(i)
    const [s,dy]=bend(Math.atan2(u,w),v)
    p.setXYZ(i,u*s,v+dy,w*s)
   }
   g.computeVertexNormals()
   const n=g.attributes.normal
   for(let i=0;i<profile.length;i++){
    const j=i+count*profile.length,b=V().fromBufferAttribute(n,i).add(V().fromBufferAttribute(n,j)).normalize()
    for(const k of [i,j])n.setXYZ(k,b.x,b.y,b.z)
   }
  }
  mesh(g,x,z,h,1,1,1,col,0,mat,0,side?-PI/2:0)
 }
 function fitting(x,z,h,coords,r=.005,col=brass,segments=28){
  const path=new T.CatmullRomCurve3(coords.map(([a,b])=>V(a,b,0)))
  mesh(new T.TubeGeometry(path,segments,r,8,false),x,z,h,1,1,1,col,0,'brass')
 }
 function tip(x,z,h,d,col=brass){O(x,z,d,d,h,d,col,0,'brass')}
 function plate(x,z,h,d,thk,col,mat='brass'){
  mesh(cyl,x+thk/2,z,h,d,d,thk,col,0,mat,0,-PI/2)
 }
 // 玄关铃兰。底座 120 × 170，灯罩直径 150，离墙 180，总高 450 mm。
 {
  layer='cab13_light07H'
  const x=5.291,z=6.602,h=1.668,axis=x+.105
  const back=new T.Shape()
  back.absarc(0,.025,.058,0,PI,false);back.lineTo(-.058,-.025)
  back.absarc(0,-.025,.058,PI,TAU,false);back.closePath()
  mesh(new T.ExtrudeGeometry(back,{depth:.012,steps:1,curveSegments:14,bevelSize:.002,bevelThickness:.002,bevelSegments:2}),x+.002,z,h,1,1,1,0x784736,PI/2,'walnut')
  for(const s of [-1,1]){
   tip(x+.016,z+s*.043,h,.009)
   plate(x+.015,z,h+s*.039,.010,.009,shadowGold)
  }
  fitting(x,z,h,[[.0235,-.147],[.0235,.037],[.0235,.212],[.027,.244],[.042,.266],[.064,.2745],[.086,.266],[.101,.244],[.105,.212],[.105,.153]],.0055,brass,50)
  tip(x+.0235,z,h-.147,.046)
  turn(axis,z,h,[[0,.118],[.034,.118],[.034,.125],[.026,.127],[.023,.134],[.015,.14],[.008,.142],[.01,.147],[.009,.151],[.005,.153],[0,.153]],brass)
  turn(axis,z,h,[[.021,.121],[.031,.116],[.047,.107],[.060,.094],[.069,.079],[.074,.062],[.075,.048],[.074,.034],[.069,.017],[.061,.001],[.058,-.009],[.060,-.016],[.068,-.023],[.069,-.026],[.066,-.028],[.056,-.018],[.054,-.009],[.056,.001],[.065,.017],[.07,.034],[.071,.048],[.07,.062],[.065,.079],[.056,.094],[.044,.105],[.019,.116],[.021,.121]].reverse(),0xfffcf5,'lilyGlass',72,(a,v)=>{
   const f=clamp((.008-v)/.032,0,1)**2*Math.cos(a*9)
   return [1+.045*f,.006*f]
  })
  O(axis,z,.056,.056,h+.048,.071,0xfff9eb,0,'lamp')
 }
 // 主卧 1 号拱龛。胡桃色木座、弯管、吊环与绿陶瓷罩。320 mm 为整灯水平跨度，250 mm 不计拉线。
 {
  layer='cab1_light08H'
  const x=3.238,z=7.8905,h=1.849,axis=x+.232
  turn(x,z,h,[[0,0],[.047,0],[.049,.003],[.049,.014],[.048,.018],[.045,.021],[.044,.019],[.042,.023],[.034,.026],[0,.026]],0x644331,'walnut',36,null,true)
  plate(x+.025,z,h,.026,.008,shadowGold)
  tip(x+.033,z,h,.019)
  fitting(x,z,h,[[.033,0],[.062,.007],[.087,.032],[.112,.099],[.138,.166],[.161,.190],[.191,.196],[.232,.196]],.0046,0xb7904e,40)
  tip(axis,z,h+.196,.010)
  for(const [b,w,d,elong] of [[.19,.006,.0017,1],[.175,.006,.0016,1.96],[.16,.005,.0015,1.12]]){
   mesh(new T.TorusGeometry(w,d,6,16),axis,z,h+b,1,1,elong,brass,b===.175?0:PI/2,'brass')
  }
  turn(axis,z,h,[[0,.099],[.028,.099],[.026,.106],[.021,.109],[.020,.116],[.024,.119],[.024,.122],[.018,.127],[.013,.139],[.012,.147],[.006,.148],[.006,.156],[0,.156]],bronze)
  turn(axis,z,h,[[.018,.104],[.030,.101],[.041,.092],[.052,.08],[.063,.061],[.071,.044],[.079,.034],[.085,.035],[.084,.03],[.075,.028],[.066,.04],[.057,.058],[.047,.076],[.037,.088],[.017,.098],[.018,.104]].reverse(),0x9b9c5a,'celadon',96,(a,v)=>{
   const f=Math.cos(a*12),l=clamp((.106-v)/.07,0,1)
   return [1+(.012+.023*l)*f,.0038*f*l**3]
  })
  C(axis,z,.032,h+.047,.055,0xfff9de,'lamp')
  O(axis,z,.059,.059,h+.015,.070,0xfff9ea,0,'lamp')
  C(x+.011,z,.0019,h-.305,.257,0xc49e5a,'brass')
  for(let j=0;j<39;j++)mesh(new T.OctahedronGeometry(.002),x+.011,z,h-.05-.0066*j,1,1,1,brass,0,'brass')
  tip(x+.011,z,h-.309,.019)
 }
 // 床头法式贝壳壁灯。离墙 285，底盘直径 140，锥罩直径 190，灯高 240 mm。
 layer='lighting'
 for(const z of [9.24,12.01]){
  layer=z<10?"light_10a":"light_10b"; const x=1.38,h=1.88,axis=x+.19
  turn(x,z,h,[[0,0],[.066,0],[.070,.003],[.070,.008],[.068,.011],[.063,.012],[.064,.014],[.062,.017],[.058,.018],[.057,.021],[.049,.022],[.037,.024],[.031,.030],[.018,.034],[.011,.036],[.011,.044],[0,.044]],brass,'brass',40,null,true)
  for(const s of [-1,1])tip(x+.023,z+s*.048,h,.011,shadowGold)
  fitting(x,z,h,[[.038,0],[.046,-.012],[.051,-.051],[.067,-.089],[.091,-.109],[.119,-.115],[.153,-.11],[.18,-.087],[.19,-.051]],.005,brass,34)
  turn(axis,z,h,[[0,-.059],[.007,-.059],[.006,-.053],[.011,-.05],[.011,-.046],[.009,-.044],[.018,-.041],[.022,-.037],[.022,-.029],[.026,-.028],[.026,-.023],[0,-.023]],brass)
  turn(axis,z,h,[[.092,-.029],[.095,-.029],[.054,.12],[.051,.12],[.092,-.029]],0xfffcf2,'capizWall',48)
  for(const [b,r] of [[-.028,.0934],[.1185,.053]])mesh(new T.TorusGeometry(r,.00125,6,48),axis,z,h+b,1,1,1,0xf3e3ca,0,'capizWall',PI/2)
  C(axis,z,.027,h-.025,.04,0xd6c8ae,'metal')
  O(axis,z,.058,.058,h+.047,.079,0xfff1cc,0,'lamp')
 }
 layer=previous
}

{
 const x=2.30, z=8.52, y=1.94, a=0xbe9450,b=0xe1bc74,shade=0x936735;
 layer='trim';
 frame(x,z+.008,1.626,2.066,.214,0,0xf4eee2);
 // 法式双层线框，内线四角做反圆角。
 const r=.083,left=x-.708,right=x+.708,bt=.325,top=2.186;
 for(let i of [left,right])B(i,z+.008,.012,.013,bt+r,top-bt-2*r,white);
 for(let j of [bt,top])B(x,z+.008,right-left-2*r,.013,j-.006,.012,white);
 for(let [i,s] of [[left,1],[right,-1]])for(let [j,t] of [[bt,1],[top,-1]]){
  let ps=Array.from({length:13},(_,k)=>V(i+s*r*Math.cos(k*PI/24),j+t*r*Math.sin(k*PI/24),z+.008));
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ps),12,.007,6),0,0,0,1,1,1,white);
  // 角部叶饰。
  for(let k=0;k<5;k++){
   const u=k*PI/8;
   mesh(ball,i+s*.067*Math.cos(u),z+.012,j+t*.067*Math.sin(u),.028,.014,.012,cream,0,'plain',0,u*s*t)
  }
 }
 layer='light_05';
 // YB304-4，灯杆含端饰共 760、底盘直径 120、突出 150 mm。
 const plate=(d,h,off,c)=>mesh(cyl,x,z+off,y,d,d,h,c,0,'brass',PI/2);
 plate(.12,.018,.009,a);plate(.116,.004,.02,shade);plate(.111,.005,.023,b);plate(.103,.004,.026,a);
 plate(.03,.009,.03,b);plate(.013,.086,.076,a);plate(.021,.008,.112,b);
 for(let i of [-1,1])O(x,z+.029,.009,.009,y+i*.041,.009,b,0,'brass');
 const rod=(cx,len,dia,color)=>mesh(cyl,cx,z+.12,y,dia,dia,len,color,0,'brass',0,PI/2);
 rod(x,.723,.015,a);
 for(let i of [-1,1]){
  for(const [r,d,l,c] of [[.356,.018,.006,b],[.363,.021,.004,shade],[.368,.018,.006,b],[.374,.011,.006,a]])rod(x+i*r,l,d,c);
  O(x+i*.375,z+.12,.010,.012,y,.012,b,0,'brass')
 }
 const profile=[[0,-49],[26,-49],[29,-48],[30,-45],[26,-42],[21,-38],[18,-32],[18,-15],[20,-12],[22,-10],[22,-7],[19,-5],[21,0],[20,4],[16,7],[14,12],[14,15],[16,17],[16,20],[9,21],[7,24],[0,24]];
 const shell=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/1000,h/1000)),32);
 for(let dx of [-.315,-.105,.105,.315]){
  mesh(shell,x+dx,z+.120,y,1,1,1,a,0,'brass');
  O(x+dx,z+.12,.014,.014,y+.027,.014,b,0,'brass');
  for(let [h,w,col] of [[-.048,.058,b],[-.04,.049,shade],[-.012,.04,b],[.004,.041,b],[.016,.031,shade]])C(x+dx,z+.120,w,y+h,.002,col,'brass');
  C(x+dx,z+.120,.044,y-.050,.001,0xffefbd,'lamp')
 }
}

for(const id of ['crystalTip','pendantIce','prism'])mats[id].defines.LIGHT_CUT=1;
for(const id of ['smokeGlass','flutedGlass'])mats[id].defines.CASE_GLASS=1;
mats.steel.defines.BRUSHED_STEEL=1;

layer='lighting';
for(const z of [1.29,3.38]){
 B(8.877,z,.603,.603,2.678,.022,cream);
 B(8.877,z,.571,.571,2.674,.006,0xf7fffe,0,'lamp')
}


// Offline geometry evaluated in Blender. Units m, source coordinate frame kept for cutaways.
material('ornament',{roughness:.72});
const surfaceReady=[];
(()=>{
/* (The MIT License)

Copyright (C) 2014-2017 by Vitaly Puzrin and Andrei Tuputcyn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
 */
 const unpackParts=(()=>{const modules=[function(module,exports,rq){
'use strict';


var zlib_inflate = rq(1);
var utils        = rq(2);
var strings      = rq(7);
var c            = rq(8);
var msg          = rq(9);
var ZStream      = rq(10);
var GZheader     = rq(11);

var toString = Object.prototype.toString;

/**
 * class Inflate
 *
 * Generic JS-style wrapper for zlib calls. If you don't need
 * streaming behaviour - use more simple functions: [[inflate]]
 * and [[inflateRaw]].
 **/

/* internal
 * inflate.chunks -> Array
 *
 * Chunks of output data, if [[Inflate#onData]] not overridden.
 **/

/**
 * Inflate.result -> Uint8Array|Array|String
 *
 * Uncompressed result, generated by default [[Inflate#onData]]
 * and [[Inflate#onEnd]] handlers. Filled after you push last chunk
 * (call [[Inflate#push]] with `Z_FINISH` / `true` param) or if you
 * push a chunk with explicit flush (call [[Inflate#push]] with
 * `Z_SYNC_FLUSH` param).
 **/

/**
 * Inflate.err -> Number
 *
 * Error code after inflate finished. 0 (Z_OK) on success.
 * Should be checked if broken data possible.
 **/

/**
 * Inflate.msg -> String
 *
 * Error message, if [[Inflate.err]] != 0
 **/


/**
 * new Inflate(options)
 * - options (Object): zlib inflate options.
 *
 * Creates new inflator instance with specified params. Throws exception
 * on bad params. Supported options:
 *
 * - `windowBits`
 * - `dictionary`
 *
 * [http://zlib.net/manual.html#Advanced](http://zlib.net/manual.html#Advanced)
 * for more information on these.
 *
 * Additional options, for internal needs:
 *
 * - `chunkSize` - size of generated data chunks (16K by default)
 * - `raw` (Boolean) - do raw inflate
 * - `to` (String) - if equal to 'string', then result will be converted
 *   from utf8 to utf16 (javascript) string. When string output requested,
 *   chunk length can differ from `chunkSize`, depending on content.
 *
 * By default, when no options set, autodetect deflate/gzip data format via
 * wrapper header.
 *
 * ##### Example:
 *
 * ```javascript
 * var pako = require('pako')
 *   , chunk1 = Uint8Array([1,2,3,4,5,6,7,8,9])
 *   , chunk2 = Uint8Array([10,11,12,13,14,15,16,17,18,19]);
 *
 * var inflate = new pako.Inflate({ level: 3});
 *
 * inflate.push(chunk1, false);
 * inflate.push(chunk2, true);  // true -> last chunk
 *
 * if (inflate.err) { throw new Error(inflate.err); }
 *
 * console.log(inflate.result);
 * ```
 **/
function Inflate(options) {
  if (!(this instanceof Inflate)) return new Inflate(options);

  this.options = utils.assign({
    chunkSize: 16384,
    windowBits: 0,
    to: ''
  }, options || {});

  var opt = this.options;

  // Force window size for `raw` data, if not set directly,
  // because we have no header for autodetect.
  if (opt.raw && (opt.windowBits >= 0) && (opt.windowBits < 16)) {
    opt.windowBits = -opt.windowBits;
    if (opt.windowBits === 0) { opt.windowBits = -15; }
  }

  // If `windowBits` not defined (and mode not raw) - set autodetect flag for gzip/deflate
  if ((opt.windowBits >= 0) && (opt.windowBits < 16) &&
      !(options && options.windowBits)) {
    opt.windowBits += 32;
  }

  // Gzip header has no info about windows size, we can do autodetect only
  // for deflate. So, if window size not set, force it to max when gzip possible
  if ((opt.windowBits > 15) && (opt.windowBits < 48)) {
    // bit 3 (16) -> gzipped data
    // bit 4 (32) -> autodetect gzip/deflate
    if ((opt.windowBits & 15) === 0) {
      opt.windowBits |= 15;
    }
  }

  this.err    = 0;      // error code, if happens (0 = Z_OK)
  this.msg    = '';     // error message
  this.ended  = false;  // used to avoid multiple onEnd() calls
  this.chunks = [];     // chunks of compressed data

  this.strm   = new ZStream();
  this.strm.avail_out = 0;

  var status  = zlib_inflate.inflateInit2(
    this.strm,
    opt.windowBits
  );

  if (status !== c.Z_OK) {
    throw new Error(msg[status]);
  }

  this.header = new GZheader();

  zlib_inflate.inflateGetHeader(this.strm, this.header);

  // Setup dictionary
  if (opt.dictionary) {
    // Convert data if needed
    if (typeof opt.dictionary === 'string') {
      opt.dictionary = strings.string2buf(opt.dictionary);
    } else if (toString.call(opt.dictionary) === '[object ArrayBuffer]') {
      opt.dictionary = new Uint8Array(opt.dictionary);
    }
    if (opt.raw) { //In raw mode we need to set the dictionary early
      status = zlib_inflate.inflateSetDictionary(this.strm, opt.dictionary);
      if (status !== c.Z_OK) {
        throw new Error(msg[status]);
      }
    }
  }
}

/**
 * Inflate#push(data[, mode]) -> Boolean
 * - data (Uint8Array|Array|ArrayBuffer|String): input data
 * - mode (Number|Boolean): 0..6 for corresponding Z_NO_FLUSH..Z_TREE modes.
 *   See constants. Skipped or `false` means Z_NO_FLUSH, `true` means Z_FINISH.
 *
 * Sends input data to inflate pipe, generating [[Inflate#onData]] calls with
 * new output chunks. Returns `true` on success. The last data block must have
 * mode Z_FINISH (or `true`). That will flush internal pending buffers and call
 * [[Inflate#onEnd]]. For interim explicit flushes (without ending the stream) you
 * can use mode Z_SYNC_FLUSH, keeping the decompression context.
 *
 * On fail call [[Inflate#onEnd]] with error code and return false.
 *
 * We strongly recommend to use `Uint8Array` on input for best speed (output
 * format is detected automatically). Also, don't skip last param and always
 * use the same type in your code (boolean or number). That will improve JS speed.
 *
 * For regular `Array`-s make sure all elements are [0..255].
 *
 * ##### Example
 *
 * ```javascript
 * push(chunk, false); // push one of data chunks
 * ...
 * push(chunk, true);  // push last chunk
 * ```
 **/
Inflate.prototype.push = function (data, mode) {
  var strm = this.strm;
  var chunkSize = this.options.chunkSize;
  var dictionary = this.options.dictionary;
  var status, _mode;
  var next_out_utf8, tail, utf8str;

  // Flag to properly process Z_BUF_ERROR on testing inflate call
  // when we check that all output data was flushed.
  var allowBufError = false;

  if (this.ended) { return false; }
  _mode = (mode === ~~mode) ? mode : ((mode === true) ? c.Z_FINISH : c.Z_NO_FLUSH);

  // Convert data if needed
  if (typeof data === 'string') {
    // Only binary strings can be decompressed on practice
    strm.input = strings.binstring2buf(data);
  } else if (toString.call(data) === '[object ArrayBuffer]') {
    strm.input = new Uint8Array(data);
  } else {
    strm.input = data;
  }

  strm.next_in = 0;
  strm.avail_in = strm.input.length;

  do {
    if (strm.avail_out === 0) {
      strm.output = new utils.Buf8(chunkSize);
      strm.next_out = 0;
      strm.avail_out = chunkSize;
    }

    status = zlib_inflate.inflate(strm, c.Z_NO_FLUSH);    /* no bad return value */

    if (status === c.Z_NEED_DICT && dictionary) {
      status = zlib_inflate.inflateSetDictionary(this.strm, dictionary);
    }

    if (status === c.Z_BUF_ERROR && allowBufError === true) {
      status = c.Z_OK;
      allowBufError = false;
    }

    if (status !== c.Z_STREAM_END && status !== c.Z_OK) {
      this.onEnd(status);
      this.ended = true;
      return false;
    }

    if (strm.next_out) {
      if (strm.avail_out === 0 || status === c.Z_STREAM_END || (strm.avail_in === 0 && (_mode === c.Z_FINISH || _mode === c.Z_SYNC_FLUSH))) {

        if (this.options.to === 'string') {

          next_out_utf8 = strings.utf8border(strm.output, strm.next_out);

          tail = strm.next_out - next_out_utf8;
          utf8str = strings.buf2string(strm.output, next_out_utf8);

          // move tail
          strm.next_out = tail;
          strm.avail_out = chunkSize - tail;
          if (tail) { utils.arraySet(strm.output, strm.output, next_out_utf8, tail, 0); }

          this.onData(utf8str);

        } else {
          this.onData(utils.shrinkBuf(strm.output, strm.next_out));
        }
      }
    }

    // When no more input data, we should check that internal inflate buffers
    // are flushed. The only way to do it when avail_out = 0 - run one more
    // inflate pass. But if output data not exists, inflate return Z_BUF_ERROR.
    // Here we set flag to process this error properly.
    //
    // NOTE. Deflate does not return error in this case and does not needs such
    // logic.
    if (strm.avail_in === 0 && strm.avail_out === 0) {
      allowBufError = true;
    }

  } while ((strm.avail_in > 0 || strm.avail_out === 0) && status !== c.Z_STREAM_END);

  if (status === c.Z_STREAM_END) {
    _mode = c.Z_FINISH;
  }

  // Finalize on the last chunk.
  if (_mode === c.Z_FINISH) {
    status = zlib_inflate.inflateEnd(this.strm);
    this.onEnd(status);
    this.ended = true;
    return status === c.Z_OK;
  }

  // callback interim results if Z_SYNC_FLUSH.
  if (_mode === c.Z_SYNC_FLUSH) {
    this.onEnd(c.Z_OK);
    strm.avail_out = 0;
    return true;
  }

  return true;
};


/**
 * Inflate#onData(chunk) -> Void
 * - chunk (Uint8Array|Array|String): output data. Type of array depends
 *   on js engine support. When string output requested, each chunk
 *   will be string.
 *
 * By default, stores data blocks in `chunks[]` property and glue
 * those in `onEnd`. Override this handler, if you need another behaviour.
 **/
Inflate.prototype.onData = function (chunk) {
  this.chunks.push(chunk);
};


/**
 * Inflate#onEnd(status) -> Void
 * - status (Number): inflate status. 0 (Z_OK) on success,
 *   other if not.
 *
 * Called either after you tell inflate that the input stream is
 * complete (Z_FINISH) or should be flushed (Z_SYNC_FLUSH)
 * or if an error happened. By default - join collected chunks,
 * free memory and fill `results` / `err` properties.
 **/
Inflate.prototype.onEnd = function (status) {
  // On success - join
  if (status === c.Z_OK) {
    if (this.options.to === 'string') {
      // Glue & convert here, until we teach pako to send
      // utf8 aligned strings to onData
      this.result = this.chunks.join('');
    } else {
      this.result = utils.flattenChunks(this.chunks);
    }
  }
  this.chunks = [];
  this.err = status;
  this.msg = this.strm.msg;
};


/**
 * inflate(data[, options]) -> Uint8Array|Array|String
 * - data (Uint8Array|Array|String): input data to decompress.
 * - options (Object): zlib inflate options.
 *
 * Decompress `data` with inflate/ungzip and `options`. Autodetect
 * format via wrapper header by default. That's why we don't provide
 * separate `ungzip` method.
 *
 * Supported options are:
 *
 * - windowBits
 *
 * [http://zlib.net/manual.html#Advanced](http://zlib.net/manual.html#Advanced)
 * for more information.
 *
 * Sugar (options):
 *
 * - `raw` (Boolean) - say that we work with raw stream, if you don't wish to specify
 *   negative windowBits implicitly.
 * - `to` (String) - if equal to 'string', then result will be converted
 *   from utf8 to utf16 (javascript) string. When string output requested,
 *   chunk length can differ from `chunkSize`, depending on content.
 *
 *
 * ##### Example:
 *
 * ```javascript
 * var pako = require('pako')
 *   , input = pako.deflate([1,2,3,4,5,6,7,8,9])
 *   , output;
 *
 * try {
 *   output = pako.inflate(input);
 * } catch (err)
 *   console.log(err);
 * }
 * ```
 **/
function inflate(input, options) {
  var inflator = new Inflate(options);

  inflator.push(input, true);

  // That will never happens, if you don't cheat with options :)
  if (inflator.err) { throw inflator.msg || msg[inflator.err]; }

  return inflator.result;
}


/**
 * inflateRaw(data[, options]) -> Uint8Array|Array|String
 * - data (Uint8Array|Array|String): input data to decompress.
 * - options (Object): zlib inflate options.
 *
 * The same as [[inflate]], but creates raw data, without wrapper
 * (header and adler32 crc).
 **/
function inflateRaw(input, options) {
  options = options || {};
  options.raw = true;
  return inflate(input, options);
}


/**
 * ungzip(data[, options]) -> Uint8Array|Array|String
 * - data (Uint8Array|Array|String): input data to decompress.
 * - options (Object): zlib inflate options.
 *
 * Just shortcut to [[inflate]], because it autodetects format
 * by header.content. Done for convenience.
 **/


exports.Inflate = Inflate;
exports.inflate = inflate;
exports.inflateRaw = inflateRaw;
exports.ungzip  = inflate;

},
function(module,exports,rq){
'use strict';

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

var utils         = rq(2);
var adler32       = rq(3);
var crc32         = rq(4);
var inflate_fast  = rq(5);
var inflate_table = rq(6);

var CODES = 0;
var LENS = 1;
var DISTS = 2;

/* Public constants ==========================================================*/
/* ===========================================================================*/


/* Allowed flush values; see deflate() and inflate() below for details */
//var Z_NO_FLUSH      = 0;
//var Z_PARTIAL_FLUSH = 1;
//var Z_SYNC_FLUSH    = 2;
//var Z_FULL_FLUSH    = 3;
var Z_FINISH        = 4;
var Z_BLOCK         = 5;
var Z_TREES         = 6;


/* Return codes for the compression/decompression functions. Negative values
 * are errors, positive values are used for special but normal events.
 */
var Z_OK            = 0;
var Z_STREAM_END    = 1;
var Z_NEED_DICT     = 2;
//var Z_ERRNO         = -1;
var Z_STREAM_ERROR  = -2;
var Z_DATA_ERROR    = -3;
var Z_MEM_ERROR     = -4;
var Z_BUF_ERROR     = -5;
//var Z_VERSION_ERROR = -6;

/* The deflate compression method */
var Z_DEFLATED  = 8;


/* STATES ====================================================================*/
/* ===========================================================================*/


var    HEAD = 1;       /* i: waiting for magic header */
var    FLAGS = 2;      /* i: waiting for method and flags (gzip) */
var    TIME = 3;       /* i: waiting for modification time (gzip) */
var    OS = 4;         /* i: waiting for extra flags and operating system (gzip) */
var    EXLEN = 5;      /* i: waiting for extra length (gzip) */
var    EXTRA = 6;      /* i: waiting for extra bytes (gzip) */
var    NAME = 7;       /* i: waiting for end of file name (gzip) */
var    COMMENT = 8;    /* i: waiting for end of comment (gzip) */
var    HCRC = 9;       /* i: waiting for header crc (gzip) */
var    DICTID = 10;    /* i: waiting for dictionary check value */
var    DICT = 11;      /* waiting for inflateSetDictionary() call */
var        TYPE = 12;      /* i: waiting for type bits, including last-flag bit */
var        TYPEDO = 13;    /* i: same, but skip check to exit inflate on new block */
var        STORED = 14;    /* i: waiting for stored size (length and complement) */
var        COPY_ = 15;     /* i/o: same as COPY below, but only first time in */
var        COPY = 16;      /* i/o: waiting for input or output to copy stored block */
var        TABLE = 17;     /* i: waiting for dynamic block table lengths */
var        LENLENS = 18;   /* i: waiting for code length code lengths */
var        CODELENS = 19;  /* i: waiting for length/lit and distance code lengths */
var            LEN_ = 20;      /* i: same as LEN below, but only first time in */
var            LEN = 21;       /* i: waiting for length/lit/eob code */
var            LENEXT = 22;    /* i: waiting for length extra bits */
var            DIST = 23;      /* i: waiting for distance code */
var            DISTEXT = 24;   /* i: waiting for distance extra bits */
var            MATCH = 25;     /* o: waiting for output space to copy string */
var            LIT = 26;       /* o: waiting for output space to write literal */
var    CHECK = 27;     /* i: waiting for 32-bit check value */
var    LENGTH = 28;    /* i: waiting for 32-bit length (gzip) */
var    DONE = 29;      /* finished check, done -- remain here until reset */
var    BAD = 30;       /* got a data error -- remain here until reset */
var    MEM = 31;       /* got an inflate() memory error -- remain here until reset */
var    SYNC = 32;      /* looking for synchronization bytes to restart inflate() */

/* ===========================================================================*/



var ENOUGH_LENS = 852;
var ENOUGH_DISTS = 592;
//var ENOUGH =  (ENOUGH_LENS+ENOUGH_DISTS);

var MAX_WBITS = 15;
/* 32K LZ77 window */
var DEF_WBITS = MAX_WBITS;


function zswap32(q) {
  return  (((q >>> 24) & 0xff) +
          ((q >>> 8) & 0xff00) +
          ((q & 0xff00) << 8) +
          ((q & 0xff) << 24));
}


function InflateState() {
  this.mode = 0;             /* current inflate mode */
  this.last = false;          /* true if processing last block */
  this.wrap = 0;              /* bit 0 true for zlib, bit 1 true for gzip */
  this.havedict = false;      /* true if dictionary provided */
  this.flags = 0;             /* gzip header method and flags (0 if zlib) */
  this.dmax = 0;              /* zlib header max distance (INFLATE_STRICT) */
  this.check = 0;             /* protected copy of check value */
  this.total = 0;             /* protected copy of output count */
  // TODO: may be {}
  this.head = null;           /* where to save gzip header information */

  /* sliding window */
  this.wbits = 0;             /* log base 2 of requested window size */
  this.wsize = 0;             /* window size or zero if not using window */
  this.whave = 0;             /* valid bytes in the window */
  this.wnext = 0;             /* window write index */
  this.window = null;         /* allocated sliding window, if needed */

  /* bit accumulator */
  this.hold = 0;              /* input bit accumulator */
  this.bits = 0;              /* number of bits in "in" */

  /* for string and stored block copying */
  this.length = 0;            /* literal or length of data to copy */
  this.offset = 0;            /* distance back to copy string from */

  /* for table and code decoding */
  this.extra = 0;             /* extra bits needed */

  /* fixed and dynamic code tables */
  this.lencode = null;          /* starting table for length/literal codes */
  this.distcode = null;         /* starting table for distance codes */
  this.lenbits = 0;           /* index bits for lencode */
  this.distbits = 0;          /* index bits for distcode */

  /* dynamic table building */
  this.ncode = 0;             /* number of code length code lengths */
  this.nlen = 0;              /* number of length code lengths */
  this.ndist = 0;             /* number of distance code lengths */
  this.have = 0;              /* number of code lengths in lens[] */
  this.next = null;              /* next available space in codes[] */

  this.lens = new utils.Buf16(320); /* temporary storage for code lengths */
  this.work = new utils.Buf16(288); /* work area for code table building */

  /*
   because we don't have pointers in js, we use lencode and distcode directly
   as buffers so we don't need codes
  */
  //this.codes = new utils.Buf32(ENOUGH);       /* space for code tables */
  this.lendyn = null;              /* dynamic table for length/literal codes (JS specific) */
  this.distdyn = null;             /* dynamic table for distance codes (JS specific) */
  this.sane = 0;                   /* if false, allow invalid distance too far */
  this.back = 0;                   /* bits back of last unprocessed length/lit */
  this.was = 0;                    /* initial length of match */
}

function inflateResetKeep(strm) {
  var state;

  if (!strm || !strm.state) { return Z_STREAM_ERROR; }
  state = strm.state;
  strm.total_in = strm.total_out = state.total = 0;
  strm.msg = ''; /*Z_NULL*/
  if (state.wrap) {       /* to support ill-conceived Java test suite */
    strm.adler = state.wrap & 1;
  }
  state.mode = HEAD;
  state.last = 0;
  state.havedict = 0;
  state.dmax = 32768;
  state.head = null/*Z_NULL*/;
  state.hold = 0;
  state.bits = 0;
  //state.lencode = state.distcode = state.next = state.codes;
  state.lencode = state.lendyn = new utils.Buf32(ENOUGH_LENS);
  state.distcode = state.distdyn = new utils.Buf32(ENOUGH_DISTS);

  state.sane = 1;
  state.back = -1;
  //Tracev((stderr, "inflate: reset\n"));
  return Z_OK;
}

function inflateReset(strm) {
  var state;

  if (!strm || !strm.state) { return Z_STREAM_ERROR; }
  state = strm.state;
  state.wsize = 0;
  state.whave = 0;
  state.wnext = 0;
  return inflateResetKeep(strm);

}

function inflateReset2(strm, windowBits) {
  var wrap;
  var state;

  /* get the state */
  if (!strm || !strm.state) { return Z_STREAM_ERROR; }
  state = strm.state;

  /* extract wrap request from windowBits parameter */
  if (windowBits < 0) {
    wrap = 0;
    windowBits = -windowBits;
  }
  else {
    wrap = (windowBits >> 4) + 1;
    if (windowBits < 48) {
      windowBits &= 15;
    }
  }

  /* set number of window bits, free window if different */
  if (windowBits && (windowBits < 8 || windowBits > 15)) {
    return Z_STREAM_ERROR;
  }
  if (state.window !== null && state.wbits !== windowBits) {
    state.window = null;
  }

  /* update state and reset the rest of it */
  state.wrap = wrap;
  state.wbits = windowBits;
  return inflateReset(strm);
}

function inflateInit2(strm, windowBits) {
  var ret;
  var state;

  if (!strm) { return Z_STREAM_ERROR; }
  //strm.msg = Z_NULL;                 /* in case we return an error */

  state = new InflateState();

  //if (state === Z_NULL) return Z_MEM_ERROR;
  //Tracev((stderr, "inflate: allocated\n"));
  strm.state = state;
  state.window = null/*Z_NULL*/;
  ret = inflateReset2(strm, windowBits);
  if (ret !== Z_OK) {
    strm.state = null/*Z_NULL*/;
  }
  return ret;
}

function inflateInit(strm) {
  return inflateInit2(strm, DEF_WBITS);
}


/*
 Return state with length and distance decoding tables and index sizes set to
 fixed code decoding.  Normally this returns fixed tables from inffixed.h.
 If BUILDFIXED is defined, then instead this routine builds the tables the
 first time it's called, and returns those tables the first time and
 thereafter.  This reduces the size of the code by about 2K bytes, in
 exchange for a little execution time.  However, BUILDFIXED should not be
 used for threaded applications, since the rewriting of the tables and virgin
 may not be thread-safe.
 */
var virgin = true;

var lenfix, distfix; // We have no pointers in JS, so keep tables separate

function fixedtables(state) {
  /* build fixed huffman tables if first call (may not be thread safe) */
  if (virgin) {
    var sym;

    lenfix = new utils.Buf32(512);
    distfix = new utils.Buf32(32);

    /* literal/length table */
    sym = 0;
    while (sym < 144) { state.lens[sym++] = 8; }
    while (sym < 256) { state.lens[sym++] = 9; }
    while (sym < 280) { state.lens[sym++] = 7; }
    while (sym < 288) { state.lens[sym++] = 8; }

    inflate_table(LENS,  state.lens, 0, 288, lenfix,   0, state.work, { bits: 9 });

    /* distance table */
    sym = 0;
    while (sym < 32) { state.lens[sym++] = 5; }

    inflate_table(DISTS, state.lens, 0, 32,   distfix, 0, state.work, { bits: 5 });

    /* do this just once */
    virgin = false;
  }

  state.lencode = lenfix;
  state.lenbits = 9;
  state.distcode = distfix;
  state.distbits = 5;
}


/*
 Update the window with the last wsize (normally 32K) bytes written before
 returning.  If window does not exist yet, create it.  This is only called
 when a window is already in use, or when output has been written during this
 inflate call, but the end of the deflate stream has not been reached yet.
 It is also called to create a window for dictionary data when a dictionary
 is loaded.

 Providing output buffers larger than 32K to inflate() should provide a speed
 advantage, since only the last 32K of output is copied to the sliding window
 upon return from inflate(), and since all distances after the first 32K of
 output will fall in the output data, making match copies simpler and faster.
 The advantage may be dependent on the size of the processor's data caches.
 */
function updatewindow(strm, src, end, copy) {
  var dist;
  var state = strm.state;

  /* if it hasn't been done already, allocate space for the window */
  if (state.window === null) {
    state.wsize = 1 << state.wbits;
    state.wnext = 0;
    state.whave = 0;

    state.window = new utils.Buf8(state.wsize);
  }

  /* copy state->wsize or less output bytes into the circular window */
  if (copy >= state.wsize) {
    utils.arraySet(state.window, src, end - state.wsize, state.wsize, 0);
    state.wnext = 0;
    state.whave = state.wsize;
  }
  else {
    dist = state.wsize - state.wnext;
    if (dist > copy) {
      dist = copy;
    }
    //zmemcpy(state->window + state->wnext, end - copy, dist);
    utils.arraySet(state.window, src, end - copy, dist, state.wnext);
    copy -= dist;
    if (copy) {
      //zmemcpy(state->window, end - copy, copy);
      utils.arraySet(state.window, src, end - copy, copy, 0);
      state.wnext = copy;
      state.whave = state.wsize;
    }
    else {
      state.wnext += dist;
      if (state.wnext === state.wsize) { state.wnext = 0; }
      if (state.whave < state.wsize) { state.whave += dist; }
    }
  }
  return 0;
}

function inflate(strm, flush) {
  var state;
  var input, output;          // input/output buffers
  var next;                   /* next input INDEX */
  var put;                    /* next output INDEX */
  var have, left;             /* available input and output */
  var hold;                   /* bit buffer */
  var bits;                   /* bits in bit buffer */
  var _in, _out;              /* save starting available input and output */
  var copy;                   /* number of stored or match bytes to copy */
  var from;                   /* where to copy match bytes from */
  var from_source;
  var here = 0;               /* current decoding table entry */
  var here_bits, here_op, here_val; // paked "here" denormalized (JS specific)
  //var last;                   /* parent table entry */
  var last_bits, last_op, last_val; // paked "last" denormalized (JS specific)
  var len;                    /* length to copy for repeats, bits to drop */
  var ret;                    /* return code */
  var hbuf = new utils.Buf8(4);    /* buffer for gzip header crc calculation */
  var opts;

  var n; // temporary var for NEED_BITS

  var order = /* permutation of code lengths */
    [ 16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15 ];


  if (!strm || !strm.state || !strm.output ||
      (!strm.input && strm.avail_in !== 0)) {
    return Z_STREAM_ERROR;
  }

  state = strm.state;
  if (state.mode === TYPE) { state.mode = TYPEDO; }    /* skip check */


  //--- LOAD() ---
  put = strm.next_out;
  output = strm.output;
  left = strm.avail_out;
  next = strm.next_in;
  input = strm.input;
  have = strm.avail_in;
  hold = state.hold;
  bits = state.bits;
  //---

  _in = have;
  _out = left;
  ret = Z_OK;

  inf_leave: // goto emulation
  for (;;) {
    switch (state.mode) {
      case HEAD:
        if (state.wrap === 0) {
          state.mode = TYPEDO;
          break;
        }
        //=== NEEDBITS(16);
        while (bits < 16) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        if ((state.wrap & 2) && hold === 0x8b1f) {  /* gzip header */
          state.check = 0/*crc32(0L, Z_NULL, 0)*/;
          //=== CRC2(state.check, hold);
          hbuf[0] = hold & 0xff;
          hbuf[1] = (hold >>> 8) & 0xff;
          state.check = crc32(state.check, hbuf, 2, 0);
          //===//

          //=== INITBITS();
          hold = 0;
          bits = 0;
          //===//
          state.mode = FLAGS;
          break;
        }
        state.flags = 0;           /* expect zlib header */
        if (state.head) {
          state.head.done = false;
        }
        if (!(state.wrap & 1) ||   /* check if zlib header allowed */
          (((hold & 0xff)/*BITS(8)*/ << 8) + (hold >> 8)) % 31) {
          strm.msg = 'incorrect header check';
          state.mode = BAD;
          break;
        }
        if ((hold & 0x0f)/*BITS(4)*/ !== Z_DEFLATED) {
          strm.msg = 'unknown compression method';
          state.mode = BAD;
          break;
        }
        //--- DROPBITS(4) ---//
        hold >>>= 4;
        bits -= 4;
        //---//
        len = (hold & 0x0f)/*BITS(4)*/ + 8;
        if (state.wbits === 0) {
          state.wbits = len;
        }
        else if (len > state.wbits) {
          strm.msg = 'invalid window size';
          state.mode = BAD;
          break;
        }
        state.dmax = 1 << len;
        //Tracev((stderr, "inflate:   zlib header ok\n"));
        strm.adler = state.check = 1/*adler32(0L, Z_NULL, 0)*/;
        state.mode = hold & 0x200 ? DICTID : TYPE;
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        break;
      case FLAGS:
        //=== NEEDBITS(16); */
        while (bits < 16) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        state.flags = hold;
        if ((state.flags & 0xff) !== Z_DEFLATED) {
          strm.msg = 'unknown compression method';
          state.mode = BAD;
          break;
        }
        if (state.flags & 0xe000) {
          strm.msg = 'unknown header flags set';
          state.mode = BAD;
          break;
        }
        if (state.head) {
          state.head.text = ((hold >> 8) & 1);
        }
        if (state.flags & 0x0200) {
          //=== CRC2(state.check, hold);
          hbuf[0] = hold & 0xff;
          hbuf[1] = (hold >>> 8) & 0xff;
          state.check = crc32(state.check, hbuf, 2, 0);
          //===//
        }
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        state.mode = TIME;
        /* falls through */
      case TIME:
        //=== NEEDBITS(32); */
        while (bits < 32) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        if (state.head) {
          state.head.time = hold;
        }
        if (state.flags & 0x0200) {
          //=== CRC4(state.check, hold)
          hbuf[0] = hold & 0xff;
          hbuf[1] = (hold >>> 8) & 0xff;
          hbuf[2] = (hold >>> 16) & 0xff;
          hbuf[3] = (hold >>> 24) & 0xff;
          state.check = crc32(state.check, hbuf, 4, 0);
          //===
        }
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        state.mode = OS;
        /* falls through */
      case OS:
        //=== NEEDBITS(16); */
        while (bits < 16) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        if (state.head) {
          state.head.xflags = (hold & 0xff);
          state.head.os = (hold >> 8);
        }
        if (state.flags & 0x0200) {
          //=== CRC2(state.check, hold);
          hbuf[0] = hold & 0xff;
          hbuf[1] = (hold >>> 8) & 0xff;
          state.check = crc32(state.check, hbuf, 2, 0);
          //===//
        }
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        state.mode = EXLEN;
        /* falls through */
      case EXLEN:
        if (state.flags & 0x0400) {
          //=== NEEDBITS(16); */
          while (bits < 16) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          state.length = hold;
          if (state.head) {
            state.head.extra_len = hold;
          }
          if (state.flags & 0x0200) {
            //=== CRC2(state.check, hold);
            hbuf[0] = hold & 0xff;
            hbuf[1] = (hold >>> 8) & 0xff;
            state.check = crc32(state.check, hbuf, 2, 0);
            //===//
          }
          //=== INITBITS();
          hold = 0;
          bits = 0;
          //===//
        }
        else if (state.head) {
          state.head.extra = null/*Z_NULL*/;
        }
        state.mode = EXTRA;
        /* falls through */
      case EXTRA:
        if (state.flags & 0x0400) {
          copy = state.length;
          if (copy > have) { copy = have; }
          if (copy) {
            if (state.head) {
              len = state.head.extra_len - state.length;
              if (!state.head.extra) {
                // Use untyped array for more convenient processing later
                state.head.extra = new Array(state.head.extra_len);
              }
              utils.arraySet(
                state.head.extra,
                input,
                next,
                // extra field is limited to 65536 bytes
                // - no need for additional size check
                copy,
                /*len + copy > state.head.extra_max - len ? state.head.extra_max : copy,*/
                len
              );
              //zmemcpy(state.head.extra + len, next,
              //        len + copy > state.head.extra_max ?
              //        state.head.extra_max - len : copy);
            }
            if (state.flags & 0x0200) {
              state.check = crc32(state.check, input, copy, next);
            }
            have -= copy;
            next += copy;
            state.length -= copy;
          }
          if (state.length) { break inf_leave; }
        }
        state.length = 0;
        state.mode = NAME;
        /* falls through */
      case NAME:
        if (state.flags & 0x0800) {
          if (have === 0) { break inf_leave; }
          copy = 0;
          do {
            // TODO: 2 or 1 bytes?
            len = input[next + copy++];
            /* use constant limit because in js we should not preallocate memory */
            if (state.head && len &&
                (state.length < 65536 /*state.head.name_max*/)) {
              state.head.name += String.fromCharCode(len);
            }
          } while (len && copy < have);

          if (state.flags & 0x0200) {
            state.check = crc32(state.check, input, copy, next);
          }
          have -= copy;
          next += copy;
          if (len) { break inf_leave; }
        }
        else if (state.head) {
          state.head.name = null;
        }
        state.length = 0;
        state.mode = COMMENT;
        /* falls through */
      case COMMENT:
        if (state.flags & 0x1000) {
          if (have === 0) { break inf_leave; }
          copy = 0;
          do {
            len = input[next + copy++];
            /* use constant limit because in js we should not preallocate memory */
            if (state.head && len &&
                (state.length < 65536 /*state.head.comm_max*/)) {
              state.head.comment += String.fromCharCode(len);
            }
          } while (len && copy < have);
          if (state.flags & 0x0200) {
            state.check = crc32(state.check, input, copy, next);
          }
          have -= copy;
          next += copy;
          if (len) { break inf_leave; }
        }
        else if (state.head) {
          state.head.comment = null;
        }
        state.mode = HCRC;
        /* falls through */
      case HCRC:
        if (state.flags & 0x0200) {
          //=== NEEDBITS(16); */
          while (bits < 16) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          if (hold !== (state.check & 0xffff)) {
            strm.msg = 'header crc mismatch';
            state.mode = BAD;
            break;
          }
          //=== INITBITS();
          hold = 0;
          bits = 0;
          //===//
        }
        if (state.head) {
          state.head.hcrc = ((state.flags >> 9) & 1);
          state.head.done = true;
        }
        strm.adler = state.check = 0;
        state.mode = TYPE;
        break;
      case DICTID:
        //=== NEEDBITS(32); */
        while (bits < 32) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        strm.adler = state.check = zswap32(hold);
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        state.mode = DICT;
        /* falls through */
      case DICT:
        if (state.havedict === 0) {
          //--- RESTORE() ---
          strm.next_out = put;
          strm.avail_out = left;
          strm.next_in = next;
          strm.avail_in = have;
          state.hold = hold;
          state.bits = bits;
          //---
          return Z_NEED_DICT;
        }
        strm.adler = state.check = 1/*adler32(0L, Z_NULL, 0)*/;
        state.mode = TYPE;
        /* falls through */
      case TYPE:
        if (flush === Z_BLOCK || flush === Z_TREES) { break inf_leave; }
        /* falls through */
      case TYPEDO:
        if (state.last) {
          //--- BYTEBITS() ---//
          hold >>>= bits & 7;
          bits -= bits & 7;
          //---//
          state.mode = CHECK;
          break;
        }
        //=== NEEDBITS(3); */
        while (bits < 3) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        state.last = (hold & 0x01)/*BITS(1)*/;
        //--- DROPBITS(1) ---//
        hold >>>= 1;
        bits -= 1;
        //---//

        switch ((hold & 0x03)/*BITS(2)*/) {
          case 0:                             /* stored block */
            //Tracev((stderr, "inflate:     stored block%s\n",
            //        state.last ? " (last)" : ""));
            state.mode = STORED;
            break;
          case 1:                             /* fixed block */
            fixedtables(state);
            //Tracev((stderr, "inflate:     fixed codes block%s\n",
            //        state.last ? " (last)" : ""));
            state.mode = LEN_;             /* decode codes */
            if (flush === Z_TREES) {
              //--- DROPBITS(2) ---//
              hold >>>= 2;
              bits -= 2;
              //---//
              break inf_leave;
            }
            break;
          case 2:                             /* dynamic block */
            //Tracev((stderr, "inflate:     dynamic codes block%s\n",
            //        state.last ? " (last)" : ""));
            state.mode = TABLE;
            break;
          case 3:
            strm.msg = 'invalid block type';
            state.mode = BAD;
        }
        //--- DROPBITS(2) ---//
        hold >>>= 2;
        bits -= 2;
        //---//
        break;
      case STORED:
        //--- BYTEBITS() ---// /* go to byte boundary */
        hold >>>= bits & 7;
        bits -= bits & 7;
        //---//
        //=== NEEDBITS(32); */
        while (bits < 32) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        if ((hold & 0xffff) !== ((hold >>> 16) ^ 0xffff)) {
          strm.msg = 'invalid stored block lengths';
          state.mode = BAD;
          break;
        }
        state.length = hold & 0xffff;
        //Tracev((stderr, "inflate:       stored length %u\n",
        //        state.length));
        //=== INITBITS();
        hold = 0;
        bits = 0;
        //===//
        state.mode = COPY_;
        if (flush === Z_TREES) { break inf_leave; }
        /* falls through */
      case COPY_:
        state.mode = COPY;
        /* falls through */
      case COPY:
        copy = state.length;
        if (copy) {
          if (copy > have) { copy = have; }
          if (copy > left) { copy = left; }
          if (copy === 0) { break inf_leave; }
          //--- zmemcpy(put, next, copy); ---
          utils.arraySet(output, input, next, copy, put);
          //---//
          have -= copy;
          next += copy;
          left -= copy;
          put += copy;
          state.length -= copy;
          break;
        }
        //Tracev((stderr, "inflate:       stored end\n"));
        state.mode = TYPE;
        break;
      case TABLE:
        //=== NEEDBITS(14); */
        while (bits < 14) {
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
        }
        //===//
        state.nlen = (hold & 0x1f)/*BITS(5)*/ + 257;
        //--- DROPBITS(5) ---//
        hold >>>= 5;
        bits -= 5;
        //---//
        state.ndist = (hold & 0x1f)/*BITS(5)*/ + 1;
        //--- DROPBITS(5) ---//
        hold >>>= 5;
        bits -= 5;
        //---//
        state.ncode = (hold & 0x0f)/*BITS(4)*/ + 4;
        //--- DROPBITS(4) ---//
        hold >>>= 4;
        bits -= 4;
        //---//
//#ifndef PKZIP_BUG_WORKAROUND
        if (state.nlen > 286 || state.ndist > 30) {
          strm.msg = 'too many length or distance symbols';
          state.mode = BAD;
          break;
        }
//#endif
        //Tracev((stderr, "inflate:       table sizes ok\n"));
        state.have = 0;
        state.mode = LENLENS;
        /* falls through */
      case LENLENS:
        while (state.have < state.ncode) {
          //=== NEEDBITS(3);
          while (bits < 3) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          state.lens[order[state.have++]] = (hold & 0x07);//BITS(3);
          //--- DROPBITS(3) ---//
          hold >>>= 3;
          bits -= 3;
          //---//
        }
        while (state.have < 19) {
          state.lens[order[state.have++]] = 0;
        }
        // We have separate tables & no pointers. 2 commented lines below not needed.
        //state.next = state.codes;
        //state.lencode = state.next;
        // Switch to use dynamic table
        state.lencode = state.lendyn;
        state.lenbits = 7;

        opts = { bits: state.lenbits };
        ret = inflate_table(CODES, state.lens, 0, 19, state.lencode, 0, state.work, opts);
        state.lenbits = opts.bits;

        if (ret) {
          strm.msg = 'invalid code lengths set';
          state.mode = BAD;
          break;
        }
        //Tracev((stderr, "inflate:       code lengths ok\n"));
        state.have = 0;
        state.mode = CODELENS;
        /* falls through */
      case CODELENS:
        while (state.have < state.nlen + state.ndist) {
          for (;;) {
            here = state.lencode[hold & ((1 << state.lenbits) - 1)];/*BITS(state.lenbits)*/
            here_bits = here >>> 24;
            here_op = (here >>> 16) & 0xff;
            here_val = here & 0xffff;

            if ((here_bits) <= bits) { break; }
            //--- PULLBYTE() ---//
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
            //---//
          }
          if (here_val < 16) {
            //--- DROPBITS(here.bits) ---//
            hold >>>= here_bits;
            bits -= here_bits;
            //---//
            state.lens[state.have++] = here_val;
          }
          else {
            if (here_val === 16) {
              //=== NEEDBITS(here.bits + 2);
              n = here_bits + 2;
              while (bits < n) {
                if (have === 0) { break inf_leave; }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              //===//
              //--- DROPBITS(here.bits) ---//
              hold >>>= here_bits;
              bits -= here_bits;
              //---//
              if (state.have === 0) {
                strm.msg = 'invalid bit length repeat';
                state.mode = BAD;
                break;
              }
              len = state.lens[state.have - 1];
              copy = 3 + (hold & 0x03);//BITS(2);
              //--- DROPBITS(2) ---//
              hold >>>= 2;
              bits -= 2;
              //---//
            }
            else if (here_val === 17) {
              //=== NEEDBITS(here.bits + 3);
              n = here_bits + 3;
              while (bits < n) {
                if (have === 0) { break inf_leave; }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              //===//
              //--- DROPBITS(here.bits) ---//
              hold >>>= here_bits;
              bits -= here_bits;
              //---//
              len = 0;
              copy = 3 + (hold & 0x07);//BITS(3);
              //--- DROPBITS(3) ---//
              hold >>>= 3;
              bits -= 3;
              //---//
            }
            else {
              //=== NEEDBITS(here.bits + 7);
              n = here_bits + 7;
              while (bits < n) {
                if (have === 0) { break inf_leave; }
                have--;
                hold += input[next++] << bits;
                bits += 8;
              }
              //===//
              //--- DROPBITS(here.bits) ---//
              hold >>>= here_bits;
              bits -= here_bits;
              //---//
              len = 0;
              copy = 11 + (hold & 0x7f);//BITS(7);
              //--- DROPBITS(7) ---//
              hold >>>= 7;
              bits -= 7;
              //---//
            }
            if (state.have + copy > state.nlen + state.ndist) {
              strm.msg = 'invalid bit length repeat';
              state.mode = BAD;
              break;
            }
            while (copy--) {
              state.lens[state.have++] = len;
            }
          }
        }

        /* handle error breaks in while */
        if (state.mode === BAD) { break; }

        /* check for end-of-block code (better have one) */
        if (state.lens[256] === 0) {
          strm.msg = 'invalid code -- missing end-of-block';
          state.mode = BAD;
          break;
        }

        /* build code tables -- note: do not change the lenbits or distbits
           values here (9 and 6) without reading the comments in inftrees.h
           concerning the ENOUGH constants, which depend on those values */
        state.lenbits = 9;

        opts = { bits: state.lenbits };
        ret = inflate_table(LENS, state.lens, 0, state.nlen, state.lencode, 0, state.work, opts);
        // We have separate tables & no pointers. 2 commented lines below not needed.
        // state.next_index = opts.table_index;
        state.lenbits = opts.bits;
        // state.lencode = state.next;

        if (ret) {
          strm.msg = 'invalid literal/lengths set';
          state.mode = BAD;
          break;
        }

        state.distbits = 6;
        //state.distcode.copy(state.codes);
        // Switch to use dynamic table
        state.distcode = state.distdyn;
        opts = { bits: state.distbits };
        ret = inflate_table(DISTS, state.lens, state.nlen, state.ndist, state.distcode, 0, state.work, opts);
        // We have separate tables & no pointers. 2 commented lines below not needed.
        // state.next_index = opts.table_index;
        state.distbits = opts.bits;
        // state.distcode = state.next;

        if (ret) {
          strm.msg = 'invalid distances set';
          state.mode = BAD;
          break;
        }
        //Tracev((stderr, 'inflate:       codes ok\n'));
        state.mode = LEN_;
        if (flush === Z_TREES) { break inf_leave; }
        /* falls through */
      case LEN_:
        state.mode = LEN;
        /* falls through */
      case LEN:
        if (have >= 6 && left >= 258) {
          //--- RESTORE() ---
          strm.next_out = put;
          strm.avail_out = left;
          strm.next_in = next;
          strm.avail_in = have;
          state.hold = hold;
          state.bits = bits;
          //---
          inflate_fast(strm, _out);
          //--- LOAD() ---
          put = strm.next_out;
          output = strm.output;
          left = strm.avail_out;
          next = strm.next_in;
          input = strm.input;
          have = strm.avail_in;
          hold = state.hold;
          bits = state.bits;
          //---

          if (state.mode === TYPE) {
            state.back = -1;
          }
          break;
        }
        state.back = 0;
        for (;;) {
          here = state.lencode[hold & ((1 << state.lenbits) - 1)];  /*BITS(state.lenbits)*/
          here_bits = here >>> 24;
          here_op = (here >>> 16) & 0xff;
          here_val = here & 0xffff;

          if (here_bits <= bits) { break; }
          //--- PULLBYTE() ---//
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
          //---//
        }
        if (here_op && (here_op & 0xf0) === 0) {
          last_bits = here_bits;
          last_op = here_op;
          last_val = here_val;
          for (;;) {
            here = state.lencode[last_val +
                    ((hold & ((1 << (last_bits + last_op)) - 1))/*BITS(last.bits + last.op)*/ >> last_bits)];
            here_bits = here >>> 24;
            here_op = (here >>> 16) & 0xff;
            here_val = here & 0xffff;

            if ((last_bits + here_bits) <= bits) { break; }
            //--- PULLBYTE() ---//
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
            //---//
          }
          //--- DROPBITS(last.bits) ---//
          hold >>>= last_bits;
          bits -= last_bits;
          //---//
          state.back += last_bits;
        }
        //--- DROPBITS(here.bits) ---//
        hold >>>= here_bits;
        bits -= here_bits;
        //---//
        state.back += here_bits;
        state.length = here_val;
        if (here_op === 0) {
          //Tracevv((stderr, here.val >= 0x20 && here.val < 0x7f ?
          //        "inflate:         literal '%c'\n" :
          //        "inflate:         literal 0x%02x\n", here.val));
          state.mode = LIT;
          break;
        }
        if (here_op & 32) {
          //Tracevv((stderr, "inflate:         end of block\n"));
          state.back = -1;
          state.mode = TYPE;
          break;
        }
        if (here_op & 64) {
          strm.msg = 'invalid literal/length code';
          state.mode = BAD;
          break;
        }
        state.extra = here_op & 15;
        state.mode = LENEXT;
        /* falls through */
      case LENEXT:
        if (state.extra) {
          //=== NEEDBITS(state.extra);
          n = state.extra;
          while (bits < n) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          state.length += hold & ((1 << state.extra) - 1)/*BITS(state.extra)*/;
          //--- DROPBITS(state.extra) ---//
          hold >>>= state.extra;
          bits -= state.extra;
          //---//
          state.back += state.extra;
        }
        //Tracevv((stderr, "inflate:         length %u\n", state.length));
        state.was = state.length;
        state.mode = DIST;
        /* falls through */
      case DIST:
        for (;;) {
          here = state.distcode[hold & ((1 << state.distbits) - 1)];/*BITS(state.distbits)*/
          here_bits = here >>> 24;
          here_op = (here >>> 16) & 0xff;
          here_val = here & 0xffff;

          if ((here_bits) <= bits) { break; }
          //--- PULLBYTE() ---//
          if (have === 0) { break inf_leave; }
          have--;
          hold += input[next++] << bits;
          bits += 8;
          //---//
        }
        if ((here_op & 0xf0) === 0) {
          last_bits = here_bits;
          last_op = here_op;
          last_val = here_val;
          for (;;) {
            here = state.distcode[last_val +
                    ((hold & ((1 << (last_bits + last_op)) - 1))/*BITS(last.bits + last.op)*/ >> last_bits)];
            here_bits = here >>> 24;
            here_op = (here >>> 16) & 0xff;
            here_val = here & 0xffff;

            if ((last_bits + here_bits) <= bits) { break; }
            //--- PULLBYTE() ---//
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
            //---//
          }
          //--- DROPBITS(last.bits) ---//
          hold >>>= last_bits;
          bits -= last_bits;
          //---//
          state.back += last_bits;
        }
        //--- DROPBITS(here.bits) ---//
        hold >>>= here_bits;
        bits -= here_bits;
        //---//
        state.back += here_bits;
        if (here_op & 64) {
          strm.msg = 'invalid distance code';
          state.mode = BAD;
          break;
        }
        state.offset = here_val;
        state.extra = (here_op) & 15;
        state.mode = DISTEXT;
        /* falls through */
      case DISTEXT:
        if (state.extra) {
          //=== NEEDBITS(state.extra);
          n = state.extra;
          while (bits < n) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          state.offset += hold & ((1 << state.extra) - 1)/*BITS(state.extra)*/;
          //--- DROPBITS(state.extra) ---//
          hold >>>= state.extra;
          bits -= state.extra;
          //---//
          state.back += state.extra;
        }
//#ifdef INFLATE_STRICT
        if (state.offset > state.dmax) {
          strm.msg = 'invalid distance too far back';
          state.mode = BAD;
          break;
        }
//#endif
        //Tracevv((stderr, "inflate:         distance %u\n", state.offset));
        state.mode = MATCH;
        /* falls through */
      case MATCH:
        if (left === 0) { break inf_leave; }
        copy = _out - left;
        if (state.offset > copy) {         /* copy from window */
          copy = state.offset - copy;
          if (copy > state.whave) {
            if (state.sane) {
              strm.msg = 'invalid distance too far back';
              state.mode = BAD;
              break;
            }
// (!) This block is disabled in zlib defaults,
// don't enable it for binary compatibility
//#ifdef INFLATE_ALLOW_INVALID_DISTANCE_TOOFAR_ARRR
//          Trace((stderr, "inflate.c too far\n"));
//          copy -= state.whave;
//          if (copy > state.length) { copy = state.length; }
//          if (copy > left) { copy = left; }
//          left -= copy;
//          state.length -= copy;
//          do {
//            output[put++] = 0;
//          } while (--copy);
//          if (state.length === 0) { state.mode = LEN; }
//          break;
//#endif
          }
          if (copy > state.wnext) {
            copy -= state.wnext;
            from = state.wsize - copy;
          }
          else {
            from = state.wnext - copy;
          }
          if (copy > state.length) { copy = state.length; }
          from_source = state.window;
        }
        else {                              /* copy from output */
          from_source = output;
          from = put - state.offset;
          copy = state.length;
        }
        if (copy > left) { copy = left; }
        left -= copy;
        state.length -= copy;
        do {
          output[put++] = from_source[from++];
        } while (--copy);
        if (state.length === 0) { state.mode = LEN; }
        break;
      case LIT:
        if (left === 0) { break inf_leave; }
        output[put++] = state.length;
        left--;
        state.mode = LEN;
        break;
      case CHECK:
        if (state.wrap) {
          //=== NEEDBITS(32);
          while (bits < 32) {
            if (have === 0) { break inf_leave; }
            have--;
            // Use '|' instead of '+' to make sure that result is signed
            hold |= input[next++] << bits;
            bits += 8;
          }
          //===//
          _out -= left;
          strm.total_out += _out;
          state.total += _out;
          if (_out) {
            strm.adler = state.check =
                /*UPDATE(state.check, put - _out, _out);*/
                (state.flags ? crc32(state.check, output, _out, put - _out) : adler32(state.check, output, _out, put - _out));

          }
          _out = left;
          // NB: crc32 stored as signed 32-bit int, zswap32 returns signed too
          if ((state.flags ? hold : zswap32(hold)) !== state.check) {
            strm.msg = 'incorrect data check';
            state.mode = BAD;
            break;
          }
          //=== INITBITS();
          hold = 0;
          bits = 0;
          //===//
          //Tracev((stderr, "inflate:   check matches trailer\n"));
        }
        state.mode = LENGTH;
        /* falls through */
      case LENGTH:
        if (state.wrap && state.flags) {
          //=== NEEDBITS(32);
          while (bits < 32) {
            if (have === 0) { break inf_leave; }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          //===//
          if (hold !== (state.total & 0xffffffff)) {
            strm.msg = 'incorrect length check';
            state.mode = BAD;
            break;
          }
          //=== INITBITS();
          hold = 0;
          bits = 0;
          //===//
          //Tracev((stderr, "inflate:   length matches trailer\n"));
        }
        state.mode = DONE;
        /* falls through */
      case DONE:
        ret = Z_STREAM_END;
        break inf_leave;
      case BAD:
        ret = Z_DATA_ERROR;
        break inf_leave;
      case MEM:
        return Z_MEM_ERROR;
      case SYNC:
        /* falls through */
      default:
        return Z_STREAM_ERROR;
    }
  }

  // inf_leave <- here is real place for "goto inf_leave", emulated via "break inf_leave"

  /*
     Return from inflate(), updating the total counts and the check value.
     If there was no progress during the inflate() call, return a buffer
     error.  Call updatewindow() to create and/or update the window state.
     Note: a memory error from inflate() is non-recoverable.
   */

  //--- RESTORE() ---
  strm.next_out = put;
  strm.avail_out = left;
  strm.next_in = next;
  strm.avail_in = have;
  state.hold = hold;
  state.bits = bits;
  //---

  if (state.wsize || (_out !== strm.avail_out && state.mode < BAD &&
                      (state.mode < CHECK || flush !== Z_FINISH))) {
    if (updatewindow(strm, strm.output, strm.next_out, _out - strm.avail_out)) {
      state.mode = MEM;
      return Z_MEM_ERROR;
    }
  }
  _in -= strm.avail_in;
  _out -= strm.avail_out;
  strm.total_in += _in;
  strm.total_out += _out;
  state.total += _out;
  if (state.wrap && _out) {
    strm.adler = state.check = /*UPDATE(state.check, strm.next_out - _out, _out);*/
      (state.flags ? crc32(state.check, output, _out, strm.next_out - _out) : adler32(state.check, output, _out, strm.next_out - _out));
  }
  strm.data_type = state.bits + (state.last ? 64 : 0) +
                    (state.mode === TYPE ? 128 : 0) +
                    (state.mode === LEN_ || state.mode === COPY_ ? 256 : 0);
  if (((_in === 0 && _out === 0) || flush === Z_FINISH) && ret === Z_OK) {
    ret = Z_BUF_ERROR;
  }
  return ret;
}

function inflateEnd(strm) {

  if (!strm || !strm.state /*|| strm->zfree == (free_func)0*/) {
    return Z_STREAM_ERROR;
  }

  var state = strm.state;
  if (state.window) {
    state.window = null;
  }
  strm.state = null;
  return Z_OK;
}

function inflateGetHeader(strm, head) {
  var state;

  /* check state */
  if (!strm || !strm.state) { return Z_STREAM_ERROR; }
  state = strm.state;
  if ((state.wrap & 2) === 0) { return Z_STREAM_ERROR; }

  /* save header structure */
  state.head = head;
  head.done = false;
  return Z_OK;
}

function inflateSetDictionary(strm, dictionary) {
  var dictLength = dictionary.length;

  var state;
  var dictid;
  var ret;

  /* check state */
  if (!strm /* == Z_NULL */ || !strm.state /* == Z_NULL */) { return Z_STREAM_ERROR; }
  state = strm.state;

  if (state.wrap !== 0 && state.mode !== DICT) {
    return Z_STREAM_ERROR;
  }

  /* check for correct dictionary identifier */
  if (state.mode === DICT) {
    dictid = 1; /* adler32(0, null, 0)*/
    /* dictid = adler32(dictid, dictionary, dictLength); */
    dictid = adler32(dictid, dictionary, dictLength, 0);
    if (dictid !== state.check) {
      return Z_DATA_ERROR;
    }
  }
  /* copy dictionary to window using updatewindow(), which will amend the
   existing dictionary if appropriate */
  ret = updatewindow(strm, dictionary, dictLength, dictLength);
  if (ret) {
    state.mode = MEM;
    return Z_MEM_ERROR;
  }
  state.havedict = 1;
  // Tracev((stderr, "inflate:   dictionary set\n"));
  return Z_OK;
}

exports.inflateReset = inflateReset;
exports.inflateReset2 = inflateReset2;
exports.inflateResetKeep = inflateResetKeep;
exports.inflateInit = inflateInit;
exports.inflateInit2 = inflateInit2;
exports.inflate = inflate;
exports.inflateEnd = inflateEnd;
exports.inflateGetHeader = inflateGetHeader;
exports.inflateSetDictionary = inflateSetDictionary;
exports.inflateInfo = 'pako inflate (from Nodeca project)';

/* Not implemented
exports.inflateCopy = inflateCopy;
exports.inflateGetDictionary = inflateGetDictionary;
exports.inflateMark = inflateMark;
exports.inflatePrime = inflatePrime;
exports.inflateSync = inflateSync;
exports.inflateSyncPoint = inflateSyncPoint;
exports.inflateUndermine = inflateUndermine;
*/

},
function(module,exports,rq){
'use strict';


var TYPED_OK =  (typeof Uint8Array !== 'undefined') &&
                (typeof Uint16Array !== 'undefined') &&
                (typeof Int32Array !== 'undefined');

function _has(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

exports.assign = function (obj /*from1, from2, from3, ...*/) {
  var sources = Array.prototype.slice.call(arguments, 1);
  while (sources.length) {
    var source = sources.shift();
    if (!source) { continue; }

    if (typeof source !== 'object') {
      throw new TypeError(source + 'must be non-object');
    }

    for (var p in source) {
      if (_has(source, p)) {
        obj[p] = source[p];
      }
    }
  }

  return obj;
};


// reduce buffer size, avoiding mem copy
exports.shrinkBuf = function (buf, size) {
  if (buf.length === size) { return buf; }
  if (buf.subarray) { return buf.subarray(0, size); }
  buf.length = size;
  return buf;
};


var fnTyped = {
  arraySet: function (dest, src, src_offs, len, dest_offs) {
    if (src.subarray && dest.subarray) {
      dest.set(src.subarray(src_offs, src_offs + len), dest_offs);
      return;
    }
    // Fallback to ordinary array
    for (var i = 0; i < len; i++) {
      dest[dest_offs + i] = src[src_offs + i];
    }
  },
  // Join array of chunks to single array.
  flattenChunks: function (chunks) {
    var i, l, len, pos, chunk, result;

    // calculate data length
    len = 0;
    for (i = 0, l = chunks.length; i < l; i++) {
      len += chunks[i].length;
    }

    // join chunks
    result = new Uint8Array(len);
    pos = 0;
    for (i = 0, l = chunks.length; i < l; i++) {
      chunk = chunks[i];
      result.set(chunk, pos);
      pos += chunk.length;
    }

    return result;
  }
};

var fnUntyped = {
  arraySet: function (dest, src, src_offs, len, dest_offs) {
    for (var i = 0; i < len; i++) {
      dest[dest_offs + i] = src[src_offs + i];
    }
  },
  // Join array of chunks to single array.
  flattenChunks: function (chunks) {
    return [].concat.apply([], chunks);
  }
};


// Enable/Disable typed arrays use, for testing
//
exports.setTyped = function (on) {
  if (on) {
    exports.Buf8  = Uint8Array;
    exports.Buf16 = Uint16Array;
    exports.Buf32 = Int32Array;
    exports.assign(exports, fnTyped);
  } else {
    exports.Buf8  = Array;
    exports.Buf16 = Array;
    exports.Buf32 = Array;
    exports.assign(exports, fnUntyped);
  }
};

exports.setTyped(TYPED_OK);

},
function(module,exports,rq){
'use strict';

// Note: adler32 takes 12% for level 0 and 2% for level 6.
// It isn't worth it to make additional optimizations as in original.
// Small size is preferable.

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

function adler32(adler, buf, len, pos) {
  var s1 = (adler & 0xffff) |0,
      s2 = ((adler >>> 16) & 0xffff) |0,
      n = 0;

  while (len !== 0) {
    // Set limit ~ twice less than 5552, to keep
    // s2 in 31-bits, because we force signed ints.
    // in other case %= will fail.
    n = len > 2000 ? 2000 : len;
    len -= n;

    do {
      s1 = (s1 + buf[pos++]) |0;
      s2 = (s2 + s1) |0;
    } while (--n);

    s1 %= 65521;
    s2 %= 65521;
  }

  return (s1 | (s2 << 16)) |0;
}


module.exports = adler32;

},
function(module,exports,rq){
'use strict';

// Note: we can't get significant speed boost here.
// So write code to minimize size - no pregenerated tables
// and array tools dependencies.

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

// Use ordinary array, since untyped makes no boost here
function makeTable() {
  var c, table = [];

  for (var n = 0; n < 256; n++) {
    c = n;
    for (var k = 0; k < 8; k++) {
      c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
    }
    table[n] = c;
  }

  return table;
}

// Create table on load. Just 255 signed longs. Not a problem.
var crcTable = makeTable();


function crc32(crc, buf, len, pos) {
  var t = crcTable,
      end = pos + len;

  crc ^= -1;

  for (var i = pos; i < end; i++) {
    crc = (crc >>> 8) ^ t[(crc ^ buf[i]) & 0xFF];
  }

  return (crc ^ (-1)); // >>> 0;
}


module.exports = crc32;

},
function(module,exports,rq){
'use strict';

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

// See state defs from inflate.js
var BAD = 30;       /* got a data error -- remain here until reset */
var TYPE = 12;      /* i: waiting for type bits, including last-flag bit */

/*
   Decode literal, length, and distance codes and write out the resulting
   literal and match bytes until either not enough input or output is
   available, an end-of-block is encountered, or a data error is encountered.
   When large enough input and output buffers are supplied to inflate(), for
   example, a 16K input buffer and a 64K output buffer, more than 95% of the
   inflate execution time is spent in this routine.

   Entry assumptions:

        state.mode === LEN
        strm.avail_in >= 6
        strm.avail_out >= 258
        start >= strm.avail_out
        state.bits < 8

   On return, state.mode is one of:

        LEN -- ran out of enough output space or enough available input
        TYPE -- reached end of block code, inflate() to interpret next block
        BAD -- error in block data

   Notes:

    - The maximum input bits used by a length/distance pair is 15 bits for the
      length code, 5 bits for the length extra, 15 bits for the distance code,
      and 13 bits for the distance extra.  This totals 48 bits, or six bytes.
      Therefore if strm.avail_in >= 6, then there is enough input to avoid
      checking for available input while decoding.

    - The maximum bytes that a single length/distance pair can output is 258
      bytes, which is the maximum length that can be coded.  inflate_fast()
      requires strm.avail_out >= 258 for each loop to avoid checking for
      output space.
 */
module.exports = function inflate_fast(strm, start) {
  var state;
  var _in;                    /* local strm.input */
  var last;                   /* have enough input while in < last */
  var _out;                   /* local strm.output */
  var beg;                    /* inflate()'s initial strm.output */
  var end;                    /* while out < end, enough space available */
//#ifdef INFLATE_STRICT
  var dmax;                   /* maximum distance from zlib header */
//#endif
  var wsize;                  /* window size or zero if not using window */
  var whave;                  /* valid bytes in the window */
  var wnext;                  /* window write index */
  // Use `s_window` instead `window`, avoid conflict with instrumentation tools
  var s_window;               /* allocated sliding window, if wsize != 0 */
  var hold;                   /* local strm.hold */
  var bits;                   /* local strm.bits */
  var lcode;                  /* local strm.lencode */
  var dcode;                  /* local strm.distcode */
  var lmask;                  /* mask for first level of length codes */
  var dmask;                  /* mask for first level of distance codes */
  var here;                   /* retrieved table entry */
  var op;                     /* code bits, operation, extra bits, or */
                              /*  window position, window bytes to copy */
  var len;                    /* match length, unused bytes */
  var dist;                   /* match distance */
  var from;                   /* where to copy match from */
  var from_source;


  var input, output; // JS specific, because we have no pointers

  /* copy state to local variables */
  state = strm.state;
  //here = state.here;
  _in = strm.next_in;
  input = strm.input;
  last = _in + (strm.avail_in - 5);
  _out = strm.next_out;
  output = strm.output;
  beg = _out - (start - strm.avail_out);
  end = _out + (strm.avail_out - 257);
//#ifdef INFLATE_STRICT
  dmax = state.dmax;
//#endif
  wsize = state.wsize;
  whave = state.whave;
  wnext = state.wnext;
  s_window = state.window;
  hold = state.hold;
  bits = state.bits;
  lcode = state.lencode;
  dcode = state.distcode;
  lmask = (1 << state.lenbits) - 1;
  dmask = (1 << state.distbits) - 1;


  /* decode literals and length/distances until end-of-block or not enough
     input data or output space */

  top:
  do {
    if (bits < 15) {
      hold += input[_in++] << bits;
      bits += 8;
      hold += input[_in++] << bits;
      bits += 8;
    }

    here = lcode[hold & lmask];

    dolen:
    for (;;) { // Goto emulation
      op = here >>> 24/*here.bits*/;
      hold >>>= op;
      bits -= op;
      op = (here >>> 16) & 0xff/*here.op*/;
      if (op === 0) {                          /* literal */
        //Tracevv((stderr, here.val >= 0x20 && here.val < 0x7f ?
        //        "inflate:         literal '%c'\n" :
        //        "inflate:         literal 0x%02x\n", here.val));
        output[_out++] = here & 0xffff/*here.val*/;
      }
      else if (op & 16) {                     /* length base */
        len = here & 0xffff/*here.val*/;
        op &= 15;                           /* number of extra bits */
        if (op) {
          if (bits < op) {
            hold += input[_in++] << bits;
            bits += 8;
          }
          len += hold & ((1 << op) - 1);
          hold >>>= op;
          bits -= op;
        }
        //Tracevv((stderr, "inflate:         length %u\n", len));
        if (bits < 15) {
          hold += input[_in++] << bits;
          bits += 8;
          hold += input[_in++] << bits;
          bits += 8;
        }
        here = dcode[hold & dmask];

        dodist:
        for (;;) { // goto emulation
          op = here >>> 24/*here.bits*/;
          hold >>>= op;
          bits -= op;
          op = (here >>> 16) & 0xff/*here.op*/;

          if (op & 16) {                      /* distance base */
            dist = here & 0xffff/*here.val*/;
            op &= 15;                       /* number of extra bits */
            if (bits < op) {
              hold += input[_in++] << bits;
              bits += 8;
              if (bits < op) {
                hold += input[_in++] << bits;
                bits += 8;
              }
            }
            dist += hold & ((1 << op) - 1);
//#ifdef INFLATE_STRICT
            if (dist > dmax) {
              strm.msg = 'invalid distance too far back';
              state.mode = BAD;
              break top;
            }
//#endif
            hold >>>= op;
            bits -= op;
            //Tracevv((stderr, "inflate:         distance %u\n", dist));
            op = _out - beg;                /* max distance in output */
            if (dist > op) {                /* see if copy from window */
              op = dist - op;               /* distance back in window */
              if (op > whave) {
                if (state.sane) {
                  strm.msg = 'invalid distance too far back';
                  state.mode = BAD;
                  break top;
                }

// (!) This block is disabled in zlib defaults,
// don't enable it for binary compatibility
//#ifdef INFLATE_ALLOW_INVALID_DISTANCE_TOOFAR_ARRR
//                if (len <= op - whave) {
//                  do {
//                    output[_out++] = 0;
//                  } while (--len);
//                  continue top;
//                }
//                len -= op - whave;
//                do {
//                  output[_out++] = 0;
//                } while (--op > whave);
//                if (op === 0) {
//                  from = _out - dist;
//                  do {
//                    output[_out++] = output[from++];
//                  } while (--len);
//                  continue top;
//                }
//#endif
              }
              from = 0; // window index
              from_source = s_window;
              if (wnext === 0) {           /* very common case */
                from += wsize - op;
                if (op < len) {         /* some from window */
                  len -= op;
                  do {
                    output[_out++] = s_window[from++];
                  } while (--op);
                  from = _out - dist;  /* rest from output */
                  from_source = output;
                }
              }
              else if (wnext < op) {      /* wrap around window */
                from += wsize + wnext - op;
                op -= wnext;
                if (op < len) {         /* some from end of window */
                  len -= op;
                  do {
                    output[_out++] = s_window[from++];
                  } while (--op);
                  from = 0;
                  if (wnext < len) {  /* some from start of window */
                    op = wnext;
                    len -= op;
                    do {
                      output[_out++] = s_window[from++];
                    } while (--op);
                    from = _out - dist;      /* rest from output */
                    from_source = output;
                  }
                }
              }
              else {                      /* contiguous in window */
                from += wnext - op;
                if (op < len) {         /* some from window */
                  len -= op;
                  do {
                    output[_out++] = s_window[from++];
                  } while (--op);
                  from = _out - dist;  /* rest from output */
                  from_source = output;
                }
              }
              while (len > 2) {
                output[_out++] = from_source[from++];
                output[_out++] = from_source[from++];
                output[_out++] = from_source[from++];
                len -= 3;
              }
              if (len) {
                output[_out++] = from_source[from++];
                if (len > 1) {
                  output[_out++] = from_source[from++];
                }
              }
            }
            else {
              from = _out - dist;          /* copy direct from output */
              do {                        /* minimum length is three */
                output[_out++] = output[from++];
                output[_out++] = output[from++];
                output[_out++] = output[from++];
                len -= 3;
              } while (len > 2);
              if (len) {
                output[_out++] = output[from++];
                if (len > 1) {
                  output[_out++] = output[from++];
                }
              }
            }
          }
          else if ((op & 64) === 0) {          /* 2nd level distance code */
            here = dcode[(here & 0xffff)/*here.val*/ + (hold & ((1 << op) - 1))];
            continue dodist;
          }
          else {
            strm.msg = 'invalid distance code';
            state.mode = BAD;
            break top;
          }

          break; // need to emulate goto via "continue"
        }
      }
      else if ((op & 64) === 0) {              /* 2nd level length code */
        here = lcode[(here & 0xffff)/*here.val*/ + (hold & ((1 << op) - 1))];
        continue dolen;
      }
      else if (op & 32) {                     /* end-of-block */
        //Tracevv((stderr, "inflate:         end of block\n"));
        state.mode = TYPE;
        break top;
      }
      else {
        strm.msg = 'invalid literal/length code';
        state.mode = BAD;
        break top;
      }

      break; // need to emulate goto via "continue"
    }
  } while (_in < last && _out < end);

  /* return unused bytes (on entry, bits < 8, so in won't go too far back) */
  len = bits >> 3;
  _in -= len;
  bits -= len << 3;
  hold &= (1 << bits) - 1;

  /* update state and return */
  strm.next_in = _in;
  strm.next_out = _out;
  strm.avail_in = (_in < last ? 5 + (last - _in) : 5 - (_in - last));
  strm.avail_out = (_out < end ? 257 + (end - _out) : 257 - (_out - end));
  state.hold = hold;
  state.bits = bits;
  return;
};

},
function(module,exports,rq){
'use strict';

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

var utils = rq(2);

var MAXBITS = 15;
var ENOUGH_LENS = 852;
var ENOUGH_DISTS = 592;
//var ENOUGH = (ENOUGH_LENS+ENOUGH_DISTS);

var CODES = 0;
var LENS = 1;
var DISTS = 2;

var lbase = [ /* Length codes 257..285 base */
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31,
  35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258, 0, 0
];

var lext = [ /* Length codes 257..285 extra */
  16, 16, 16, 16, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 18,
  19, 19, 19, 19, 20, 20, 20, 20, 21, 21, 21, 21, 16, 72, 78
];

var dbase = [ /* Distance codes 0..29 base */
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193,
  257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145,
  8193, 12289, 16385, 24577, 0, 0
];

var dext = [ /* Distance codes 0..29 extra */
  16, 16, 16, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22,
  23, 23, 24, 24, 25, 25, 26, 26, 27, 27,
  28, 28, 29, 29, 64, 64
];

module.exports = function inflate_table(type, lens, lens_index, codes, table, table_index, work, opts)
{
  var bits = opts.bits;
      //here = opts.here; /* table entry for duplication */

  var len = 0;               /* a code's length in bits */
  var sym = 0;               /* index of code symbols */
  var min = 0, max = 0;          /* minimum and maximum code lengths */
  var root = 0;              /* number of index bits for root table */
  var curr = 0;              /* number of index bits for current table */
  var drop = 0;              /* code bits to drop for sub-table */
  var left = 0;                   /* number of prefix codes available */
  var used = 0;              /* code entries in table used */
  var huff = 0;              /* Huffman code */
  var incr;              /* for incrementing code, index */
  var fill;              /* index for replicating entries */
  var low;               /* low bits for current root entry */
  var mask;              /* mask for low root bits */
  var next;             /* next available space in table */
  var base = null;     /* base value table to use */
  var base_index = 0;
//  var shoextra;    /* extra bits table to use */
  var end;                    /* use base and extra for symbol > end */
  var count = new utils.Buf16(MAXBITS + 1); //[MAXBITS+1];    /* number of codes of each length */
  var offs = new utils.Buf16(MAXBITS + 1); //[MAXBITS+1];     /* offsets in table for each length */
  var extra = null;
  var extra_index = 0;

  var here_bits, here_op, here_val;

  /*
   Process a set of code lengths to create a canonical Huffman code.  The
   code lengths are lens[0..codes-1].  Each length corresponds to the
   symbols 0..codes-1.  The Huffman code is generated by first sorting the
   symbols by length from short to long, and retaining the symbol order
   for codes with equal lengths.  Then the code starts with all zero bits
   for the first code of the shortest length, and the codes are integer
   increments for the same length, and zeros are appended as the length
   increases.  For the deflate format, these bits are stored backwards
   from their more natural integer increment ordering, and so when the
   decoding tables are built in the large loop below, the integer codes
   are incremented backwards.

   This routine assumes, but does not check, that all of the entries in
   lens[] are in the range 0..MAXBITS.  The caller must assure this.
   1..MAXBITS is interpreted as that code length.  zero means that that
   symbol does not occur in this code.

   The codes are sorted by computing a count of codes for each length,
   creating from that a table of starting indices for each length in the
   sorted table, and then entering the symbols in order in the sorted
   table.  The sorted table is work[], with that space being provided by
   the caller.

   The length counts are used for other purposes as well, i.e. finding
   the minimum and maximum length codes, determining if there are any
   codes at all, checking for a valid set of lengths, and looking ahead
   at length counts to determine sub-table sizes when building the
   decoding tables.
   */

  /* accumulate lengths for codes (assumes lens[] all in 0..MAXBITS) */
  for (len = 0; len <= MAXBITS; len++) {
    count[len] = 0;
  }
  for (sym = 0; sym < codes; sym++) {
    count[lens[lens_index + sym]]++;
  }

  /* bound code lengths, force root to be within code lengths */
  root = bits;
  for (max = MAXBITS; max >= 1; max--) {
    if (count[max] !== 0) { break; }
  }
  if (root > max) {
    root = max;
  }
  if (max === 0) {                     /* no symbols to code at all */
    //table.op[opts.table_index] = 64;  //here.op = (var char)64;    /* invalid code marker */
    //table.bits[opts.table_index] = 1;   //here.bits = (var char)1;
    //table.val[opts.table_index++] = 0;   //here.val = (var short)0;
    table[table_index++] = (1 << 24) | (64 << 16) | 0;


    //table.op[opts.table_index] = 64;
    //table.bits[opts.table_index] = 1;
    //table.val[opts.table_index++] = 0;
    table[table_index++] = (1 << 24) | (64 << 16) | 0;

    opts.bits = 1;
    return 0;     /* no symbols, but wait for decoding to report error */
  }
  for (min = 1; min < max; min++) {
    if (count[min] !== 0) { break; }
  }
  if (root < min) {
    root = min;
  }

  /* check for an over-subscribed or incomplete set of lengths */
  left = 1;
  for (len = 1; len <= MAXBITS; len++) {
    left <<= 1;
    left -= count[len];
    if (left < 0) {
      return -1;
    }        /* over-subscribed */
  }
  if (left > 0 && (type === CODES || max !== 1)) {
    return -1;                      /* incomplete set */
  }

  /* generate offsets into symbol table for each length for sorting */
  offs[1] = 0;
  for (len = 1; len < MAXBITS; len++) {
    offs[len + 1] = offs[len] + count[len];
  }

  /* sort symbols by length, by symbol order within each length */
  for (sym = 0; sym < codes; sym++) {
    if (lens[lens_index + sym] !== 0) {
      work[offs[lens[lens_index + sym]]++] = sym;
    }
  }

  /*
   Create and fill in decoding tables.  In this loop, the table being
   filled is at next and has curr index bits.  The code being used is huff
   with length len.  That code is converted to an index by dropping drop
   bits off of the bottom.  For codes where len is less than drop + curr,
   those top drop + curr - len bits are incremented through all values to
   fill the table with replicated entries.

   root is the number of index bits for the root table.  When len exceeds
   root, sub-tables are created pointed to by the root entry with an index
   of the low root bits of huff.  This is saved in low to check for when a
   new sub-table should be started.  drop is zero when the root table is
   being filled, and drop is root when sub-tables are being filled.

   When a new sub-table is needed, it is necessary to look ahead in the
   code lengths to determine what size sub-table is needed.  The length
   counts are used for this, and so count[] is decremented as codes are
   entered in the tables.

   used keeps track of how many table entries have been allocated from the
   provided *table space.  It is checked for LENS and DIST tables against
   the constants ENOUGH_LENS and ENOUGH_DISTS to guard against changes in
   the initial root table size constants.  See the comments in inftrees.h
   for more information.

   sym increments through all symbols, and the loop terminates when
   all codes of length max, i.e. all codes, have been processed.  This
   routine permits incomplete codes, so another loop after this one fills
   in the rest of the decoding tables with invalid code markers.
   */

  /* set up for code type */
  // poor man optimization - use if-else instead of switch,
  // to avoid deopts in old v8
  if (type === CODES) {
    base = extra = work;    /* dummy value--not used */
    end = 19;

  } else if (type === LENS) {
    base = lbase;
    base_index -= 257;
    extra = lext;
    extra_index -= 257;
    end = 256;

  } else {                    /* DISTS */
    base = dbase;
    extra = dext;
    end = -1;
  }

  /* initialize opts for loop */
  huff = 0;                   /* starting code */
  sym = 0;                    /* starting code symbol */
  len = min;                  /* starting code length */
  next = table_index;              /* current table to fill in */
  curr = root;                /* current table index bits */
  drop = 0;                   /* current bits to drop from code for index */
  low = -1;                   /* trigger new sub-table when len > root */
  used = 1 << root;          /* use root table entries */
  mask = used - 1;            /* mask for comparing low */

  /* check available table space */
  if ((type === LENS && used > ENOUGH_LENS) ||
    (type === DISTS && used > ENOUGH_DISTS)) {
    return 1;
  }

  /* process all codes and make table entries */
  for (;;) {
    /* create table entry */
    here_bits = len - drop;
    if (work[sym] < end) {
      here_op = 0;
      here_val = work[sym];
    }
    else if (work[sym] > end) {
      here_op = extra[extra_index + work[sym]];
      here_val = base[base_index + work[sym]];
    }
    else {
      here_op = 32 + 64;         /* end of block */
      here_val = 0;
    }

    /* replicate for those indices with low len bits equal to huff */
    incr = 1 << (len - drop);
    fill = 1 << curr;
    min = fill;                 /* save offset to next table */
    do {
      fill -= incr;
      table[next + (huff >> drop) + fill] = (here_bits << 24) | (here_op << 16) | here_val |0;
    } while (fill !== 0);

    /* backwards increment the len-bit code huff */
    incr = 1 << (len - 1);
    while (huff & incr) {
      incr >>= 1;
    }
    if (incr !== 0) {
      huff &= incr - 1;
      huff += incr;
    } else {
      huff = 0;
    }

    /* go to next symbol, update count, len */
    sym++;
    if (--count[len] === 0) {
      if (len === max) { break; }
      len = lens[lens_index + work[sym]];
    }

    /* create new sub-table if needed */
    if (len > root && (huff & mask) !== low) {
      /* if first time, transition to sub-tables */
      if (drop === 0) {
        drop = root;
      }

      /* increment past last table */
      next += min;            /* here min is 1 << curr */

      /* determine length of next table */
      curr = len - drop;
      left = 1 << curr;
      while (curr + drop < max) {
        left -= count[curr + drop];
        if (left <= 0) { break; }
        curr++;
        left <<= 1;
      }

      /* check for enough space */
      used += 1 << curr;
      if ((type === LENS && used > ENOUGH_LENS) ||
        (type === DISTS && used > ENOUGH_DISTS)) {
        return 1;
      }

      /* point entry in root table to sub-table */
      low = huff & mask;
      /*table.op[low] = curr;
      table.bits[low] = root;
      table.val[low] = next - opts.table_index;*/
      table[low] = (root << 24) | (curr << 16) | (next - table_index) |0;
    }
  }

  /* fill in remaining table entry if code is incomplete (guaranteed to have
   at most one remaining entry, since if the code is incomplete, the
   maximum code length that was allowed to get this far is one bit) */
  if (huff !== 0) {
    //table.op[next + huff] = 64;            /* invalid code marker */
    //table.bits[next + huff] = len - drop;
    //table.val[next + huff] = 0;
    table[next + huff] = ((len - drop) << 24) | (64 << 16) |0;
  }

  /* set return parameters */
  //opts.table_index += used;
  opts.bits = root;
  return 0;
};

},
function(module,exports,rq){
// String encode/decode helpers
'use strict';


var utils = rq(2);


// Quick check if we can use fast array to bin string conversion
//
// - apply(Array) can fail on Android 2.2
// - apply(Uint8Array) can fail on iOS 5.1 Safari
//
var STR_APPLY_OK = true;
var STR_APPLY_UIA_OK = true;

try { String.fromCharCode.apply(null, [ 0 ]); } catch (__) { STR_APPLY_OK = false; }
try { String.fromCharCode.apply(null, new Uint8Array(1)); } catch (__) { STR_APPLY_UIA_OK = false; }


// Table with utf8 lengths (calculated by first byte of sequence)
// Note, that 5 & 6-byte values and some 4-byte values can not be represented in JS,
// because max possible codepoint is 0x10ffff
var _utf8len = new utils.Buf8(256);
for (var q = 0; q < 256; q++) {
  _utf8len[q] = (q >= 252 ? 6 : q >= 248 ? 5 : q >= 240 ? 4 : q >= 224 ? 3 : q >= 192 ? 2 : 1);
}
_utf8len[254] = _utf8len[254] = 1; // Invalid sequence start


// convert string to array (typed, when possible)
exports.string2buf = function (str) {
  var buf, c, c2, m_pos, i, str_len = str.length, buf_len = 0;

  // count binary size
  for (m_pos = 0; m_pos < str_len; m_pos++) {
    c = str.charCodeAt(m_pos);
    if ((c & 0xfc00) === 0xd800 && (m_pos + 1 < str_len)) {
      c2 = str.charCodeAt(m_pos + 1);
      if ((c2 & 0xfc00) === 0xdc00) {
        c = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        m_pos++;
      }
    }
    buf_len += c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
  }

  // allocate buffer
  buf = new utils.Buf8(buf_len);

  // convert
  for (i = 0, m_pos = 0; i < buf_len; m_pos++) {
    c = str.charCodeAt(m_pos);
    if ((c & 0xfc00) === 0xd800 && (m_pos + 1 < str_len)) {
      c2 = str.charCodeAt(m_pos + 1);
      if ((c2 & 0xfc00) === 0xdc00) {
        c = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        m_pos++;
      }
    }
    if (c < 0x80) {
      /* one byte */
      buf[i++] = c;
    } else if (c < 0x800) {
      /* two bytes */
      buf[i++] = 0xC0 | (c >>> 6);
      buf[i++] = 0x80 | (c & 0x3f);
    } else if (c < 0x10000) {
      /* three bytes */
      buf[i++] = 0xE0 | (c >>> 12);
      buf[i++] = 0x80 | (c >>> 6 & 0x3f);
      buf[i++] = 0x80 | (c & 0x3f);
    } else {
      /* four bytes */
      buf[i++] = 0xf0 | (c >>> 18);
      buf[i++] = 0x80 | (c >>> 12 & 0x3f);
      buf[i++] = 0x80 | (c >>> 6 & 0x3f);
      buf[i++] = 0x80 | (c & 0x3f);
    }
  }

  return buf;
};

// Helper (used in 2 places)
function buf2binstring(buf, len) {
  // On Chrome, the arguments in a function call that are allowed is `65534`.
  // If the length of the buffer is smaller than that, we can use this optimization,
  // otherwise we will take a slower path.
  if (len < 65534) {
    if ((buf.subarray && STR_APPLY_UIA_OK) || (!buf.subarray && STR_APPLY_OK)) {
      return String.fromCharCode.apply(null, utils.shrinkBuf(buf, len));
    }
  }

  var result = '';
  for (var i = 0; i < len; i++) {
    result += String.fromCharCode(buf[i]);
  }
  return result;
}


// Convert byte array to binary string
exports.buf2binstring = function (buf) {
  return buf2binstring(buf, buf.length);
};


// Convert binary string (typed, when possible)
exports.binstring2buf = function (str) {
  var buf = new utils.Buf8(str.length);
  for (var i = 0, len = buf.length; i < len; i++) {
    buf[i] = str.charCodeAt(i);
  }
  return buf;
};


// convert array to string
exports.buf2string = function (buf, max) {
  var i, out, c, c_len;
  var len = max || buf.length;

  // Reserve max possible length (2 words per char)
  // NB: by unknown reasons, Array is significantly faster for
  //     String.fromCharCode.apply than Uint16Array.
  var utf16buf = new Array(len * 2);

  for (out = 0, i = 0; i < len;) {
    c = buf[i++];
    // quick process ascii
    if (c < 0x80) { utf16buf[out++] = c; continue; }

    c_len = _utf8len[c];
    // skip 5 & 6 byte codes
    if (c_len > 4) { utf16buf[out++] = 0xfffd; i += c_len - 1; continue; }

    // apply mask on first byte
    c &= c_len === 2 ? 0x1f : c_len === 3 ? 0x0f : 0x07;
    // join the rest
    while (c_len > 1 && i < len) {
      c = (c << 6) | (buf[i++] & 0x3f);
      c_len--;
    }

    // terminated by end of string?
    if (c_len > 1) { utf16buf[out++] = 0xfffd; continue; }

    if (c < 0x10000) {
      utf16buf[out++] = c;
    } else {
      c -= 0x10000;
      utf16buf[out++] = 0xd800 | ((c >> 10) & 0x3ff);
      utf16buf[out++] = 0xdc00 | (c & 0x3ff);
    }
  }

  return buf2binstring(utf16buf, out);
};


// Calculate max possible position in utf8 buffer,
// that will not break sequence. If that's not possible
// - (very small limits) return max size as is.
//
// buf[] - utf8 bytes array
// max   - length limit (mandatory);
exports.utf8border = function (buf, max) {
  var pos;

  max = max || buf.length;
  if (max > buf.length) { max = buf.length; }

  // go back from last position, until start of sequence found
  pos = max - 1;
  while (pos >= 0 && (buf[pos] & 0xC0) === 0x80) { pos--; }

  // Very small and broken sequence,
  // return max, because we should return something anyway.
  if (pos < 0) { return max; }

  // If we came to start of buffer - that means buffer is too small,
  // return max too.
  if (pos === 0) { return max; }

  return (pos + _utf8len[buf[pos]] > max) ? pos : max;
};

},
function(module,exports,rq){
'use strict';

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

module.exports = {

  /* Allowed flush values; see deflate() and inflate() below for details */
  Z_NO_FLUSH:         0,
  Z_PARTIAL_FLUSH:    1,
  Z_SYNC_FLUSH:       2,
  Z_FULL_FLUSH:       3,
  Z_FINISH:           4,
  Z_BLOCK:            5,
  Z_TREES:            6,

  /* Return codes for the compression/decompression functions. Negative values
  * are errors, positive values are used for special but normal events.
  */
  Z_OK:               0,
  Z_STREAM_END:       1,
  Z_NEED_DICT:        2,
  Z_ERRNO:           -1,
  Z_STREAM_ERROR:    -2,
  Z_DATA_ERROR:      -3,
  //Z_MEM_ERROR:     -4,
  Z_BUF_ERROR:       -5,
  //Z_VERSION_ERROR: -6,

  /* compression levels */
  Z_NO_COMPRESSION:         0,
  Z_BEST_SPEED:             1,
  Z_BEST_COMPRESSION:       9,
  Z_DEFAULT_COMPRESSION:   -1,


  Z_FILTERED:               1,
  Z_HUFFMAN_ONLY:           2,
  Z_RLE:                    3,
  Z_FIXED:                  4,
  Z_DEFAULT_STRATEGY:       0,

  /* Possible values of the data_type field (though see inflate()) */
  Z_BINARY:                 0,
  Z_TEXT:                   1,
  //Z_ASCII:                1, // = Z_TEXT (deprecated)
  Z_UNKNOWN:                2,

  /* The deflate compression method */
  Z_DEFLATED:               8
  //Z_NULL:                 null // Use -1 or null inline, depending on var type
};

},
function(module,exports,rq){
'use strict';

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

module.exports = {
  2:      'need dictionary',     /* Z_NEED_DICT       2  */
  1:      'stream end',          /* Z_STREAM_END      1  */
  0:      '',                    /* Z_OK              0  */
  '-1':   'file error',          /* Z_ERRNO         (-1) */
  '-2':   'stream error',        /* Z_STREAM_ERROR  (-2) */
  '-3':   'data error',          /* Z_DATA_ERROR    (-3) */
  '-4':   'insufficient memory', /* Z_MEM_ERROR     (-4) */
  '-5':   'buffer error',        /* Z_BUF_ERROR     (-5) */
  '-6':   'incompatible version' /* Z_VERSION_ERROR (-6) */
};

},
function(module,exports,rq){
'use strict';

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

function ZStream() {
  /* next input byte */
  this.input = null; // JS specific, because we have no pointers
  this.next_in = 0;
  /* number of bytes available at input */
  this.avail_in = 0;
  /* total number of input bytes read so far */
  this.total_in = 0;
  /* next output byte should be put there */
  this.output = null; // JS specific, because we have no pointers
  this.next_out = 0;
  /* remaining free space at output */
  this.avail_out = 0;
  /* total number of bytes output so far */
  this.total_out = 0;
  /* last error message, NULL if no error */
  this.msg = ''/*Z_NULL*/;
  /* not visible by applications */
  this.state = null;
  /* best guess about the data type: binary or text */
  this.data_type = 2/*Z_UNKNOWN*/;
  /* adler32 value of the uncompressed data */
  this.adler = 0;
}

module.exports = ZStream;

},
function(module,exports,rq){
'use strict';

// (C) 1995-2013 Jean-loup Gailly and Mark Adler
// (C) 2014-2017 Vitaly Puzrin and Andrey Tupitsin
//
// This software is provided 'as-is', without any express or implied
// warranty. In no event will the authors be held liable for any damages
// arising from the use of this software.
//
// Permission is granted to anyone to use this software for any purpose,
// including commercial applications, and to alter it and redistribute it
// freely, subject to the following restrictions:
//
// 1. The origin of this software must not be misrepresented; you must not
//   claim that you wrote the original software. If you use this software
//   in a product, an acknowledgment in the product documentation would be
//   appreciated but is not required.
// 2. Altered source versions must be plainly marked as such, and must not be
//   misrepresented as being the original software.
// 3. This notice may not be removed or altered from any source distribution.

function GZheader() {
  /* true if compressed data believed to be text */
  this.text       = 0;
  /* modification time */
  this.time       = 0;
  /* extra flags (not used when writing a gzip file) */
  this.xflags     = 0;
  /* operating system */
  this.os         = 0;
  /* pointer to extra field or Z_NULL if none */
  this.extra      = null;
  /* extra field length (valid if extra != Z_NULL) */
  this.extra_len  = 0; // Actually, we don't need it in JS,
                       // but leave for few code modifications

  //
  // Setup limits is not necessary because in js we should not preallocate memory
  // for inflate use constant limit in 65536 bytes
  //

  /* space at extra (only when reading header) */
  // this.extra_max  = 0;
  /* pointer to zero-terminated file name or Z_NULL */
  this.name       = '';
  /* space at name (only when reading header) */
  // this.name_max   = 0;
  /* pointer to zero-terminated comment or Z_NULL */
  this.comment    = '';
  /* space at comment (only when reading header) */
  // this.comm_max   = 0;
  /* true if there was or will be a header crc */
  this.hcrc       = 0;
  /* true when done reading gzip header (not used when writing a gzip file) */
  this.done       = false;
}

module.exports = GZheader;

}],cache={};function rq(i){if(cache[i])return cache[i].exports;const m=cache[i]={exports:{}};modules[i](m,m.exports,rq);return m.exports}return rq(0).inflate})();

// Keep positions lossless for hinge alignment, reduce normals, linear colors and UVs.
function restoreBuffers(bytes,n){
 const b=bytes.byteOffset%4?bytes.slice():bytes, k=b.buffer, p=b.byteOffset, ni=(b.byteLength-32*n)/2
 if(ni<0||ni%3)throw Error('模型分组不完整')
 const out=new Uint8Array((11*n+ni)*4),v=new Float32Array(out.buffer)
 let idx=0
 for(const [src,w,m] of [[new Float32Array(k,p,3*n),3,1],[new Int16Array(k,p+12*n,3*n),3,16384],[new Int16Array(k,p+18*n,3*n),3,8192],[new Int32Array(k,p+24*n,2*n),2,8192]]){
    for(let c=0;c<w;c++)for(let i=0;i<n;i++)v[idx+i*w+c]=src[c*n+i]/m
    idx+=n*w
 }
 new Uint32Array(out.buffer,44*n).set(new Uint16Array(k,p+32*n,ni))
 return out
}

const expanded=[["cab5_caseH|ashwood",7344,0,47017],["cab5_caseH|metal",1512,47017,9784],["cab5_caseH|lacquer",648,56801,5220],["cab5_doorH|metal",2592,62021,15088],["cab5_doorH|lacquer",4536,77109,28813],["cab5_doorH|brass",1512,105922,8588],["cab5_doorH|plain",1512,114510,8724],["cab6_caseL|ashwood",3456,123234,26478],["cab6_caseL|leather",1728,149712,13412],["cab6_caseL|metal",864,163124,6096],["cab6_caseL|lacquer",432,169220,3583],["cab6_caseH|ashwood",2160,172803,16431],["cab6_caseH|lacquer",648,189234,5573],["cab6_doorL|lacquer",432,194807,3426],["cab6_doorL|metal",3024,198233,17711],["cab6_doorH|lacquer",432,215944,3575],["cab6_doorH|metal",1296,219519,7729],["cab4_caseL|lacquer",6720,227248,52300],["cab4_caseL|metal",432,279548,3840],["cab4_caseL|leather",9720,283388,70325],["cab4_caseH|lacquer",25536,353713,144641],["cab4_caseH|plain",1512,498354,12295],["cab4_caseH|leather",864,510649,7331],["cab4_doorL|lacquer",20928,517980,148162],["cab4_doorH|lacquer",21024,666142,146508],["cab12_caseL|lacquer",6264,812650,52729],["cab12_caseL|marble",432,865379,3870],["cab12_caseL|plain",1512,869249,12261],["cab12_caseH|lacquer",7128,881510,58957],["cab12_caseH|marble",216,940467,2097],["cab12_caseH|plain",648,942564,5649],["cab12_doorL|lacquer",10080,948213,73161],["cab12_doorH|lacquer",8832,1021374,66439],["cab13_caseL|lacquer",1296,1087813,11533],["cab13_caseL|ashwood",864,1099346,7334],["cab13_caseL|plain",648,1106680,5589],["cab13_doorL|ashwood",8424,1112269,60035],["cab2_caseL|lacquer",6912,1172304,49169],["cab2_caseL|leather",6480,1221473,40277],["cab2_caseH|lacquer",6696,1261750,48419],["cab2_caseH|plain",216,1310169,1828],["cab2_doorL|lacquer",16128,1311997,98895],["cab2_doorH|lacquer",19872,1410892,106373],["cab3_caseL|lacquer",2160,1517265,18764],["cab3_caseL|metal",4752,1536029,29578],["cab3_caseH|lacquer",2808,1565607,24547],["cab3_caseH|plain",216,1590154,1990],["cab3_doorL|lacquer",4320,1592144,35225],["cab3_doorH|lacquer",9936,1627369,77216],["cab1_caseL|lacquer",3888,1704585,31685],["cab1_caseL|leather",4320,1736270,29645],["cab1_caseL|plain",432,1765915,3973],["cab1_doorL|lacquer",5952,1769888,41689],["cab1_caseH|lacquer",2592,1811577,21363],["cab1_doorH|lacquer",2160,1832940,18970],["cab1_doorH|brass",216,1851910,1826],["cab11_caseL|lacquer",3240,1853736,26693],["cab11_caseH|lacquer",2808,1880429,24148],["cab11_doorL|lacquer",8424,1904577,68325],["cab11_doorH|lacquer",8424,1972902,68306],["cab14_caseL|lacquer",8640,2041208,59486],["cab14_caseL|leather",3456,2100694,23376],["cab14_caseL|marble",432,2124070,3872],["cab14_caseL|ashwood",216,2127942,1870],["cab14_caseL|plain",216,2129812,1889],["cab14_caseH|lacquer",7776,2131701,54120],["cab14_caseH|marble",216,2185821,2011],["cab14_caseH|plain",2376,2187832,17206],["cab14_caseH|ashwood",216,2205038,1762],["cab14_doorL|lacquer",11712,2206800,71804],["cab14_doorL|ashwood",4320,2278604,29910],["cab14_doorH|lacquer",6720,2308514,42940],["cab14_doorH|ashwood",4320,2351454,30013],["cab0_caseL|lacquer",5760,2381467,32075],["cab0_caseL|metal",648,2413542,5131],["cab0_caseL|marble",648,2418673,5038],["cab0_doorL|ashwood",12480,2423711,75850],["cab0_caseH|lacquer",9072,2499561,51488],["cab0_doorH|lacquer",8736,2551049,51290],["cab15_caseL|lacquer",5400,2602339,48383],["cab15_caseH|lacquer",4320,2650722,38178],["cab15_doorH|lacquer",8640,2688900,68135],["cab15_doorL|lacquer",2808,2757035,25836],["cab16_caseL|lacquer",5616,2782871,46183],["cab16_caseL|leather",2592,2829054,19328],["cab16_caseL|marble",1080,2848382,8271],["cab16_caseL|plain",1944,2856653,13746],["cab16_doorL|lacquer",7680,2870399,58122],["cab9_caseL|lacquer",3672,2928521,31283],["cab9_caseL|leather",1728,2959804,14274],["cab9_caseL|brass",432,2974078,3824],["cab9_caseH|lacquer",2592,2977902,21852],["cab9_doorL|lacquer",5088,2999754,35418],["cab9_doorH|lacquer",8640,3035172,68770],["cab10_caseL|lacquer",3024,3103942,26844],["cab10_caseL|plain",864,3130786,8053],["cab10_doorL|lacquer",216,3138839,1820],["cab10_caseH|plain",1296,3140659,11309],["cab7_caseL|lacquer",3672,3151968,30773],["cab7_caseL|marble",216,3182741,1981],["cab7_caseH|lacquer",2376,3184722,20181],["cab7_doorL|lacquer",7776,3204903,63729],["cab7_doorH|lacquer",2160,3268632,19527],["cab8_caseL|lacquer",2592,3288159,21683],["cab8_caseH|lacquer",3888,3309842,31677],["cab8_doorL|lacquer",4320,3341519,35749],["cab8_doorH|lacquer",9936,3377268,78475],["trim|ornament",26681,3455743,264890],["cab1_caseH|ornament",4072,3720633,50527],["ceiling|ornament",528,3771160,3188],["sofa|woven",6962,3774348,112793],["furniture|woven",20516,3887141,247236],["furniture|plain",57334,4134377,1010559],["furniture|walnut",11724,5144936,68660],["furniture|metal",161,5213596,1178],["furniture|brass",112,5214774,417],["furniture|glazing",680,5215191,3328]]
for(const [key,count,offset,n] of expanded){
 const zip=window.tourPacked.subarray(offset,offset+n)

 const bytes=restoreBuffers(unpackParts(zip),count),src=new Float32Array(bytes.buffer,bytes.byteOffset,count*11);
 const idx=new Uint32Array(bytes.buffer,bytes.byteOffset+44*count,(bytes.byteLength-44*count)/4);
 parts[key]={p:src.subarray(0,count*3),n:src.subarray(count*3,count*6),c:src.subarray(count*6,count*9),uv:src.subarray(count*9),idx:idx.length&&count<65535?new Uint16Array(idx):idx}
}
window.tourPacked=null;const urls={"floor":"v2/floor.jpg","floor_normal":"v2/floor_normal.jpg","floor_rough":"v2/floor_rough.jpg","oak":"v2/oak.jpg","oak_normal":"v2/oak_normal.jpg","oak_rough":"v2/oak_rough.jpg"}, loader=new T.TextureLoader()
function images(k){
 const result={}
 for(const [property,suffix] of [['map',''],['normalMap','_normal'],['roughnessMap','_rough']]){
  let done,bad; surfaceReady.push(new Promise((ok,err)=>{done=ok;bad=err}));
  const tex=loader.load(urls[k+suffix],()=>{request();done(true)},undefined,bad)
  tex.userData.mimeType='image/jpeg';tex.name=k+suffix;tex.anisotropy=4;
  tex.wrapS=tex.wrapT=T.RepeatWrapping;if(!suffix)tex.colorSpace=T.SRGBColorSpace;
  result[property]=tex
 }
 return result
}
const oak=images('oak')
for(const [mat,imgs,scale] of [['timber',images('floor'),1],['ashwood',oak,.85],['walnut',oak,.72]]){
 let m=mats[mat];Object.assign(m,imgs);m.normalScale.setScalar(scale);m.roughness=1;m.bumpMap=null
}
mats.lacquer.roughness=.44;mats.brass.metalness=.42;mats.brass.roughness=.27;
})();

bake()
const outside=new T.Group(),extReady=surfaceReady.slice(),deg=PI/180;outside.name='窗景示意';scene.add(outside)


















































































































































































let sky=new T.Mesh(new T.SphereGeometry(61,48,36),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;void main(){float h=normalize(d).y;gl_FragColor=vec4(mix(vec3(.99,.825,.583),vec3(.26,.51,.81),smoothstep(-.13,.54,h)),1.);}' }));sky.position.set(6,1,7);sky.renderOrder=-10;outside.add(sky)

// 程序生成的远景与林缘，无现场照片或地标。
{
 const n=256,noise=new Uint8Array(n*n)
 let cursor=16481
 for(let j=0;j<noise.length;j++){
  cursor=(Math.imul(cursor,1664525)+1013904223)>>>0
  noise[j]=cursor>>>24
 }
 const tex=new T.DataTexture(noise,n,n,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 sky.material.uniforms.field={value:tex}
 sky.material.uniforms.eve={value:0}
 sky.material.fragmentShader=`
 varying vec3 d;
 uniform sampler2D field; uniform float eve;
 float grad(vec2 v){return texture2D(field,(v+.5)/256.).r-.5;}
 float fbm(vec2 v){
  mat2 r=mat2(1.62,1.23,-1.23,1.62);
  float a=grad(v);v=r*v+3.9;
  a+=.54*grad(v);v=r*v+1.3;
  a+=.27*grad(v);v=r*v;
  return a+.138*grad(v);
 }
 void main(){
  vec3 v=normalize(d);float h=v.y;
  vec2 xz=normalize(v.xz+vec2(.000001));
  vec2 uv=xz*vec2(137.,119.)+h*vec2(61.,-97.);
  float halo=pow(max(0.,dot(v,normalize(vec3(-.876,.14,.455)))),7.);
  vec3 skyTop=mix(vec3(.233,.49,.735),vec3(.35,.438,.58),eve);
  vec3 horizon=mix(vec3(.859,.897,.874),vec3(1.1,.703,.392)+halo*vec3(.66,.39,.075),eve);
  vec3 c=mix(horizon,skyTop,smoothstep(-.119,.48,h));
  float cloud=fbm(xz*6.+h*vec2(5.,22.))+.25*fbm(uv*.8);
  c=mix(c,mix(vec3(.956,.94,.896),vec3(1.,.773,.583),eve),.38*smoothstep(.02,.47,cloud));
  float f=fbm(uv*1.42),g=fbm(uv*5.96);
  vec3 ink=vec3(.022,.045,.083)*(1.22+.36*h);
  vec3 veil=mix(vec3(.581,.694,.737),vec3(.756,.558,.477),eve);
  float ridge=.076*fbm(xz*6.)-.007+.008*f;
  float hill=.065*fbm(xz*13.)-.054+.013*g;
  float layer1=1.-smoothstep(ridge-.005,ridge+.009,h);
  float layer2=1.-smoothstep(hill-.003,hill+.01,h);
  c=mix(c,veil+.065*f+.027*g,layer1);
  c=mix(c,mix(vec3(.33,.488,.464),vec3(.468,.456,.37),eve)+.10*f+.036*g,layer2);
  float wood=.081*fbm(xz*23.)-.112+.046*f+.022*g;
  float mass=1.-smoothstep(wood-.006,wood+.003,h);
  float leaves=fbm(uv*12.7);
  float luma=.37*f+.30*g+.17*leaves;
  vec3 green=mix(vec3(.149,.27,.174),vec3(.60,.657,.383),clamp(.45+luma,0.,1.));
  green=mix(green,veil,.13+.25*smoothstep(-.52,-.051,h));
  c=mix(c,green*mix(vec3(1.),vec3(1.07,.808,.61),eve),mass);
  ink*=1.-.21*layer1-.14*layer2-.27*mass;
  ink+=vec3(.009)*luma;
  gl_FragColor=vec4(mix(c,ink,roseNight),1.);
 }`
 sky.renderOrder=2
}




let preset=null,lookIndex=-1,wardrobe=false,seated=false,mode=0,selected=0,withLabels=true,fullWall=false,withFurn=true,az=.34,el=1.008,cx=6.25,cz=7.15,mag=1,ex,ez,yaw,pitch,job=0;
const sun=new T.DirectionalLight(0xfff2dc,1.89),hemi=new T.HemisphereLight(0xfffdf9,0xe0d3c2,2.15),bounce=new T.DirectionalLight(0xe6f3ff,.59)
sun.position.set(-3,18,14);sun.target.position.set(6,0,7);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.1,far:55});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.014;sun.shadow.bias=-.0002;sun.shadow.radius=3;
bounce.position.set(4,5,-4);scene.add(hemi,sun,sun.target,bounce)
const ground=new T.Mesh(new T.PlaneGeometry(150,150),new T.ShadowMaterial({opacity:.2}));ground.rotation.x=-PI/2;ground.position.y=-.237;ground.receiveShadow=true;scene.add(ground)
const btns=Array.from($('modes').children),nav=[],pins=[],touch=new Map(),keys=new Set()
function pressed(b,v){b.setAttribute('aria-pressed',!!v)}
function ui(){
 const eye=mode===2,r=rooms[selected],high=eye||fullWall
 for(let [k,group] of Object.entries(shelves))for(let obj of group)obj.visible=({high,trim:high,lighting:high,joinery:high,ceiling:eye,tops:!high,furniture:withFurn&&!emptyShot,sofa:withFurn,tv:withFurn,dryer:high,fridgeHigh:high,showerGlass:high,desk1:withFurn,desk2:withFurn,seat1:withFurn,seat2:withFurn})[k]??true
 outside.visible=eye
 $('look').hidden=selected!==10
 Array.from($('look').children).forEach((b,i)=>pressed(b,i>=3?preset===b.textContent:i===lookIndex))
 $('laundry').hidden=true

 ground.visible=!eye;lightingMode(eye);showShortcuts()
 stage.classList.toggle('eye',eye);$('walk').hidden=!eye;$('labels').hidden=eye||!withLabels;$('marks').hidden=$('walls').hidden=$('plus').hidden=$('minus').hidden=eye;
 for(let [k,v] of [['furn',withFurn],['walls',fullWall],['marks',withLabels]])pressed($(k),k==='furn'?v&&!emptyShot:v)
 btns.forEach((btn,i)=>pressed(btn,mode===i));nav.forEach((btn,i)=>pressed(btn,i===selected));pins.forEach((btn,i)=>pressed(btn,i===selected))
 $('office').hidden=selected!==7;pressed($('front'),eye&&!wardrobe);pressed($('back'),eye&&wardrobe)
 $('seat').hidden=selected!==1||!withFurn;$('seat').textContent=seated?'回到入口':'沙发视角'
 $('where').textContent=r[0]+'  /  '+(seated?'沙发视角':eye?'人眼视角':high?'完整墙体':'水平剖切')
 $('hint').textContent=seated?'拖动转向 · 移动即可起身':eye?'点柜门开关 · 拖动转向':mode?'拖动平移 · 滚轮或双指缩放':'拖动旋转 · 滚轮或双指缩放'
 if(sunTime&&!solo){const h=solar.read();$('hint').textContent=h.date.slice(5).replace('-','/')+' '+h.stamp+(h.night?' · 无直射':' · 日照模拟')}
 if(preset)$('where').textContent=r[0]+'  /  '+preset
 $('title').textContent=r[0];$('desc').textContent=r[2];$('sub').textContent=r[1];
 $('mobilePic').hidden=selected!==0
 updatePreview()

 cabUi(eye,high);syncLampUI(eye,high);
 if(renderer){renderer.shadowMap.needsUpdate=true;request()}
}
function locate(i,m=mode){
 solo=0;
 emptyShot=false;preset=null;lookIndex=-1;wardrobe=false;seated=false;mode=m;if(!i&&mode===2)mode=0;selected=i;const r=rooms[i]
 cx=r[4];cz=r[5];ex=r[6];ez=r[7];yaw=Math.atan2(r[8]-ex,r[9]-ez);pitch=({6:-.205,7:-.135,8:-.236,10:-.077,11:-.13,12:-.137})[i]??-.18
 az=mode?0:.34;el=mode?PI/2-.00001:1.008;mag=1;keys.clear();ui()
 if(stage.clientWidth<820)nav[i].scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'})
}

$('laundry').onclick=()=>locate(12,2)
Array.from($('look').children).forEach((b,i)=>b.onclick=()=>{
 locate(10,2);lookIndex=i;ex=[6.384,6.776,7.63][i];ez=[13.72,13.545,13.754][i];yaw=[39,-3,-54][i]*deg;pitch=[-.055,-.105,.006][i];ui()
})
btns.forEach((b,i)=>b.onclick=()=>locate(i===2&&!selected?1:selected,i))
rooms.forEach(([name],i)=>{
 function make(id){let b=document.createElement('button');b.textContent=name;b.onclick=()=>locate(i);$(id).append(b);return b}
 nav.push(make('roomList'));if(i)pins[i]=make('labels')
})
$('front').onclick=()=>locate(7,2)
$('back').onclick=()=>{locate(7,2);wardrobe=true;ex=1.243;ez=3.74;yaw=Math.atan2(1.15,-1.72);pitch=-.106;ui()}
$('seat').onclick=()=>{
 if(seated){locate(1,2);return}
 locate(1,2);seated=true;ex=5.78;ez=10.182;yaw=PI/2;pitch=-.035;ui()
}
$('walls').onclick=()=>{fullWall=!fullWall;ui()}
$('marks').onclick=()=>{withLabels=!withLabels;ui()}
$('furn').onclick=()=>{if(emptyShot){emptyShot=false;withFurn=true}else withFurn=!withFurn;if(!withFurn)deskMode=0;if(seated)locate(1,2);else ui()}
$('reset').onclick=()=>locate(mode===2?selected:0)
function modal(){keys.clear();$('modalTitle').textContent='模型说明';$('modal').showModal();$('modal').scrollTop=0}
$('help').onclick=()=>modal(false);$('mobilePic').onclick=()=>{locate(2,2);[...$('shots').children].find(b=>b.textContent==='岛台').click()};$('close').onclick=()=>$('modal').close();$('modal').onclick=e=>{if(e.target===$('modal'))$('modal').close()}
function zoom(k){if(solo){mag=clamp(mag*k,.4,5);request();return}mag=clamp(mag*k,selected?.28:.53,selected?3.2:9);request()}
$('plus').onclick=()=>zoom(1.25);$('minus').onclick=()=>zoom(.8);
function request(){if(!job&&renderer)job=requestAnimationFrame(draw)}
let scale=1,prevTime=0
// 为全屋标签及其指引线留出空间。保持实际投影点和相机、房间模型不变。
function placeRoomPins(w,h){
 const layer=$('labels'),area=layer.getBoundingClientRect()
 const occupied=[]
 for(const e of stage.querySelectorAll(':scope > .float,#badge,#compass')){
  const r=e.getBoundingClientRect()
  if(!r.width||!r.height)continue
  occupied.push([r.left-area.left,r.top-area.top,r.right-area.left,r.bottom-area.top])
 }
 // 先统一读取尺寸，避免按房间反复触发布局。
 const entries=pins.map(b=>[b,b.offsetWidth/2,b.offsetHeight/2])
 entries.forEach(([b,u,v])=>{
  if(b.guide)b.guide.hidden=true
  if(!u||!v)return
  const x0=parseFloat(b.style.left)*w/100,y0=parseFloat(b.style.top)*h/100
  let x=x0,y=y0
  function open(px,py){
   return px>=u&&px<=w-u&&py>=v&&py<=h-v&&
     !occupied.some(([l,t,r,d])=>px+u+2>l&&px-u-2<r&&py+v+2>t&&py-v-2<d)
  }
  if(!open(x,y)){
   let found=false
   search:for(let radius=3;radius<=72;radius+=3)for(let j=0;j<16;j++){
    const a=j*PI/8,px=x0+radius*Math.sin(a),py=y0-radius*Math.cos(a)
    if(open(px,py)){x=px;y=py;found=true;break search}
   }
   if(!found){b.hidden=true;return}
   b.style.left=x+'px';b.style.top=y+'px'
   const length=Math.hypot(x-x0,y-y0)
   if(length>14){
    if(!b.guide)b.guide=layer.insertBefore(document.createElement('i'),layer.firstChild)
    b.guide.hidden=false
    b.guide.style.cssText='pointer-events:none;position:absolute;height:1px;background:#254f41;box-shadow:0 0 0 1px #ffffff80;transform-origin:left center;left:'+x0+'px;top:'+y0+'px;width:'+length+'px;transform:rotate('+Math.atan2(y-y0,x-x0)+'rad)'
   }
  }
  occupied.push([x-u,y-v,x+u,y+v])
 })
}
function draw(now){
 job=0;let width=stage.clientWidth,height=stage.clientHeight,ratio=width/height,eye=mode===2
 if(width<1||height<1)return
 showSoft.value.set(+withFurn,+!emptyShot)
 joinery.animate(now)
 if(solo){cabinetCamera(width,height,ratio)}else if(eye){
 if(keys.size){move(Math.min(.06,(now-prevTime)/1000));request()}prevTime=now
 cam=persp;cam.aspect=ratio;cam.fov=lookIndex>=0?(ratio<.85?78:lookIndex===0?Math.min(49,2*Math.atan(.535/ratio)/deg):52):ratio<.85?85:selected===7?76:69;if(preset==='次卧光斑')cam.fov=ratio<.85?91:77;if(preset==='岛台')cam.fov=ratio<.85?99:74;if(preset==='看冰箱')cam.fov=ratio<.85?82:74;if(['鞋柜','洗烘位','圆弧柜','过道柜'].includes(preset))cam.fov=ratio<.85?94:87;
 if(!preset&&lookIndex<0){
  if(selected===6)cam.fov=ratio<.85?89:76;
  if(selected===8)cam.fov=ratio<.85?89:69;
  if(selected===11)cam.fov=ratio<.85?91:73;
  if(selected===12)cam.fov=ratio<.85?82:65;
 }
 if(lampByTitle[preset]){const f=lampByTitle[preset][7];cam.fov=Math.max(f,Math.min(105,2*Math.atan(Math.tan((preset==='三盏吊灯'?26:f*.58)*deg)/ratio)/deg))}if(selected===7&&ratio<.82&&!wardrobe)cam.fov=Math.min(109,Math.max(82,2*Math.atan(.674/ratio)/deg));const eyeH=seated?1.14:preset==='岛台'?1.335:1.55;cam.position.set(ex,eyeH,ez);cam.lookAt(ex+Math.sin(yaw)*Math.cos(pitch),eyeH+Math.sin(pitch),ez+Math.cos(yaw)*Math.cos(pitch))
 }else{
 let s=Math.sin(az),c=Math.cos(az),u=Math.sin(el),v=Math.cos(el),rx=Math.abs(c),rz=Math.abs(s);
 let span=(selected?rooms[selected][10]*Math.max(1,1/ratio):Math.max((14.3*rx+12.53*rz)*u+(fullWall?2.86:1.65)*v,(12.53*rx+14.3*rz)/ratio)*(width<660?1.1:1.15))/mag;
 scale=span/height;cam=ortho;Object.assign(cam,{top:span/2,bottom:-span/2,left:-span*ratio/2,right:span*ratio/2,near:.01,far:110})
 let y=fullWall?1.2:.42;cam.position.set(cx+s*v*35,y+u*35,cz+c*v*35);cam.lookAt(cx,y,cz)
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 $('compass').style.transform='rotate('+(eye?yaw-PI:az)+'rad)'
 if(!eye&&withLabels)pins.forEach((b,i)=>{
 let r=rooms[i],q=V(r[4],.78,r[5]).project(cam)
 b.hidden=(selected&&i!==selected)||Math.abs(q.x)>.96||Math.abs(q.y)>.95
 b.style.padding=height<250?'1px 2px':'';b.style.left=(q.x+1)*50+'%';b.style.top=(1-q.y)*50+'%'
 })
 if(!eye&&withLabels&&!solo)placeRoomPins(width,height)
 showFrame(eye)
}
// 行走判定取现有模型的平面轮廓，.088 是原漫游的相机避让量，不是实测通行净距。
const walkFixed=[
 ...cabGroups[15].flatMap(g=>g.solids), // 冰箱柜原来只登记在单柜分组
 [7.798,.90,7.882,1.893],[7.798,3.237,7.882,4.23], // 厨房玻璃移门两端
 [9.72,12.288,10.84,12.372], // 次卧叠放在一侧的两片玻璃
 [.51,7.145,.93,7.81],[4.16,1.92,4.58,2.585], // 两个坐便器
 [.245,8.437,1.198,8.47],[3.235,1.822,4.745,1.848] // 关闭的淋浴玻璃
]
const walkAV=[[5.143,8.722,6.155,11.642],[8.56,8.808,9,11.556]]
const walkLoose=[
 [1.448,9.7315,3.532,11.5405],[10.13,9.8845,12.198,11.3835],
 [1.52,9.18,2.006,9.663],[1.52,11.609,2.006,12.092],
 [5.9965,1.973,6.8995,3.909],[1.06,5.09,1.53,5.556],
 ...[5.745,7.139].flatMap(x=>[2.474,3.29].map(z=>[x-.24,z-.233,x+.24,z+.233]))
]
function walkHit(items,x,z){return items.some(([a,b,c,d])=>x>a-.088&&x<c+.088&&z>b-.088&&z<d+.088)}
function walkFurniture(x,z){
 if(!withFurn)return false
 if(walkHit(walkAV,x,z))return true
 if(deskMode&&x>1.01&&x<1.74&&(Math.abs(z-1.8)<.40||deskMode===2&&Math.abs(z-2.841)<.40))return true
 if(emptyShot)return false
 return walkHit(walkLoose,x,z)||Math.hypot(x-6.938,z-10.26)<.595||Math.hypot(x-7.228,z-10.688)<.424||
        Math.hypot(x-8.552,z-11.953)<.27||Math.hypot(x-5.39,z-13.642)<.27
}
function clearSpot(x,z,skipFurniture=false){
 if(walkHit(walkFixed,x,z)||!skipFurniture&&walkFurniture(x,z))return false
 if(joinery.blocks(x,z))return false
 if(withFurn&&deskMode&&x>.28&&x<1.06&&z>1.06&&z<(deskMode===1?2.36:3.56))return false;
 if(x<.22||x>12.32||z<.22||z>14.09||x<3.07&&z<.96||z>10.22&&x<1.36||z>12.9&&x<4.38||x>10&&z<5.15||x>9.05&&z>=5.15&&z<7.02||x>10.26&&z<7.75)return false
 return !solids.some(([a,b,c,d])=>x>a-.088&&x<c+.088&&z>b-.088&&z<d+.088)
}
function walkStart(){
 if(!walkFurniture(ex,ez))return
 let stopped=0
 for(let i=1;i<=36;i++)for(let j=0;j<24;j++){
  if(stopped&(1<<j))continue
  const a=yaw+j*PI/12,x=ex+.04*i*Math.sin(a),z=ez+.04*i*Math.cos(a)
  if(!clearSpot(x,z,true)){stopped|=1<<j;continue}
  if(!walkFurniture(x,z)){ex=x;ez=z;return}
 }
}
function move(dt){
 let f=keys.has('w')-keys.has('s'),r=keys.has('d')-keys.has('a'),k=dt*1.62/Math.max(Math.hypot(f,r),1)
 let dx=(f*Math.sin(yaw)-r*Math.cos(yaw))*k,dz=(f*Math.cos(yaw)+r*Math.sin(yaw))*k;
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.035));dx/=steps;dz/=steps
 for(let i=0;i<steps;i++){
  if(clearSpot(ex+dx,ez))ex+=dx
  if(clearSpot(ex,ez+dz))ez+=dz
 }
}
function key(k,on){if(on){leaveZoom();if(seated){seated=false;ex=6.27;ui()}if(!keys.size){walkStart();prevTime=performance.now()}keys.add(k);request()}else keys.delete(k)}
for(let event of ['keydown','keyup'])window.addEventListener(event,e=>{if(mode!==2||$('renderGallery').open||$('modal').open||e.target.tagName==='SELECT')return;let k=({ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'})[e.key]||e.key.toLowerCase();if(['w','s','a','d'].includes(k)){e.preventDefault();key(k,event==='keydown')}})
window.onblur=()=>{keys.clear();touch.clear();request()}

for (const b of $('walk').children) {
 let start=null
 b.style.touchAction='none'
 b.onpointerdown=e=>{
   b.setPointerCapture(e.pointerId)
   key(b.dataset.k,true)
   start=[ex,ez,e.pointerId,performance.now()]
 }
 b.onpointerup=e=>{
   if(start&&start[2]===e.pointerId&&mode===2&&keys.has(b.dataset.k)&&keys.size===1&&performance.now()-start[3]<240){
     const delta=.12-Math.hypot(ex-start[0],ez-start[1])
     if(delta>0){move(delta/1.62);request()}
   }
   start=null;key(b.dataset.k,false)
 }
 b.onlostpointercapture=b.onpointercancel=()=>{start=null;key(b.dataset.k,false)}
}

canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touch.set(e.pointerId,[e.clientX,e.clientY])}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(touch.delete(e.pointerId))request()}
canvas.onpointermove=e=>{
 let id=e.pointerId,v=touch.get(id);if(!v)return;let dx=e.clientX-v[0],dy=e.clientY-v[1],dist=()=>{let [a,b]=[...touch.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1},two=touch.size===2,d=two?dist():1
 if(mode===2&&!v[2]&&!two&&Math.hypot(dx,dy)<=(e.pointerType==='mouse'?4:8))return
 touch.set(id,[e.clientX,e.clientY,true])
 if(mode===2){const sensitivity=.0043/touch.size;yaw-=dx*sensitivity;pitch=clamp(pitch-dy*sensitivity,-1.46,1.46)}
 else if(two||mode===1||e.buttons===2||e.shiftKey){
 if(two){zoom(dist()/d);dx*=.5;dy*=.5}
 let s=Math.sin(az),c=Math.cos(az);cx=clamp(cx-scale*(dx*c+dy*s/Math.sin(el)),-1,14);cz=clamp(cz-scale*(dy*c/Math.sin(el)-dx*s),-1,16)
 }else{az-=dx*.006;el=clamp(el+dy*.005,solo?.005:.23,PI/2-.001)}
 request()
}
canvas.addEventListener('wheel',e=>{e.preventDefault();if(mode!==2)zoom(Math.exp(-clamp(e.deltaY,-180,180)*.0015))},{passive:false})
let sunTime=0,emptyShot=false







const ambiance={value:0}, showSoft={value:new T.Vector2()}
for(const [id,m] of Object.entries(mats)){
 if(!m.isMeshStandardMaterial)continue
 if(['timber','tile','screen','brass','metal','steel','smokeGlass','flutedGlass','lacquer','marble','walnut','ashwood'].includes(id))m.defines.PORTAL_GLOSS=1
 if(id==='screen')m.defines.TV_GLOSS=1
 m.onBeforeCompile=function(sh){
  sh.uniforms.sunset=ambiance;sh.uniforms.showSoft=showSoft;bindLamps(sh,id,m);
  sh.vertexShader='varying vec3 sitePos;varying vec3 siteN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsitePos=position;siteN=normal;')
  sh.fragmentShader='varying vec3 sitePos;varying vec3 siteN;uniform float sunset;uniform vec2 showSoft;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
  if(sunset>0.){
   vec3 P=sitePos,N=normalize(siteN),R=normalize(reflect(P-cameraPosition,N));
   float nr=1.-smoothstep(0.,5.4,P.z);
   float sr=smoothstep(8.0,14.3,P.z);
   float wr=1.-smoothstep(.15,3.,P.x);
   float up=smoothstep(.04,2.57,P.y);
   float corner=min(P.y,2.7-P.y);
   float edge=1.-.18*exp(-abs(corner)*9.)*(1.-abs(N.y));
   float bounceSouth=sr*(.22+.62*max(0.,N.z)+.17*N.y);
   float bounceNorth=nr*(.17+.73*max(0.,-N.z)+.16*N.y);
   float bounceWest=wr*(.1+.33*max(-N.x,0.));
   vec3 base=diffuseColor.rgb;
   float g=roseA.x*exp(-.84*distance(P,vec3(7.05,2.22,10.26)))+roseA.z*exp(-1.2*distance(P,vec3(2.9,2.12,10.64)))+roseA.y*exp(-1.35*distance(P,vec3(6.42,1.99,2.68)));
   float kitchen=roseB.w*exp(-2.08*distance(P,vec3(9.69,1.54,clamp(P.z,1.,3.92))));
   float sheen=pow(max(0.,dot(R,normalize(vec3(.05,.24,.97)))),11.)*sr;
   float room=1.-smoothstep(.75,1.2,sunset);
   float east=step(9.22,P.x)*smoothstep(8.,9.,P.z);
   vec3 incoming=vec3(.63,.603,.618)+vec3(.45,.53,.63)*(bounceSouth+bounceNorth+bounceWest)+vec3(.056,.041,.025)*up;
   incoming+=kitchen*vec3(.25,.206,.151);
   incoming+=g*vec3(.6,.47,.282);
   incoming*=1.-.24*east;
   vec3 accent=vec3(0.);
   if(P.x>9.21&&P.z>8.5){
    accent=roseC.y*vec3(1.,.52,.19)*exp(-distance(P,vec3(12.23,1.02,11.25))*1.62)*.26;
   }
   float windowGlow=exp(-max(0.,14.-P.z)*.90)*(.28+.72*abs(N.z));
   float woodLight=pow(max(0.,N.y),4.)*(1.-smoothstep(.01,.1,P.y))*(.023+sheen*.21);
   vec3 shine=vec3(.60,.71,.88)*(woodLight+windowGlow*.06);
   vec3 warm=vec3(.48,.24,.1)*g*.19+vec3(1.,.62,.28)*kitchen*.13;
   vec3 lit=(reflectedLight.indirectDiffuse+reflectedLight.indirectSpecular)*mix(vec3(.98),incoming,room);
   lit+=(reflectedLight.directDiffuse+reflectedLight.directSpecular)*mix(vec3(.97),vec3(1.,.87,.74),room);
   outgoingLight=edge*(lit+base*(accent+warm)+shine)+totalEmissiveRadiance;
   // 局部灯光按现场明暗关系近似，避免为每个晶珠重复计算点光源。
   if(abs(P.z-8.52)<.018 && P.x>1.38 && P.x<3.21 && N.z>.8){
    float drop=1.89-P.y, pool=0.;
    for(int j=0;j<4;j++){
     float dx=(P.x-1.985)-float(j)*.210;
     float cone=smoothstep(.05,.18,drop-2.5*abs(dx)*abs(dx)/(abs(drop)+.2));
     pool+=cone*exp(-pow(abs(dx)/(.028+.41*abs(drop)),2.0)-3.5*abs(drop-.16));
    }
    outgoingLight+=base*roseB.x*vec3(.43,.275,.091)*pool;
   }
   if(P.x<1.414 && P.x>1.378 && N.x>.75){
    float dis=min(abs(P.z-9.24),abs(P.z-12.01));
    float d=P.y-1.88;
    outgoingLight+=base*roseA.w*vec3(.48,.39,.26)*exp(-abs(d)*2.78-dis*dis/(.013+.32*d*d))*smoothstep(.03,.17,abs(d));
   }
   if(N.x>.8 && abs(P.x-3.238)<.006 && abs(P.z-7.89)<.447)
    outgoingLight+=base*roseB.y*vec3(.41,.28,.096)*exp(-4.*length(vec2(P.z-7.89,P.y-1.80)));
   if(N.x>.8 && abs(P.x-5.291)<.01 && abs(P.z-6.602)<.266)
    outgoingLight+=base*roseB.z*vec3(.39,.3,.17)*exp(-5.*length(vec2(P.z-6.602,P.y-1.76)));
   if(P.y>2.59 && N.y<-.4){
    float glow=roseA.x*exp(-2.75*distance(P.xz,vec2(7.001,10.28)))+roseC.x*exp(-3.75*distance(P.xz,vec2(1.49,5.36)))+roseA.z*exp(-2.57*distance(P.xz,vec2(2.937,10.68)));
    outgoingLight+=base*vec3(.48,.415,.355)*glow;
   }
   if(metalnessFactor>.25){
    float h=pow(max(0.,dot(R,normalize(vec3(.35,.27,.9)))),10.)+pow(max(0.,dot(R,normalize(vec3(-.75,.55,-.3)))),15.);
    outgoingLight+=base*(.18+.56*h);
   }
   // 用局部反射方向近似切面玻璃与窗户的高光，避免读取或上传额外环境素材。
   #ifdef LIGHT_CUT
    vec3 eyeDir=normalize(P-cameraPosition);
    vec3 nrFac=normalize(cross(dFdx(P),dFdy(P)));
    vec3 rr=reflect(eyeDir,nrFac);
    float graze=pow(1.-clamp(abs(dot(nrFac,eyeDir)),0.,1.),2.);
    float windows=pow(abs(sin(4.8*rr.x+1.5*rr.z)),14.)*smoothstep(-.6,.5,rr.y);
    float lines=pow(abs(cos(7.*rr.z+2.*rr.y)),30.);
    float fleck=pow(max(0.,dot(rr,normalize(vec3(.55,.67,-.48)))),45.);
    vec3 spec=mix(vec3(.186,.157,.126),vec3(.97,1.,1.12),.5+.5*rr.y);
    outgoingLight=outgoingLight*.255+spec*(.27+graze*.53+1.31*windows+lines*.81)+vec3(2.,1.86,1.42)*fleck;
    diffuseColor.a=min(1.,diffuseColor.a+graze*.34+lines*.24);
   #endif
   #ifdef BRUSHED_STEEL
    outgoingLight+=vec3(.17,.18,.19)*(.54+.5*R.x+.14*cos(18.*R.x))+vec3(.05)*pow(abs(R.y),2.);
   #endif
   #ifdef CASE_GLASS
    float reflectWin=smoothstep(.94,1.,abs(cos(5.*R.y+1.6*R.z)));
    outgoingLight+=vec3(.11,.14,.145)*(.18+.72*reflectWin)*(1.-smoothstep(.8,1.,abs(R.y)));
   #endif
   if(P.x>5.01&&P.x<5.421&&P.z<3.111&&P.z>1.50&&P.y<1.501&&P.y>.941){
    float edgeStrip=exp(-6.*(1.501-P.y));
    outgoingLight+=base*roseA.y*vec3(.27,.197,.104)*(edgeStrip+.14);
   }
   if(P.x<.578&&P.x>.23&&P.z>.98&&P.z<3.837&&P.y>1.035&&P.y<1.494)
    outgoingLight+=base*roseC.z*vec3(.25,.163,.085)*exp(-7.*(1.494-P.y));

   // 世界坐标按米。墙面取法向一侧，以免隔墙的光源照到背面。
   vec3 rp=P+.025*N;
   vec3 sourcePos;
   float zone;
   bool masterRoom=false;
   float fill=0.;
   float lampStrength=1.;
   if(rp.x<3.16 && rp.z<8.51){
    if(rp.z<3.91){
     sourcePos=vec3(1.44,2.58,2.40);zone=roseC.z;
    }else if(rp.z<6.88){
     sourcePos=vec3(1.49,2.30,5.36);zone=roseC.x;
    }else{
     sourcePos=vec3(1.59,2.55,7.67);zone=roseD.x;
    }
   }else if(rp.x<1.38){
    sourcePos=vec3(.78,2.57,8.88);zone=roseD.x;
   }else if(rp.x<5.03){
    if(rp.z<2.73){
     sourcePos=vec3(4.06,2.55,1.50);zone=roseD.y;
    }else if(rp.z<5.77){
     sourcePos=vec3(4.15,2.59,4.26);zone=roseC.w;
    }else if(rp.z<8.51){
     sourcePos=vec3(3.45,1.86,7.89);zone=roseB.y;
     lampStrength=.69;
    }else{
     masterRoom=true;lampStrength=.71;
     sourcePos=vec3(2.937,2.32,10.68);zone=roseA.z;
     vec3 bedLight=vec3(1.57,1.925,(P.z<10.62?9.24:12.01));
     vec3 barLight=vec3(clamp(P.x,1.984,2.615),1.94,8.64);
     fill=.39*roseA.w*roseFalloff(P,N,bedLight)+.16*roseB.x*roseFalloff(P,N,barLight)*(.27+.73*smoothstep(-.03,.20,1.94-P.y));
    }
   }else if(rp.z<5.16){
    if(rp.x<7.84){
     sourcePos=vec3(6.42,1.78,clamp(P.z,2.37,3.37));zone=roseA.y;
    }else{
     sourcePos=vec3(8.877,2.59,clamp(P.z,1.29,3.38));zone=roseB.w;
    }
   }else if(rp.z<6.97){
    sourcePos=vec3(5.40,1.72,6.60);zone=roseB.z;
    fill=.33*roseB.z*roseFalloff(P,N,vec3(8.43,1.37,5.31));
   }else if(rp.x>9.15){
    sourcePos=vec3(10.62,2.58,10.09);zone=roseC.y;
   }else if(rp.z>12.42){
    sourcePos=vec3(6.85,2.57,13.23);zone=roseD.z;
   }else{
    sourcePos=vec3(7.001,2.30,10.28);zone=roseA.x;
    lampStrength=1.38;
   }
   float bulb=zone;
   if(masterRoom){
    if(P.x<1.82 && P.y<2.18)bulb=roseA.w;
    if(P.z<8.78 && P.x<2.85 && P.x>1.78)bulb=roseB.x;
   }
   float poolPower=lampStrength*zone*roseFalloff(P,N,sourcePos)+fill;
   if(N.y<-.8 && P.y>2.58)poolPower*=.46;
   vec3 lampTint=vec3(1.,.75,.474);
   vec3 emission=totalEmissiveRadiance*bulb;
   if(roseNight>.5){
    // 日光退去后保留旧着色器中的局部投光、金属和切面高光。
    vec3 localLight=max(vec3(0.),outgoingLight-edge*(lit+base*(accent+warm)+shine)-totalEmissiveRadiance);
    vec3 nightAmbient=vec3(.04,.054,.083)+vec3(.022,.029,.061)*(bounceSouth+bounceNorth+bounceWest);
    float roomBounce=.115*lampStrength*zone;
    if(masterRoom)roomBounce+=.036*roseA.w+.022*roseB.x;
    float specScale=clamp(.083+.45*zone+.89*poolPower,.083,1.08);
    vec3 body=base*(nightAmbient+lampTint*(roomBounce+1.42*poolPower)+accent+warm);
    vec3 detail=localLight*mix(.98,specScale,step(.24,metalnessFactor));
    if(masterRoom && P.z<8.55 && N.z>.8)detail*=1.38;
    #ifdef LIGHT_CUT
     detail=localLight*specScale*vec3(1.,.83,.58);
    #endif
    #ifdef CASE_GLASS
     detail=localLight*specScale;
    #endif
    outgoingLight=edge*(body+shine*.12)+detail+emission*1.13;
   }else{
    outgoingLight=max(vec3(0.),outgoingLight-totalEmissiveRadiance)+emission+base*lampTint*(.16*poolPower);
   }
   // Diffuse bounce and broad reflection from the nearest opening, in metres.
   vec3 aperture;
   vec2 wing;
   bool west=false;
   float reach=1.;
   if(rp.z>8.48 && rp.x>1.32){
    if(rp.x>9.2){aperture=vec3(10.24,1.28,14.075);wing=vec2(1.,1.12);}
    else if(rp.x>5.){aperture=vec3(6.75,1.28,14.075);wing=vec2(1.48,1.12);}
    else{aperture=vec3(2.94,1.48,12.82);wing=vec2(1.,.95);}
   }else if(rp.x<3.04 && rp.z>3.96){
    west=true;
    if(rp.z<6.88){aperture=vec3(.18,1.7,5.38);wing=vec2(.77,.755);}
    else{aperture=vec3(.18,1.76,7.69);wing=vec2(.41,.68);}
   }else if(rp.x<3.04){
    aperture=vec3(1.655,1.7,.90);wing=vec2(.74,.755);
   }else if(rp.x<5.03){
    aperture=vec3(4.4,1.825,.20);wing=vec2(.63);reach=1.-smoothstep(2.6,3.65,rp.z);
   }else if(rp.x>7.84 && rp.z<5.25){
    aperture=vec3(8.675,1.73,.2);wing=vec2(.685,.74);
   }else{
    aperture=vec3(6.375,1.41,.2);wing=vec2(.875,1.14);
    if(rp.z>6.5){aperture=vec3(6.75,1.28,14.075);wing=vec2(1.48,1.12);}
   }
   vec3 openRay=aperture-P;
   float dist2=dot(openRay,openRay);
   float incidence=dot(N,openRay)*inversesqrt(dist2+.22);
   float spread=wing.x*wing.y;
   float daylight=reach*spread/(spread+.20*dist2+.11);
   float sky=daylight*(.25+.92*max(incidence,0.));
   float gAngle=1.-clamp(abs(dot(N,normalize(P-cameraPosition))),0.,1.);
   float fres=gAngle*gAngle*gAngle;
   float indoor=smoothstep(0.,.3,P.y)*(1.-smoothstep(2.48,2.7,P.y));
   float floorContact=1.-(1.-smoothstep(.01,.19,P.y))*(1.-abs(N.y))*.18;
   vec3 skyColor=mix(vec3(.72,.88,1.11),vec3(1.01,.814,.654),room);
   if(roseNight<.5){
    // Preserve warm luminaires; keep separation between the shaded and lit surfaces.
    vec3 surface=max(vec3(0.),outgoingLight-emission);
    vec3 interior=vec3(.692,.737,.80)+vec3(.046)*indoor;
    interior+=vec3(.109,.064,.038)*max(-N.y,0.);
    interior+=vec3(.052,.04,.027)*up;
    interior=mix(interior,vec3(.922,.943,.986),room);
    vec3 bounceFill=skyColor*(.58*sky+.052*daylight);
    outgoingLight=surface*interior*floorContact+(base*(1.-metalnessFactor))*bounceFill*(1.-.55*room)+emission;
   }else{
    float rim=.66+.26*smoothstep(.0,.78,poolPower)+.12*up;
    outgoingLight=max(vec3(0.),outgoingLight-emission*1.13)*rim*floorContact+emission*1.13;
    outgoingLight+=base*sky*vec3(.023,.041,.089);
    if(P.x>5.13 && P.x<9.08 && P.z>8.58 && P.z<12.38 && abs(N.x)>.71){
     float fall=2.66-P.y, dz=abs(P.z-clamp(floor((P.z-9.16)/1.215+.5),0.,2.)*1.215-9.16);
     float ax=abs(P.x-(P.x<7.?5.472:8.625));
     float dc=length(vec2(ax,dz));
     float softness=(1.-smoothstep(.12+.41*fall,.23+.79*fall,dc))*smoothstep(.01,.32,fall)/(1.+1.4*fall*fall);
     outgoingLight+=roseA.x*base*vec3(.44,.27,.109)*softness;
    }
   }
   // Local floor bounce around low furniture, removed with each visibility group.
   if(P.y<.053 && N.y>.6 && showSoft.x>.5){
    vec2 U=P.xz;
    float shadeF=0.;
    if(P.z>8.4){
     if(P.x>5. && P.x<9.16){
      shadeF+=.43*contact(U,vec2(5.706,10.18),vec2(.421,1.411),.116);
      shadeF+=.21*contact(U,vec2(8.802,10.182),vec2(.214,1.35),.31);
      if(showSoft.y>.5){
       shadeF+=.41*(1.-smoothstep(.208,.477,distance(U,vec2(6.938,10.26))));
       shadeF+=.27*(1.-smoothstep(.147,.408,distance(U,vec2(7.228,10.688))));
       shadeF+=.36*(1.-smoothstep(.114,.312,distance(U,vec2(8.552,11.953))));
      }
     }else if(showSoft.y>.5){
      shadeF+=.51*contact(U,vec2(2.49,10.636),vec2(1.023,.889),.151);
      shadeF+=.48*contact(U,vec2(11.164,10.634),vec2(1.023,.747),.159);
      shadeF+=.5*contact(vec2(P.x,abs(P.z-10.636)),vec2(1.765,1.215),vec2(.23),.121);
     }
    }else if(P.z<4.4 && P.x>5.22 && P.x<7.69 && showSoft.y>.5){
     vec2 qd=abs(U-vec2(6.442,2.882));
     float foot=length(qd-vec2(0.,.601));
     shadeF+=.465*(1.-smoothstep(.165,.335,foot));
     shadeF+=.20*contact(U,vec2(6.45,2.92),vec2(.37,.83),.54);
     vec2 seat=abs(qd-vec2(.697,.408));
     shadeF+=.123*contact(seat,vec2(.0),vec2(.15),.185);
     shadeF+=.50*(1.-smoothstep(.0,.098,length(seat-vec2(.169,.173))));
    }
    outgoingLight*=1.-min(.602,shadeF);
   }

   #ifdef PORTAL_GLOSS
    float rz=west?R.x:R.z;
    float tWin=(west?openRay.x:openRay.z)/(abs(rz)<.001?.001:rz);
    vec3 qWin=R*tWin-openRay;
    vec2 hWin=vec2(west?qWin.z:qWin.x,qWin.y);
    float blur=.048+roughnessFactor*roughnessFactor*abs(tWin)*.77;
    vec2 rect=1.-smoothstep(wing*.98-vec2(blur),wing+vec2(blur),abs(hWin));
    float rimWin=rect.x*rect.y*step(.0,tWin)*reach;
    float metalBand=smoothstep(.2,.8,metalnessFactor);
    vec3 hl=skyColor*(.027+.17*fres+.1*metalBand)*rimWin*(1.-.9*roseNight);
    outgoingLight+=hl*(.55+daylight);
    float line=pow(max(0.,dot(R,normalize(sourcePos-P+vec3(.0001)))),mix(116.,16.,roughnessFactor));
    outgoingLight+=zone*line*vec3(.089,.071,.042)*(.38+1.3*metalBand)*(.2+fres);
    #ifdef TV_GLOSS
    if(P.z>8.6 && abs(N.x)>.97){
     // Off-screen window, skirting, panel and opposite sofa reflected in dark glass.
     float farX=(5.12-P.x)/min(-.01,R.x);
     vec3 wallPoint=P+R*farX;
     float backdrop=smoothstep(.02,.86,wallPoint.y)*(1.-smoothstep(2.5,2.9,wallPoint.y));
     float trim=1.-smoothstep(.0,.058,abs(abs(wallPoint.y-1.55)-.795));
     float mullion=1.-smoothstep(.022,.067,abs(abs(hWin.x)-.621));
     vec3 onSofa=P+R*((5.95-P.x)/min(-.01,R.x));
     float cushion=(1.-smoothstep(.836,.89,onSofa.y))*(1.-smoothstep(1.42,1.51,abs(onSofa.z-10.25)));
     vec3 refl=vec3(.041,.044,.05)*(.36+.64*backdrop-.09*trim)*(1.-.61*cushion);
     refl+=vec3(.068,.091,.107)*rimWin*(1.-.6*mullion);
     outgoingLight=mix(outgoingLight,vec3(.005,.007,.009)+refl*(.58+.76*fres)*mix(1.,.144,roseNight),.80);
    }
    #endif
   #endif

  }
  #include <opaque_fragment>`)
 }
}


// 北京时间，方位由真北顺时针。太阳中心高度含常规大气折射近似。
const solar=(()=>{
 const pub=true,rad=Math.PI/180,sd=a=>Math.sin(a*rad),cd=a=>Math.cos(a*rad),wrap=a=>(a%360+360)%360
 const {sl,cl,delay}={sl:.56/Math.hypot(.56,.83),cl:.83/Math.hypot(.56,.83),delay:17}
 const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
 const squash=(x,a,b)=>Math.max(a,Math.min(b,x))
 const state={date:today(),minute:720,playing:false,floor:12,turn:0,blockers:true,publicView:pub}
 const referenceFloor=12
 const outlines=[[[52.0,11.0,-24.6],[53.0,11.2,31.1],[55.1,12.1,48.4],[57.6,12.6,87.7],[52.5,11.1,113.7]],[[159.2,36.8,142.6],[134.6,51.4,167.2],[120.7,40.4,177.8]],[[132.8,22.5,285.9],[-120.8,22.5,285.9]],[[-78.5,55.1,195.3],[-108.7,55.1,177.8]],[[-280.8,43.5,423.6],[-486.4,43.5,100.8]],[[20.3,-3.4,34.5],[6.0,-3.5,34.0],[-8.3,-3.4,34.5]],[[-26.2,7.4,-27.0],[-6.7,7.9,-27.2],[6.0,7.2,-27.0],[21.0,6.8,-26.0]],[[-8.4,6.2,12.1],[-8.0,6.3,5.0],[-7.8,6.1,0.5]]]
 const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
 function orbit(day,min){
  const t=((Date.parse(day+'T00:00:00+08:00')/86400000-10957.5)+min/1440)/36525
  const l=wrap(280.46646+t*(36000.76983+.0003032*t))
  const g=wrap(357.52911+t*(35999.05029-.0001537*t))
  const ecc=.016708634-t*(.000042037+.0000001267*t)
  const center=sd(g)*(1.914602-t*(.004817+.000014*t))+sd(2*g)*(.019993-.000101*t)+sd(3*g)*.000289
  const node=125.04-1934.136*t,lam=l+center-.00569-.00478*sd(node)
  const eps=23+(26+(21.448-t*(46.815+t*(.00059-.001813*t)))/60)/60+.00256*cd(node)
  const y=Math.tan(eps*.5*rad)**2
  const eq=4/rad*(y*sd(2*l)-2*ecc*sd(g)+4*ecc*y*sd(g)*cd(2*l)-.5*y*y*sd(4*l)-1.25*ecc*ecc*sd(2*g))
  const dec=Math.asin(sd(eps)*sd(lam))/rad
  const ha=(min-720+eq-delay)/4
  const h=Math.asin(squash(sl*sd(dec)+cl*cd(dec)*cd(ha),-1,1))/rad
  let az=wrap(180+Math.atan2(sd(ha),cd(ha)*sl-Math.tan(dec*rad)*cl)/rad)
  const tan=Math.tan(rad*h)
  const refr=h>85?0:h>5?(58.1/tan-.07/tan**3+.000086/tan**5):h>-.575?1735+h*(-518.2+h*(103.4+h*(-12.79+h*.711))):(-20.772/tan)
  let alt=h+refr/3600
  if(pub){alt=Math.round(alt*4)/4;az=wrap(Math.round(az*4)/4)}
  return {az,alt,raw:h,mid:720+delay-eq,dec}
 }
 let cacheDay='',clockDay={}
 function arc(day){
  if(cacheDay===day)return clockDay
  function solve(side){
   let m=720+side*360
   for(let i=0;i<4;i++){
    const o=orbit(day,m)
    const angle=Math.acos(squash((sd(-.833)-sl*sd(o.dec))/(cl*cd(o.dec)),-1,1))/rad
    m=o.mid+side*4*angle
   }
   return Math.round(m)
  }
  cacheDay=day
  return clockDay={rise:solve(-1),noon:solve(0),set:solve(1)}
 }
 // A finite skyline is projected along the sun ray, accounting for the observer's height.
 // Each edge is [world endpoint, world endpoint], anchored to the floor used for calibration.
 function rays(bearing){
  const dx=sd(bearing),dz=-cd(bearing)
  let edges=[]
  for(const group of outlines)for(let i=1;i<group.length;i++){
    const [x,y,z]=group[i-1],[a,b,c]=group[i],ex=a-x,ez=c-z
    const det=dx*ez-dz*ex
    if(Math.abs(det)<1e-7)continue
    const A=ez/det,B=-ex/det,C=dz/det,D=-dx/det
    // Cull spans that cannot be hit by any point in the house.
    const h=x*C+z*D,k=h-13*C,l=h-15*D,m=k-15*D
    if(Math.min(h,k,l,m)>1.00001||Math.max(h,k,l,m)<-.00001)continue
    edges.push({x,z,y:y+referenceFloor-state.floor,dy:b-y,A,B,C,D})
  }
  return edges
 }
 function trace(edges,x,z,slope,eye=null){
   let cut=-50
   for(const e of edges){
     const a=e.x-x,b=e.z-z,t=e.C*a+e.D*b
     if(t<-.000001||t>1.000001)continue
     const r=e.A*a+e.B*b
     if(r<.02)continue
     const height=e.y+e.dy*t
     cut=Math.max(cut,eye===null?height-slope*r:Math.atan2(height-eye,r)/rad)
   }
   return cut
 }
 const nx=80,nz=92,map=new Uint8Array(nx*nz)
 const mask=new T.DataTexture(map,nx,nz,T.RedFormat)
 mask.magFilter=mask.minFilter=T.LinearFilter;mask.needsUpdate=true
 const uniforms={sunHorizon:{value:mask},nearby:{value:0}}
 let rayList=[],current={},signature='',timer=0,playingFrame=0
 const windows={
  1:[6.75,14,180,'南阳台'],2:[6.375,.21,0,'餐厅北窗'],3:[8.675,.21,0,'厨房北窗'],
  4:[2.94,12.8,180,'主卧南窗'],5:[.2,5.38,270,'衣帽间西窗'],6:[.2,7.69,270,'主卫西窗'],
  7:[1.655,.9,0,'电竞房北窗'],8:[4.4,.2,0,'客卫北窗'],9:[10.24,14,180,'次卧南窗'],10:[6.75,14,180,'南阳台']
 }
 let bandKey='',list=[]
 function dailyWindows(){
  const w=windows[selected]||windows[1]
  const key=[selected,state.date,state.floor,state.turn,state.blockers].join(':')
  if(bandKey===key)return list
  bandKey=key;list=[]
  const {rise,set}=arc(state.date)
  let start=null
  for(let m=rise;m<=set+1;m++){
   const o=orbit(state.date,m),b=wrap(o.az-state.turn)
   const hit=m<set&&o.alt>0&&cd(b-w[2])>0&&(!state.blockers||trace(rays(b),w[0],w[1],0,1.55)<o.alt)
   if(hit&&start===null)start=m
   if(!hit&&start!==null){
     if(m-start>=3)list.push({from:clock(start),to:clock(m),mid:Math.floor((start+m)/2)})
     start=null
   }
  }
  return list
 }

 function update(){
   let o=orbit(state.date,state.minute+(sunTime===1?8/60:0))
   const bearing=wrap(o.az-state.turn),alt=o.alt
   const key=[bearing,alt,state.floor,state.blockers].join()
   if(signature!==key){
    signature=key;rayList=rays(bearing)
    if(state.blockers&&alt>-.9){
     const slope=Math.tan(Math.max(0,alt)*rad)
     for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
      const level=trace(rayList,(i+.5)*13/nx,(j+.5)*15/nz,slope)
      map[j*nx+i]=Math.round(squash((level+.5)/4,0,1)*255)
     }
     mask.needsUpdate=true
    }
   }
   const live=!!sunTime&&!solo,night=o.raw<-.833
   const win=windows[selected]||windows[1], [x,z,normal,label]=win
   const lineOfSight=trace(rayList,x,z,0,1.55),obstacle=Math.max(0,lineOfSight)
   let status=label+' · '+(cd(bearing-normal)<=0?'背向太阳':!state.blockers?'忽略周边遮挡':Math.abs(obstacle-alt)<.45?'遮挡临界':obstacle>alt?'窗外有遮挡':lineOfSight===-50?'该方向遮挡未知':'窗外未见遮挡')
   if(!windows[selected])status=state.blockers?'全屋 · 周边遮挡估算':'全屋 · 仅房屋自身遮挡'
   if(night)status='太阳在地平线下 · 无直射'
   current={segments:dailyWindows(),win:label,...state,...arc(state.date),...o,live,obstacle,status,bearing,night,stamp:clock(state.minute),dusk:squash((22-alt)/18,0,1)}
   uniforms.nearby.value=live&&state.blockers&&!night?1:0
 }
 const proxy=new T.Group();proxy.name='日照剖视投影'
 const occlusion=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide})
 occlusion.shadowSide=T.DoubleSide
 const links=[]
 for(const [name,objects] of Object.entries(shelves)){
   if(!['ceiling','high','trim','joinery','fridgeHigh','dryer'].includes(name)&&!/^cab.*H$/.test(name))continue
   for(const object of objects)if(object.castShadow){
     const caster=new T.Mesh(object.geometry,occlusion)
     caster.frustumCulled=false;caster.castShadow=true;proxy.add(caster);links.push([caster,object])
   }
 }
 scene.add(proxy)
 function render(eye){
  update()
  if(current.live)ground.visible=false
  proxy.visible=current.live&&!eye
  if(proxy.visible)for(const [copy,object] of links)copy.visible=!object.visible
  if(!current.live)return
  const {alt,bearing,night,dusk,raw}=current
  const a=bearing*rad,e=Math.max(.05,alt)*rad
  sun.target.position.set(6.265,1.26,7.1475)
  sun.position.copy(sun.target.position).addScaledVector(V(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)),26)
  const blue=squash((alt-1.8)/32,0,1),knee=squash((raw+.833)/5.5,0,1)
  sun.color.set(0xff963b).lerp(new T.Color(0xfff4df),Math.sqrt(blue))
  sun.intensity=night?0:(5.45-.96*blue)*knee
  hemi.color.set(0xffeddb).lerp(new T.Color(0xeef6ff),blue)
  hemi.groundColor.set(0xdbc0a1).lerp(new T.Color(0xe7d6c6),blue)
  hemi.intensity=night?.2:1.39+.56*blue
  bounce.intensity=night?.07:.39;bounce.color.set(0xc7ddff)
  ambiance.value=eye?1.5-dusk:0
  const half=10.18,vertical=Math.min(half,Math.max(3.3,1.88+9.8*Math.sin(e)))
  Object.assign(sun.shadow.camera,{left:-half,right:half,top:vertical,bottom:-vertical,near:12,far:40})
  sun.shadow.bias=-.00007;sun.shadow.normalBias=.005
  sun.shadow.camera.updateProjectionMatrix()
 }
 function stop(){
   state.playing=false;clearTimeout(timer);cancelAnimationFrame(playingFrame)
 }
 function plan(){
   clearTimeout(timer);cancelAnimationFrame(playingFrame)
   if(!state.playing)return
   timer=setTimeout(()=>{playingFrame=requestAnimationFrame(()=>{
    if(!sunTime||solo||document.hidden){stop();sunUI.sync();return}
    const m=state.minute+10,finish=Math.min(1439,current.set+15)
    state.minute=Math.min(finish,m)
    if(m>=finish)stop()
    ui();plan()
   })},235)
 }
 function set(p={}){
  if(p.date&&/^20\d\d-\d\d-\d\d$/.test(p.date)&&Number.isFinite(Date.parse(p.date))&&new Date(p.date).toISOString().slice(0,10)===p.date)state.date=p.date
  for(const [k,min,max] of [['minute',0,1439],['turn',-30,30],['floor',.1,120]])if(Number.isFinite(p[k]))state[k]=squash(p[k],min,max)
  state.minute=Math.round(state.minute)
  if('blockers'in p)state.blockers=!!p.blockers
  if('playing'in p)state.playing=!!p.playing
  if(p.playing&&(state.minute<arc(state.date).rise-15||state.minute>=arc(state.date).set))state.minute=Math.max(0,arc(state.date).rise-10)
  const first=!sunTime
  sunTime=3
  if(solo||first&&mode!==2)locate(selected||1,2);else ui()
  plan()
 }
 function fixed(j){
  stop()
  if(j>0){state.date='2026-11-21';state.minute=j===1?993:998}
  sunTime=j
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&state.playing){stop();update();sunUI.sync()}})
 return {set,read:()=>current,render,orbit,arc,fixed,stop,uniforms}
})()



function lightingMode(eye){
 ;['natural','golden','later'].forEach((id,i)=>pressed($(id),i===sunTime))
 ambiance.value=eye?1.5:0
 solar.render(eye)
 if(solar.read().live)return
 sun.target.position.set(6,0,7)
 {
  sun.position.set(-3,18,14);sun.color.set(0xfff2dc);sun.intensity=eye?1.27:1.62
  hemi.color.set(0xfffefa);hemi.groundColor.set(0xe4d3c4);hemi.intensity=eye?2.29:2.03
  bounce.color.set(0xe2f1ff);bounce.intensity=.51;Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:.1,far:55})
 }
 sun.shadow.bias=-.00011;sun.shadow.normalBias=.008;sun.shadow.camera.updateProjectionMatrix()
}
function activateTime(j){
 roseLighting.uniforms.roseNight.value=0;solar.fixed(j)
 if(mode!==2)locate(selected||1,2);else ui()
}
;['natural','golden','later'].forEach((id,i)=>$(id).onclick=()=>activateTime(i))
$('compareSun').onclick=()=>{solar.fixed(2);locate(9,2);emptyShot=true;preset='次卧光斑';ex=10.15;ez=8.72;yaw=stage.clientWidth/stage.clientHeight<.85?.363:.25;pitch=-.135;ui()}
// 日照控件，旧时间按钮沿用原节点和绑定。天文计算、光照与播放均由 solar 提供。
const sunUI=(()=>{
 const el=id=>document.getElementById(id)
 const css=document.createElement('style')
 css.textContent=`
 #lightbar #sunToggle{display:flex;align-items:center;gap:4px;white-space:nowrap;justify-content:center;min-height:30px}
 #sunToggle svg,#sunPanel svg{display:block;flex:none;width:16px;height:16px;fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.65}
 #lightbar #sunToggle:is([aria-pressed=true],[aria-expanded=true]){background:#8a5728;color:#fff9eb}
 #sunPanel{position:fixed;inset:auto;z-index:1001;box-sizing:border-box;width:min(316px,calc(100vw - 16px));padding:0 13px 10px;border:1px solid #cfcaba;border-radius:15px;background:#fffdf8;color:#25463d;box-shadow:0 9px 36px #142f2c28,0 1px 4px #142f2c12;font-size:12px;line-height:1.4;font-variant-numeric:tabular-nums;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#c6c2b6 transparent}
 #sunPanel[hidden]{display:none!important}
 #sunPanel :is(input,button,summary){font:inherit;min-width:0;box-sizing:border-box;touch-action:manipulation}
 #sunPanel :is(input,button,summary):focus-visible{outline:2px solid #997446;outline-offset:1px}
 #sunPanel button,#sunPanel summary{cursor:pointer}
 #sunPanel .sr{display:flex;align-items:center;gap:6px}
 #sunPanel .head{height:38px;gap:5px}
 #sunPanel .head>svg{color:#a46826;width:18px;height:18px}
 #sunPanel h2{font-size:14px;letter-spacing:.5px;margin:0;font-weight:600}
 #sunPanel .muted{font-size:11px;color:#716c61}
 #sunPanel button{border:0;border-radius:7px;padding:3px 6px;min-height:28px;white-space:nowrap;background:#f0efe8;color:#214d40}
 #sunPanel button:hover{background:#e0ebe4}
 #sunPanel button[aria-pressed=true]{background:#245044;color:#fffcf5}
 #sunPanel .icon{display:grid;place-items:center;min-width:28px;width:28px;height:28px;padding:0;background:transparent}
 #sunPanel .icon:hover{background:#e6ece7}
 #sunPanel #sunFold{margin-left:auto}
 #sunPanel[data-folded] #sunFold svg{transform:rotate(180deg)}
 #sunPanel[data-folded] .sunExtra{display:none}
 #sunPanel[data-folded]{padding-bottom:0}
 #sunPanel input:not([type=range],[type=checkbox]){font:inherit;color:#203e34;background:#fff;border:1px solid #d6d8cc;padding:3px 6px;border-radius:7px;min-height:32px;max-width:100%;width:100%;font-size:13px}
 #sunPanel .sunFields{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:6px}
 #sunPanel .sunFixed{position:sticky;top:0;background:#fffdf8;z-index:1;padding-bottom:7px;border-bottom:1px solid #e8e5da}
 #sunPanel .sunTimes{display:flex;justify-content:space-between;padding-left:36px;color:#6e695e;font-size:11px;white-space:nowrap}
 #sunPanel #sunPlay{border-radius:50%;background:#244f43;color:#fffdf5;min-width:30px;width:30px;height:30px;display:grid;place-items:center;padding:0}
 #sunPanel #sunPlay svg{width:14px;height:14px;fill:currentColor}
 #sunPanel #sunRange{margin:0;display:block;flex:1;height:34px;min-width:0;cursor:pointer;appearance:none;-webkit-appearance:none;background:transparent;touch-action:none;--strip:linear-gradient(90deg,#86929d 0%,#b7c0c5 calc(var(--rise) - 3%),#e3a55b var(--rise),#f4d592 50%,#d98c43 var(--set),#8b929f calc(var(--set) + 3%),#737e8d)}
 #sunRange::-webkit-slider-runnable-track{height:7px;border-radius:8px;background:var(--strip)}
 #sunRange::-moz-range-track{height:7px;border-radius:8px;background:var(--strip)}
 #sunRange::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:18px;height:18px;border:2px solid white;box-shadow:0 1px 5px #49371960;border-radius:50%;background:#97591d;margin-top:-5.5px}
 #sunRange::-moz-range-thumb{width:15px;height:15px;border:2px solid white;box-shadow:0 1px 5px #49371960;border-radius:50%;background:#97591d}
 #sunPanel .sunDays{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px;padding:7px 0}
 #sunPanel .sunDays button{padding:2px 1px}
 #sunPanel #sunStatus{font-size:12px;font-weight:500;color:#77512b;margin:3px 0;overflow-wrap:anywhere}
 #sunPanel .sunBlock{display:flex;align-items:center;gap:5px;cursor:pointer;white-space:nowrap;min-height:30px}
 #sunPanel #sunBlockers{accent-color:#215144;width:15px;height:15px;margin:0}
 #sunPanel #sunMore summary{color:#73532d;min-height:30px;display:flex;align-items:center;justify-content:flex-end;list-style:none}
 #sunPanel #sunMore summary::-webkit-details-marker{display:none}
 #sunPanel #sunMore summary:after{content:"＋";margin-left:3px}
 #sunPanel #sunMore[open] summary:after{content:"−"}
 #sunPanel .sunSettings{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:2px 0 6px}
 #sunPanel .sunSettings input{display:block;margin-top:4px}
 #sunPanel .sunOptions{position:relative;margin-top:4px}
 #sunPanel .sunOptions .sunBlock{position:absolute;inset:0 auto auto 0}
 #sunPanel .sunOptions summary{width:max-content;margin-left:auto}
 #sunPanel[data-short] .sunFixed{position:static}
 #sunPanel[data-short] .head{height:31px}
 #sunPanel[data-short] .sunTimes{padding-left:0}
 #sunPanel[data-short] .sunFixed{padding-bottom:4px}
 #sunPanel[data-short] .sunRecall .sr{margin-top:3px}
 #sunPanel .sunRecall{border-top:1px solid #e8e5da;margin-top:6px;padding-top:7px}
 #sunPanel .sunRecall button{background:#f6e9d4;color:#7b4d22;flex:1}
 #sunPanel .sunRecall button[aria-pressed=true]{background:#8a5728;color:white}
 #sunPanel .sunRecall .sr{margin-top:5px}
 #sunPanel p{margin:3px 0}
 @media(max-height:410px) and (orientation:landscape){
 #sunPanel{width:min(302px,46vw);padding:0 9px 7px;font-size:11px}
 #sunPanel .head{height:31px}
 #sunPanel .sunFixed{padding-bottom:4px}
 #sunPanel .sunTimes{font-size:10px;padding-left:0}
 #sunPanel .sunDays{padding:2px 0 5px}
 #sunPanel[data-short] .head{height:29px}
 #sunPanel[data-short] .sunFixed{padding-bottom:2px}
 #sunPanel[data-short] .sunDays button{min-height:25px}
 #sunPanel .sunFields{grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:4px}
 #sunPanel input:not([type=range],[type=checkbox]){font-size:12px;padding:2px 3px;min-height:29px}
 #sunPanel #sunStatus{font-size:11px}
 }
 @media(max-width:530px) and (orientation:landscape){#sunPanel .sunTimes span:nth-child(2){display:none}}
 `
 document.head.append(css)
 const sunIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2 2m11.6 11.6 2 2M4.2 19.8l2-2M17.8 6.2l2-2"/></svg>'
 const button=document.createElement('button')
 button.id='sunToggle';button.type='button';button.innerHTML=sunIcon+'日照'
 button.setAttribute('aria-controls','sunPanel');button.setAttribute('aria-expanded','false')
 el('golden').before(button)
 const panel=document.createElement('section')
 panel.id='sunPanel';panel.setAttribute('aria-labelledby','sunTitle');panel.hidden=true
 panel.innerHTML=`<div class="sunFixed"><div class="sr head">`+sunIcon+`<h2 id="sunTitle">日照模拟</h2><span class="muted">北京时间</span>
 <button id="sunFold" type="button" class="icon" aria-controls="sunExtra" aria-expanded="true" aria-label="收起设置"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 15 7-7 7 7"/></svg></button>
 <button id="sunClose" type="button" class="icon" aria-label="关闭日照面板"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M5 19 19 5"/></svg></button></div>
 <div class="sunFields"><input id="sunDate" aria-label="日期" type="date" min="2000-01-01" max="2099-12-31"><input id="sunClock" aria-label="时间，北京时间" type="time" step="60"></div>
 <div class="sr"><button id="sunPlay" type="button" aria-label="播放"></button><input id="sunRange" type="range" min="0" max="1439" step="1" aria-label="按分钟调整时间"></div>
 <div class="sunTimes" title="按地平线估计，未计楼宇遮挡"><span id="sunRise"></span><span id="sunNoon"></span><span id="sunSet"></span></div></div>
 <div id="sunExtra" class="sunExtra">
 <div class="sunDays"><button id="sunToday">今天</button><button data-day="03-20" title="3 月 20 日，春分前后">春分</button><button data-day="06-21" title="6 月 21 日，夏至前后">夏至</button><button data-day="09-23" title="9 月 23 日，秋分前后">秋分</button><button data-day="12-22" title="12 月 22 日，冬至前后">冬至</button></div>
 <div id="sunStatus"></div>
 <div class="muted" id="sunAngles"></div>
 <div class="sunOptions"><label class="sunBlock"><input type="checkbox" id="sunBlockers">周边遮挡<span class="muted">估算</span></label>
 <details id="sunMore"><summary>楼面与朝向</summary>
 <div class="sunSettings"><label>楼面离地（米）<input id="sunFloor" type="number" step="0.1" min="0.1" max="120" inputmode="decimal"></label><label>朝向偏角（°）<input id="sunTurn" type="number" step="0.1" min="-30" max="30"></label></div>
 <p class="muted">标高和遮挡为估算。偏角会旋转房屋与周边模型，正南为 0°，偏西为正，偏东为负。</p></details></div>
 <div class="sunRecall"><div class="muted">2026 年 11 月 21 日 · 参考时刻</div><div id="sunPresets" class="sr"></div></div>
 <p class="muted">日出、日落按地平线估算。节气用近似日期。</p>
 </div>`
 document.body.append(panel)
 el('sunPresets').append(el('golden'),el('later'))
 const range=el('sunRange'),date=el('sunDate'),clock=el('sunClock'),more=el('sunMore'),fold=el('sunFold'),play=el('sunPlay')
 const hhmm=min=>{if(!Number.isFinite(min))return '—';const n=Math.max(0,Math.min(1439,Math.round(min)));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
 const write=(e,v)=>{if(e.value!==String(v))e.value=v}
 const text=(id,v)=>{const e=el(id);if(e.textContent!==v)e.textContent=v}
 const today=()=>new Date(Date.now()+28800000).toISOString().slice(0,10)
 const set=v=>solar.set({playing:false,...v})
 let placing=0,lastPos='',playing=null
 function place(){
  placing=0
  if(panel.hidden)return
  const r=button.getBoundingClientRect(),s=el('stage').getBoundingClientRect()
  if(!r.width)return
  const top=r.top>innerHeight-r.bottom
  const mid=s.top+s.height/2
  panel.style.width=s.width>=480&&s.width<700?Math.floor(Math.min(s.width*.46,316))+'px':''
  const anchor=r.left+r.width/2<s.left+s.width/2?Math.max(8,r.left-49):s.right-panel.offsetWidth-8
  const left=Math.max(8,Math.min(anchor,innerWidth-panel.offsetWidth-8))
  const crosses=left<s.left+s.width/2&&left+panel.offsetWidth>s.left+s.width/2
  const space=top?r.top:innerHeight-r.bottom,free=top?r.top-mid:mid-r.bottom
  const room=Math.max(108,Math.min(space-15,crosses?Math.floor(free-11):390,top?Math.floor(r.top-s.top-12):Math.floor(s.bottom-r.bottom-12)))
  panel.toggleAttribute('data-short',room<237)
  panel.style.maxHeight=room+'px'
  panel.style.left=left+'px'
  panel.style.top=(top?Math.max(8,r.top-panel.offsetHeight-7):r.bottom+7)+'px'
 }
 function schedule(){if(!placing&&!panel.hidden)placing=requestAnimationFrame(place)}
 function close(focus){
  if(panel.hidden)return
  panel.hidden=true;button.setAttribute('aria-expanded','false')
  if(focus)button.focus({preventScroll:true})
 }
 function sync(){
  const s=solar.read()
  button.setAttribute('aria-pressed',String(!!s.live))
  if(!s.live)close(false)
  const t=hhmm(s.minute)
  if(panel.hidden){write(date,s.date);write(clock,t);write(range,s.minute);return}
  write(date,s.date);write(clock,t);write(range,s.minute);range.setAttribute('aria-valuetext',t)
  if(document.activeElement!==el('sunFloor'))write(el('sunFloor'),s.floor)
  if(document.activeElement!==el('sunTurn'))write(el('sunTurn'),s.turn)
  el('sunBlockers').checked=!!s.blockers
  if(playing!==!!s.playing){
   playing=!!s.playing;play.setAttribute('aria-label',playing?'暂停':'播放');play.title=playing?'暂停':'播放日照变化'
   play.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true">'+(playing?'<path d="M5 3h3v14H5zm7 0h3v14h-3z"/>':'<path d="M5 3l11 7-11 7z"/>')+'</svg>'
  }
  range.style.setProperty('--rise',s.rise/14.4+'%');range.style.setProperty('--set',s.set/14.4+'%')
  text('sunRise','日出 '+hhmm(s.rise));text('sunNoon','正午 '+hhmm(s.noon));text('sunSet','日落 '+hhmm(s.set))
  text('sunStatus',s.status||'');text('sunAngles','太阳高度 '+Number(s.alt).toFixed(1)+'° · 方位 '+Number(s.az).toFixed(1)+'°')
  for(const b of panel.querySelectorAll('.sunDays button'))b.setAttribute('aria-pressed',String(b.dataset.day?s.date.endsWith(b.dataset.day):s.date===today()))
  const n=el('stage').className
  if(lastPos!==n){lastPos=n;schedule()}
 }
 function open(keyboard){
  if(el('lampPanel')&&!el('lampPanel').hidden)el('lampClose').click()
  if(typeof keys!=='undefined')keys.clear()
  if(!solar.read().live)solar.set({})
  panel.hidden=false;panel.scrollTop=0;button.setAttribute('aria-expanded','true');sync();place();if(keyboard)el('sunClose').focus({preventScroll:true})
 }
 button.onclick=e=>panel.hidden?open(!e.detail):close(true)
 el('sunClose').onclick=()=>close(true)
 fold.onclick=()=>{
  const folded=panel.toggleAttribute('data-folded');fold.setAttribute('aria-expanded',String(!folded));fold.setAttribute('aria-label',folded?'展开设置':'收起设置');panel.scrollTop=0;place()
 }
 more.ontoggle=()=>{place();if(more.open&&!panel.hidden){const extra=more.querySelector('.sunSettings').getBoundingClientRect().bottom-panel.getBoundingClientRect().bottom;if(extra>0)panel.scrollTop+=extra+9}}
 play.onclick=()=>solar.set({playing:!solar.read().playing})
 el('sunToday').onclick=()=>set({date:today()})
 for(const b of panel.querySelectorAll('[data-day]'))b.onclick=()=>set({date:solar.read().date.slice(0,4)+'-'+b.dataset.day})
 el('sunBlockers').onchange=e=>solar.set({blockers:e.target.checked})
 date.onchange=()=>{if(date.value&&date.validity.valid)set({date:date.value});else sync()}
 clock.onchange=()=>{if(clock.value&&clock.validity.valid){const [h,m]=clock.value.split(':').map(Number);set({minute:h*60+m})}else sync()}
 let pending=0
 const push=()=>{pending=0;const v=+range.value;if(v!==solar.read().minute||solar.read().playing)set({minute:v})}
 range.oninput=()=>{if(!pending)pending=requestAnimationFrame(push)}
 range.onchange=()=>{if(pending)cancelAnimationFrame(pending);push()}
 range.onpointerdown=()=>{if(solar.read().playing)solar.set({playing:false})}
 for(const [id,k] of [['sunTurn','turn'],['sunFloor','floor']]){
  const field=el(id)
  field.onchange=()=>{const v=field.valueAsNumber
   if(Number.isFinite(v))set({[k]:Math.round(Math.min(+field.max,Math.max(+field.min,v))*10)/10})
   write(field,solar.read()[k])
  }
 }
 panel.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target.type==='number')e.target.blur()})
 panel.addEventListener('keyup',e=>e.stopPropagation())
 function elsewhere(e){
  if(panel.hidden||panel.contains(e.target)||button.contains(e.target))return
  if(e.target.closest('#modes')&&!e.target.closest('#cabMode'))return
  close(false)
 }
 document.addEventListener('pointerdown',elsewhere,true)
 document.addEventListener('click',elsewhere,true)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.stopPropagation();close(true)}},true)
 window.addEventListener('resize',schedule)
 const ro=new ResizeObserver(schedule);ro.observe(panel);ro.observe(el('stage'));ro.observe(el('lightbar'))
 return {sync}
})()


const syncWindows=(()=>{
 const host=document.createElement('div')
 host.id='dayIntervals'
 $('sunMore').appendChild(host)
 let last=''
 return function(){
   if($('sunPanel').hidden||!$('sunMore').open)return
   const {segments,win}=solar.read()
   const key=JSON.stringify([segments,win])
   if(last===key)return
   last=key
   const label=document.createElement('div'),row=document.createElement('div'),note=document.createElement('p')
   label.textContent=win+' · 窗前可能见日时段'
   label.style.cssText='font-size:12px;font-weight:600;margin:8px 0 4px;color:#244d40'
   row.style.cssText='display:flex;flex-wrap:wrap;gap:5px'
   if(!segments.length)row.textContent='当天未找到正面直射时段'
   for(const r of segments){
     const b=document.createElement('button')
     b.type='button'
     b.textContent=r.from+'–'+r.to
     b.style.cssText='font-size:12px;color:#69461f;background:#faedd4;font-variant-numeric:tabular-nums;padding:3px 7px'
     b.onclick=()=>{solar.set({minute:r.mid,playing:false});$('sunMore').open=false;$('sunPanel').scrollTop=0}
     row.append(b)
   }
   note.className='muted'
   note.textContent='点击可跳到时段中点。按窗前 1.55 米高估算，无轮廓处按无遮挡处理，未扣窗框与室内遮挡。'
   host.replaceChildren(label,row,note)
 }
})()
$('sunMore').addEventListener('toggle',syncWindows)


const closeups={
 4:[['主卧衣柜',1.84,10.32,4.42,10.30,-.14],['入口抽柜',5.26,7.55,3.44,7.72,-.15],['过道柜',2.37,6.31,4.50,6.43,-.16]],
 5:[['梳妆台',2.24,6.42,1.13,4.48,-.18],['东侧衣柜',1.12,5.99,2.66,4.97,-.12]],
 9:[['次卧衣柜',9.80,10.54,11.18,8.19,-.11],['圆弧柜',9.48,9.36,10.34,8.08,-.17]],
 11:[['鞋柜',8.38,6.62,8.425,5.26,-.23],['过道窄柜',7.01,6.47,5.32,6.602,-.19]],
 12:[['转角柜',7.54,4.364,5.04,5.443,-.15],['洗烘位',3.625,3.699,3.88,5.21,-.245]],
 3:[['看冰箱',8.80,2.466,8.88,4.341,-.19],['看灶台',8.356,4.013,9.297,1.605,-.19]],
 6:[['淋浴间',1.336,7.082,.651,8.815,-.222],['玻璃砖',1.808,8.142,2.756,7.107,-.055],['单盆洗手台',1.48,7.814,2.95,7.562,-.212]],
 8:[['看湿区',3.59,3.028,4.04,1.5,-.135]],
 10:[['西端柜',6.88,13.11,4.91,13.26,-.18],['东端柜',9.53,13.13,11.67,13.20,-.16]],
 2:[['酒柜',7.494,4.287,5.32,2.298,-.135],['岛台',7.578,2.052,6.759,1.426,-.685]]
}
let builtFor=-1
function showShortcuts(){
 const a=closeups[selected],bar=$('shots')
 bar.hidden=!a
 if(selected!==builtFor){while($('look').children.length>3)$('look').lastChild.remove();
  builtFor=selected;bar.replaceChildren()
  for(let [title,x,z,tx,tz,p] of a||[]){
   let b=document.createElement('button');b.textContent=title;bar.append(b)
   b.onclick=()=>{locate(selected,2);preset=title;ex=x;ez=z;yaw=Math.atan2(tx-x,tz-z);pitch=p;ui()}
  }
  if(selected===10){$('look').append(...bar.children);bar.hidden=true}
 }
 if(selected===10)bar.hidden=true
 for(let b of bar.children)pressed(b,b.textContent===preset)
}


const LocalReflector=(()=>{const {
	Color,
	Matrix4,
	Mesh,
	PerspectiveCamera,
	Plane,
	ShaderMaterial,
	UniformsUtils,
	Vector3,
	Vector4,
	WebGLRenderTarget,
	HalfFloatType
}=THREE;

class Reflector extends Mesh {

	constructor( geometry, options = {} ) {

		super( geometry );

		this.isReflector = true;

		this.type = 'Reflector';
		this.camera = new PerspectiveCamera();

		const scope = this;

		const color = ( options.color !== undefined ) ? new Color( options.color ) : new Color( 0x7F7F7F );
		const textureWidth = options.textureWidth || 512;
		const textureHeight = options.textureHeight || 512;
		const clipBias = options.clipBias || 0;
		const shader = options.shader || Reflector.ReflectorShader;
		const multisample = ( options.multisample !== undefined ) ? options.multisample : 4;

		//

		const reflectorPlane = new Plane();
		const normal = new Vector3();
		const reflectorWorldPosition = new Vector3();
		const cameraWorldPosition = new Vector3();
		const rotationMatrix = new Matrix4();
		const lookAtPosition = new Vector3( 0, 0, - 1 );
		const clipPlane = new Vector4();

		const view = new Vector3();
		const target = new Vector3();
		const q = new Vector4();

		const textureMatrix = new Matrix4();
		const virtualCamera = this.camera;

		const renderTarget = new WebGLRenderTarget( textureWidth, textureHeight, { samples: multisample, type: HalfFloatType } );

		const material = new ShaderMaterial( {
			name: ( shader.name !== undefined ) ? shader.name : 'unspecified',
			uniforms: UniformsUtils.clone( shader.uniforms ),
			fragmentShader: shader.fragmentShader,
			vertexShader: shader.vertexShader
		} );

		material.uniforms[ 'tDiffuse' ].value = renderTarget.texture;
		material.uniforms[ 'color' ].value = color;
		material.uniforms[ 'textureMatrix' ].value = textureMatrix;

		this.material = material;

		this.onBeforeRender = function ( renderer, scene, camera ) {

			reflectorWorldPosition.setFromMatrixPosition( scope.matrixWorld );
			cameraWorldPosition.setFromMatrixPosition( camera.matrixWorld );

			rotationMatrix.extractRotation( scope.matrixWorld );

			normal.set( 0, 0, 1 );
			normal.applyMatrix4( rotationMatrix );

			view.subVectors( reflectorWorldPosition, cameraWorldPosition );

			// Avoid rendering when reflector is facing away

			if ( view.dot( normal ) > 0 ) return;

			view.reflect( normal ).negate();
			view.add( reflectorWorldPosition );

			rotationMatrix.extractRotation( camera.matrixWorld );

			lookAtPosition.set( 0, 0, - 1 );
			lookAtPosition.applyMatrix4( rotationMatrix );
			lookAtPosition.add( cameraWorldPosition );

			target.subVectors( reflectorWorldPosition, lookAtPosition );
			target.reflect( normal ).negate();
			target.add( reflectorWorldPosition );

			virtualCamera.position.copy( view );
			virtualCamera.up.set( 0, 1, 0 );
			virtualCamera.up.applyMatrix4( rotationMatrix );
			virtualCamera.up.reflect( normal );
			virtualCamera.lookAt( target );

			virtualCamera.far = camera.far; // Used in WebGLBackground

			virtualCamera.updateMatrixWorld();
			virtualCamera.projectionMatrix.copy( camera.projectionMatrix );

			// Update the texture matrix
			textureMatrix.set(
				0.5, 0.0, 0.0, 0.5,
				0.0, 0.5, 0.0, 0.5,
				0.0, 0.0, 0.5, 0.5,
				0.0, 0.0, 0.0, 1.0
			);
			textureMatrix.multiply( virtualCamera.projectionMatrix );
			textureMatrix.multiply( virtualCamera.matrixWorldInverse );
			textureMatrix.multiply( scope.matrixWorld );

			// Now update projection matrix with new clip plane, implementing code from: http://www.terathon.com/code/oblique.html
			// Paper explaining this technique: http://www.terathon.com/lengyel/Lengyel-Oblique.pdf
			reflectorPlane.setFromNormalAndCoplanarPoint( normal, reflectorWorldPosition );
			reflectorPlane.applyMatrix4( virtualCamera.matrixWorldInverse );

			clipPlane.set( reflectorPlane.normal.x, reflectorPlane.normal.y, reflectorPlane.normal.z, reflectorPlane.constant );

			const projectionMatrix = virtualCamera.projectionMatrix;

			q.x = ( Math.sign( clipPlane.x ) + projectionMatrix.elements[ 8 ] ) / projectionMatrix.elements[ 0 ];
			q.y = ( Math.sign( clipPlane.y ) + projectionMatrix.elements[ 9 ] ) / projectionMatrix.elements[ 5 ];
			q.z = - 1.0;
			q.w = ( 1.0 + projectionMatrix.elements[ 10 ] ) / projectionMatrix.elements[ 14 ];

			// Calculate the scaled plane vector
			clipPlane.multiplyScalar( 2.0 / clipPlane.dot( q ) );

			// Replacing the third row of the projection matrix
			projectionMatrix.elements[ 2 ] = clipPlane.x;
			projectionMatrix.elements[ 6 ] = clipPlane.y;
			projectionMatrix.elements[ 10 ] = clipPlane.z + 1.0 - clipBias;
			projectionMatrix.elements[ 14 ] = clipPlane.w;

			// Render
			scope.visible = false;

			const currentRenderTarget = renderer.getRenderTarget();

			const currentXrEnabled = renderer.xr.enabled;
			const currentShadowAutoUpdate = renderer.shadowMap.autoUpdate;

			renderer.xr.enabled = false; // Avoid camera modification
			renderer.shadowMap.autoUpdate = false; // Avoid re-computing shadows

			renderer.setRenderTarget( renderTarget );

			renderer.state.buffers.depth.setMask( true ); // make sure the depth buffer is writable so it can be properly cleared, see #18897

			if ( renderer.autoClear === false ) renderer.clear();
			renderer.render( scene, virtualCamera );

			renderer.xr.enabled = currentXrEnabled;
			renderer.shadowMap.autoUpdate = currentShadowAutoUpdate;

			renderer.setRenderTarget( currentRenderTarget );

			// Restore viewport

			const viewport = camera.viewport;

			if ( viewport !== undefined ) {

				renderer.state.viewport( viewport );

			}

			scope.visible = true;

		};

		this.getRenderTarget = function () {

			return renderTarget;

		};

		this.dispose = function () {

			renderTarget.dispose();
			scope.material.dispose();

		};

	}

}

Reflector.ReflectorShader = {

	name: 'ReflectorShader',

	uniforms: {

		'color': {
			value: null
		},

		'tDiffuse': {
			value: null
		},

		'textureMatrix': {
			value: null
		}

	},

	vertexShader: /* glsl */`
		uniform mat4 textureMatrix;
		varying vec4 vUv;

		#include <common>
		#include <logdepthbuf_pars_vertex>

		void main() {

			vUv = textureMatrix * vec4( position, 1.0 );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#include <logdepthbuf_vertex>

		}`,

	fragmentShader: /* glsl */`
		uniform vec3 color;
		uniform sampler2D tDiffuse;
		varying vec4 vUv;

		#include <logdepthbuf_pars_fragment>

		float blendOverlay( float base, float blend ) {

			return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );

		}

		vec3 blendOverlay( vec3 base, vec3 blend ) {

			return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );

		}

		void main() {

			#include <logdepthbuf_fragment>

			vec4 base = texture2DProj( tDiffuse, vUv );
			gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`
};

return Reflector;
})();
const reflectionPlanes=[]
function addMirror(x,z,y,w,h){
 const m=new LocalReflector(new T.PlaneGeometry(w,h),{textureWidth:768,textureHeight:768,color:0xb6babe,clipBias:.0006,multisample:0})
 m.rotation.y=-PI/2;m.position.set(x,y,z);scene.add(m);reflectionPlanes.push(m)
}
addMirror(2.997,7.685,1.655,1.304,.976)
addMirror(4.698,3.286,1.687,.941,1.155)
let pp,ppMotion,aoMap,resolveAO,solveAO,quad,postScene,postCam,settlePass=0
// Reuse a smaller buffer while walking or turning. Always redraw the still view at full resolution.
function movingView(){
 const busy=solar.read().playing||keys.size||joinery.moving.size||[...touch.values()].some(v=>v[2])
 if(busy){
  clearTimeout(settlePass)
  settlePass=setTimeout(()=>{if(!touch.size&&!keys.size)request()},155)
 }
 return !!busy
}
// 客厅灯节点的柔光，按实际三维位置遮挡。仅用于漫游，静态导出保留发光灯芯。
const glints=new T.Points(
 new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(twinkles,3)),
 new T.ShaderMaterial({depthTest:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{pixels:{value:850}},vertexShader:`
 uniform float pixels;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   p.z += .007;
   gl_PointSize=clamp(.052*pixels*projectionMatrix[1][1]/max(.05,-p.z),1.,116.);
   gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 void main(){
   vec2 q=gl_PointCoord-.5;float r=length(q);
   vec2 t=mat2(.96,.28,-.28,.96)*q;
   float core=exp(-r*r*420.);
   float glow=.47*exp(-r*r*24.);
   float flare=exp(-min(abs(t.x),abs(t.y))*92.)*exp(-5.*r);
   gl_FragColor=vec4(vec3(1.0,.72,.33)*(core*2.+glow+flare*.85),1.-smoothstep(.31,.5,r));
 }`}));
glints.renderOrder=4;
scene.add(glints);


function showFrame(eye){
 const motion=movingView()
 glints.visible=canGlint(eye);glints.material.uniforms.pixels.value=canvas.height;
 reflectionPlanes.forEach(m=>m.visible=eye&&ex<m.position.x&&Math.hypot(ex-m.position.x,ez-m.position.z)<3.2)
 if(!renderer.capabilities.isWebGL2||!renderer.extensions.has('EXT_color_buffer_float')){renderer.render(scene,cam);return}
 let w=canvas.width,h=canvas.height
 if(!pp){
 pp=new T.WebGLRenderTarget(w,h,{depthBuffer:true,type:T.HalfFloatType,samples:Math.min(4,renderer.capabilities.maxSamples),depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)})
 postScene=new T.Scene();postCam=new T.OrthographicCamera(-1,1,1,-1,.1,2);postCam.position.z=1
 const mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{im:{value:pp.texture},dep:{value:pp.depthTexture},dims:{value:new T.Vector2()},inv:{value:new T.Matrix4()},inRoom:{value:0},dusk:{value:0},quick:{value:0}},vertexShader:'varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
 varying vec2 tc;
 uniform sampler2D im,dep;uniform vec2 dims;uniform mat4 inv;uniform float inRoom,dusk,quick;
 vec3 viewP(vec2 q){vec4 p=inv*vec4(q*2.-1.,texture2D(dep,q).r*2.-1.,1.);return p.xyz/p.w;}
 float hash12(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
 void main(){
 vec4 src=texture2D(im,tc);vec3 c=src.rgb;
 vec3 p=viewP(tc);
 vec3 norm=normalize(cross(dFdx(p),dFdy(p)));
 float ao=0.;
 if(src.a>.98&&(inRoom<.5||-p.z<12.)){
 float radius=inRoom>.5?clamp(dims.y*.15/max(1.,-p.z),10.,96.):dims.y/max(2.,inv[1][1])*0.147;
 float a=hash12(gl_FragCoord.xy)*6.283;vec2 dir=vec2(cos(a),sin(a));
 float taps=quick>.5?8.:32.;
 for(int i=0;i<32;i++){
 if(float(i)>=taps)break;
 float r=(float(i)+.55)/taps;
 vec2 q=tc+dir*(1.9+radius*r*r)/dims;
 vec3 d=viewP(clamp(q,.0001,.9999))-p;float l=length(d);
 ao+=max(0.,dot(norm,d)/(l+.0005)-.066)*(1.-smoothstep(.015,.47,l));
 dir=mat2(-.7374,.67549,-.67549,-.7374)*dir;
 }
 c*=1.-vec3(1.,1.12,1.19)*min(.51,ao*(quick>.5?1.06:1.46)/taps);
 }
 if(inRoom>.5){
 float vign=dot(tc-.5,tc-.5);c*=1.086-.365*vign;
 c+=vec3(.009,.005,.003)*dusk;
 c=max(vec3(0.),(c-.13)*1.049+.13);
 c=mix(c,vec3(.8)+.2*(1.-exp(-max(vec3(0.),c-.8)*5.)),step(vec3(.8),c));
 }
 gl_FragColor=vec4(c,src.a);
 #include <colorspace_fragment>
 }`})
 // Keep depth-aware contact shadows off the color buffer until the resolve pass.
 aoMap=new T.WebGLRenderTarget(w,h,{depthBuffer:false,format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const fs=mat.fragmentShader
 const pivot=fs.indexOf('vec3 norm='),end=fs.indexOf('if(inRoom>.5){')
 const core=fs.slice(0,pivot)
 const shading=fs.slice(pivot,end)
 solveAO=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:mat.uniforms,vertexShader:mat.vertexShader,
   fragmentShader:core+shading.replace('c*=1.-vec3(1.,1.12,1.19)*','ao=')+'gl_FragColor=vec4(ao,0.,0.,1.);}'})
 resolveAO=mat
 mat.uniforms.ambientMask={value:aoMap.texture}
 mat.fragmentShader='uniform sampler2D ambientMask;\n'+core+`
 if(quick>.5){`+shading+`}else{
  float shadow=0.;float sum=0.;
  float tol=inRoom>.5?.02+.008*abs(p.z):.08;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec2 delta=vec2(float(i),float(j));
    vec2 q=clamp(tc+delta/dims,.0001,.9999);
    float weight=(1.-smoothstep(.28,1.,abs(viewP(q).z-p.z)/tol))/(.73+dot(delta,delta));
    sum+=weight;shadow+=weight*texture2D(ambientMask,q).r;
  }
  c*=1.-vec3(1.,1.09,1.15)*shadow/max(.001,sum);
 }
 `+fs.slice(end)
 quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);postScene.add(quad)
 }
 if(pp.width!==w||pp.height!==h)pp.setSize(w,h)
 let buffer=pp
 if(motion){
   const d=Math.min(.78,Math.sqrt(780000/(w*h)))
   w=Math.max(1,Math.round(d*w));h=Math.max(1,Math.round(d*h))
   if(!ppMotion)ppMotion=new T.WebGLRenderTarget(w,h,{depthBuffer:true,type:T.HalfFloatType,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)})
   if(ppMotion.width!==w||ppMotion.height!==h)ppMotion.setSize(w,h)
   buffer=ppMotion;glints.material.uniforms.pixels.value=h
 }
 let u=quad.material.uniforms;u.im.value=buffer.texture;u.dep.value=buffer.depthTexture;u.quick.value=motion?1:0;u.dims.value.set(w,h);u.inv.value.copy(cam.projectionMatrixInverse);u.inRoom.value=eye?1:0;u.dusk.value=sunTime?solar.read().dusk:0
 renderer.setRenderTarget(buffer);renderer.render(scene,cam)
 if(!motion){
    if(aoMap.width!==w||aoMap.height!==h)aoMap.setSize(w,h)
    quad.material=solveAO;renderer.setRenderTarget(aoMap);renderer.render(postScene,postCam)
    quad.material=resolveAO
 }
 renderer.setRenderTarget(null);renderer.render(postScene,postCam)
}

// 定点参照。镜头位置按走道和照片构图选择，正常行走时恢复广角。
const lightViews=[
 ['餐厅 · 三盏吊灯',2,7.54,3.91,6.42,3.034,1.78,36,'','从北到南依次是渔网小号、水晶绿萝、皇冠。黄铜灯头、玻璃灯罩及切面垂坠，中心距约 50 cm 为照片估值。'],
 ['餐厅 · 皇冠',2,7.06,3.54,6.42,3.37,1.78,31,'','铜把手皇冠，直径 20 cm，高 23 cm。E14 暖光。'],
 ['餐厅 · 水晶绿萝',2,6.99,2.78,6.42,2.87,1.77,30,'','水晶绿萝，直径 19 cm，高 21 cm。E27，黄铜灯头配侧旋钮。'],
 ['餐厅 · 渔网小号',2,6.98,2.51,6.42,2.37,1.78,34,'','铜把手渔网小号，直径 15 cm，高 23 cm。E14 暖光。'],
 ['主卧 · 贝壳吊灯',4,3.92,9.86,2.937,10.68,2.30,36,'','Y961-56，直径 56 cm，高 52 cm。贝壳圆片分层垂挂，内置 8 个 E14 光源。'],
 ['主卧 · 北墙四头灯',4,2.66,9.50,2.30,8.62,1.855,44,'','YB304-4，宽 76、高 12、出墙 15 cm，全铜暖白光。北墙位置已确认，暂按底盘中心距地 194 cm。'],
 ['主卧 · 床头壁灯',4,2.23,8.92,1.55,9.24,1.90,33,'','两盏全铜贝壳壁灯。罩径 19、高 24、出墙 28.5 cm，标称 3000 K。'],
 ['主卧 · 绿陶瓷壁灯',4,4.03,7.66,3.44,7.89,1.84,51,'','中古壁灯，胡桃色木座、绿陶瓷波纹罩及拉线。标称 32 × 25 cm，32 cm 按整体伸出估建。'],
 ['客厅 · 水晶吊灯',1,7.90,8.79,7.001,10.28,2.30,30,'','Y971-80，直径 80 cm，高 40 cm。不锈钢弧线与尖珠水晶玻璃，标称 57 W 三色光源。'],
 ['衣帽间 · 五头灯',5,1.94,6.24,1.49,5.36,2.29,42,'','铁艺五头无罩款，宽 55 cm，高 52 cm。缎带形卷边、烛形灯泡和五个 E14 灯头。'],
 ['过道 · 铃兰壁灯',11,6.12,6.26,5.39,6.602,1.72,45,'','奶白铃兰花，橡木底板与金属弯臂。高 45 cm，罩径 15 cm，出墙 18 cm。']
];
const lampSelect=$('lampChoice'),lampByTitle=Object.fromEntries(lightViews.map(l=>[l[0].split(' · ')[1],l]));
for(let [i,row] of lightViews.entries())lampSelect.add(new Option(row[0],String(i)));
lampSelect.onchange=()=>{
 if(lampSelect.value===''){locate(selected,2);return}
 lampSelect.blur();const [name,r,x,z,tx,tz,ty]=lightViews[+lampSelect.value];
 locate(r,2);preset=name.split(' · ')[1];ex=x;ez=z;yaw=Math.atan2(tx-x,tz-z);pitch=Math.atan2(ty-1.55,Math.hypot(tx-x,tz-z));ui();
};
function leaveZoom(){
 if(!preset&&lookIndex<0)return
 // 细看时允许低机位及长焦镜头。开始步行后恢复 1.55 米人眼视高和房间视场。
 if(lampByTitle[preset]||preset==='岛台')pitch=clamp(pitch,-.25,.19)
 preset=null;lookIndex=-1;ui()
}















let solo=0,deskMode=0,focusBounds,soloCenter,soloSize,focusAz=0;
const unitData={
 1:[4,'主卧 · 拱龛抽柜','立面 1408 × 2410','灰色皮纹抽盒，雅致白门板。拱龛和花瓣壁灯参考实拍。','入口抽柜'],
 2:[4,'主卧 · 通墙衣柜','立面 3844 × 2410，柜身宽 3789','九扇上门、两组抽屉和分段挂衣区。侧面标注深 580、600。','主卧衣柜'],
 3:[4,'主卧 · 过道柜','立面 1128 × 2410，柜身宽 1078','两组裤架和衣通，过道位置依据图纸与原墙体推定。','过道柜'],
 4:[5,'衣帽间 · 转角衣柜','A / B / C / D 向宽 2300、2210、2740、988','长虹玻璃、三抽梳妆台和灰皮抽盒。各面有转角重叠，靠主卫的退台按原直墙近似处理。','梳妆台'],
 5:[7,'电竞房 · 吊柜','立面宽 2872，柜身 2786 × 885 × 295','图示柜底高 1500，低位灯条约再低 6。两端墙垛按切角推算。亚麻胡桃柜体、雅致白和灰玻翻门。','吊柜'],
 6:[7,'电竞房 · 衣柜','立面 1850 × 2435，深 580 / 576','白色平门与窄黑框灰玻，亚麻胡桃内柜，下方两抽。房内桌椅默认留空。','衣柜'],
 7:[10,'南阳台 · 高低柜','立面 1380 × 2375，台面深 835','906 宽台面接 433 宽高柜，框门、竖隔板和五层储物。西端位置按安装示意推定。','西端柜'],
 8:[10,'南阳台 · 高柜与吊柜','立面 1660 × 2375，柜身深 670','900 宽高柜和 670 宽吊柜，吊柜下沿高 1490。按实景推定在东端，开口不放洗烘机。','东端柜'],
 9:[9,'南次卧 · 衣柜','门板图总跨度 2224，高 2400','四扇门对应两组 810 宽柜身，另有侧面饰板和收口。图面总跨度含端部投影，四扇门主体按实拍定位。','次卧衣柜'],
 10:[9,'南次卧 · 圆弧端柜','下宽 560，上宽 480，总深 340','上柜青梅绿配后口灯条，下柜珍珠白，雅致白弧形面框。位置暂按衣柜入口侧推定。','圆弧柜'],
 11:[11,'门厅 · 鞋柜','立面 1290 × 2400，柜身宽 1200','珍珠白内柜，雅致白框门。层板间距和留空按结构图布置。','鞋柜'],
 12:[12,'洗衣区 · 转角柜','D 面宽 2110，高 2400','按现场照片复原转角、台面和上柜。洗烘机位与墙边收口按模型对齐，电器规格待核。','转角柜'],
 13:[11,'过道 · 窄柜','柜身 494 × 822，深 170','依据现场照片推定配 17 号西雅胡桃门板，三段外观连成一扇。','过道窄柜'],
 14:[2,'餐厅 · 酒柜','立面 3468 × 2400','雅致白柜门，两端据实拍与分段宽度匹配 18 号竖纹长虹玻璃、17 号西雅胡桃高门。','酒柜'],
 15:[3,'厨房 · 冰箱柜','主立面 1915 × 2400，柜深 580 / 600','靠餐厅一侧。880 宽上柜下方含独立衬板，按图推算净口 840 × 1920。左下柜装配和电器余量待核。','看冰箱'],
 16:[2,'餐厅 · 岛台','A 向 1368，C 向 1383，高 865','C 向左侧预留洗碗机位，图示宽 600 mm，右侧三抽。上下饰板固定，点抽面可拉出。安装净尺寸和管线待复尺。','岛台']
};
const byRoom={0:5,1:12,2:14,3:15,4:2,5:4,6:4,7:5,8:12,9:9,10:8,11:11,12:12};
const padId=i=>String(i).padStart(2,'0');
function groupNum(k){return Number(k.match(/^cab(\d+)_/)?.[1]||0)}
function cabUi(eye,high){
 if(eye&&selected===7&&!wardrobe&&!preset&&stage.clientWidth/stage.clientHeight<.82&&Math.abs(ex-2.54)+Math.abs(ez-3.19)<.0001&&Math.abs(yaw-Math.atan2(.53-ex,2.28-ez))<.001)yaw=Math.atan2(.53-ex,2.65-ez);
 stage.classList.toggle('solo',!!solo);
 const detail=lampByTitle[preset];
 lampSelect.value=detail?String(lightViews.indexOf(detail)):'';
 lampSelect.classList.toggle('chosen',!!detail);
 lampSelect.options[0].textContent=detail?"回到房间":"看灯具";
 if(detail){$('desc').textContent=detail[9]+' 安装高度和光感按实拍估建。';$('sub').textContent='灯具近看';$('hint').textContent='拖动转向 · 移动恢复广角'}

 for(const [k,group] of Object.entries(shelves)){
  const id=groupNum(k);
  if(id||k.startsWith('cab0_'))for(const obj of group)obj.visible=(!solo||solo===id)&&(!!solo||!k.endsWith('H')||high);
  else if(k.startsWith('light_'))for(const obj of group)obj.visible=!solo&&high;
  else if(solo)for(const obj of group)obj.visible=false;
  else if(/^(desk|seat)\d$/.test(k))for(const obj of group)obj.visible=withFurn&&deskMode>=Number(k.slice(-1));
 }
 joinery.refresh();
 $('soloBar').hidden=!solo;$('soloNote').hidden=!solo;$('soloView').hidden=!solo;
 $('desks').value=String(deskMode);
 $('deskTip').hidden=selected!==7||!!solo||!deskMode||!withFurn;
 $('deskTip').textContent=deskMode===2?'自购预览 · 两张 120 × 70 cm，净宽待复尺':'自购预览 · 单桌 120 × 70 cm';
 $('desks').title='自购电竞桌摆放预览，尚未实装';
 if(!solo&&preset==='岛台'){
  $('sub').textContent='16 号岛台 · 洗碗机预留位';
  $('hint').textContent='洗碗机位 · 图示宽 600 mm';
  $('desc').textContent='水槽左下方留给洗碗机，目前未安装。右侧保留三抽。上下饰板按图固定，点右侧抽面可拉出。净尺寸与管线待现场核实。';
 }
 if(selected===7&&!solo){
  $('sub').textContent=deskMode&&withFurn?'自购桌示意':'未装桌';
  $('desc').textContent='5 号吊柜下沿标高 1500 mm，6 号衣柜宽 1850 mm。'+(deskMode&&withFurn?'自购桌按每张 120 × 70 cm 临时摆放。墙垛、插座和座椅后退净距需复尺。':'保留墙垛与插座，桌椅电脑留空。可以试摆自购电竞桌。');
 }
 if(solo){
  const [r,t,d,n]=unitData[solo];
  $('cabChoice').value=solo;$('title').textContent=t;$('sub').textContent='';$('desc').textContent=d+' mm。'+n;
  $('soloNote').textContent=d+' mm · 点门开关';
  
  $('photoBox').hidden=$('mobilePic').hidden=true;
  $('labels').hidden=true;ground.visible=false;
  btns.forEach((b,i)=>pressed(b,i===3));$('walls').hidden=$('marks').hidden=true;
 }
}
function enterCab(n){
 solar.stop();
 if(!cabGroups[n])return;
 solo=n;mode=0;selected=unitData[n][0];preset=null;wardrobe=false;lookIndex=-1;seated=false;emptyShot=false;keys.clear();
 const bounds=new T.Box3();
 for(const [k,group] of Object.entries(shelves))if(groupNum(k)===n)for(let item of group){const rest=joinery.restBounds.get(item);if(rest)bounds.union(rest);else bounds.expandByObject(item)}
 focusBounds=bounds;soloCenter=bounds.getCenter(new T.Vector3());soloSize=bounds.getSize(new T.Vector3());
 focusAz=({S:0,E:PI/2,W:-PI/2,N:PI})[cabGroups[n][0].dir];
 if(n===4)focusAz=-.24;
 if(n===12)focusAz=2.29;
 if(n===16)focusAz=PI/2;
 function resetCam(){az=focusAz+(n===4||n===12?0:.31);el=n===4?.94:n===16?.39:.235;cx=soloCenter.x;cz=soloCenter.z;mag=1;}
 resetCam();ui();
}
function cabinetCamera(width,height,ratio){
 const s=Math.sin(az),c=Math.cos(az),u=Math.sin(el),v=Math.cos(el),rx=Math.abs(c),rz=Math.abs(s);
 const margin=width<650?170:178;
 const ah=Math.max(height*.48,height-margin);
 let span=Math.max((soloSize.y*v+(soloSize.z*rx+soloSize.x*rz)*u)*height/ah,(soloSize.x*rx+soloSize.z*rz)/ratio)*1.13/mag;
 scale=span/height;cam=ortho;
 const off=(width<650?5:2)*scale;
 Object.assign(cam,{top:span/2+off,bottom:-span/2+off,left:-span*ratio/2,right:span*ratio/2,near:.01,far:110});
 cam.position.set(cx+s*v*35,soloCenter.y+u*35,cz+c*v*35);cam.lookAt(cx,soloCenter.y,cz)
}
for(const n of [5,6,9,10,7,8,11,12,13,14,15,16,1,2,3,4]){
 if(!cabGroups[n])continue
 let o=document.createElement('option');o.value=n;o.textContent=padId(n)+'  '+unitData[n][1];$('cabChoice').append(o)
}
$('cabChoice').onchange=e=>{e.target.blur();enterCab(+e.target.value)};

$('desks').onchange=e=>{e.target.blur();deskMode=+e.target.value;if(deskMode)withFurn=true;locate(7,2)};
$('cabMode').onclick=()=>enterCab(solo||Object.keys(unitData).map(Number).find(i=>unitData[i][0]===selected&&unitData[i][4]===preset)||({绿陶瓷壁灯:1,铃兰壁灯:13,洗烘位:12})[preset]|| (selected===7&&wardrobe?6:byRoom[selected]||5));
$('soloView').onclick=()=>{az=focusAz;el=solo===4?1.12:.005;mag=1;cx=soloCenter.x;cz=soloCenter.z;request()};
$('toRoom').onclick=()=>{
 let [r,,,,title]=unitData[solo],n=solo;
 locate(r,2);
 if(n===6){$('back').click();return}
 const t=[...$('shots').children,...$('look').children].find(b=>b.textContent===title);
 if(t)t.click();
}
$('reset').onclick=()=>{if(solo)enterCab(solo);else locate(mode===2?selected:0)}
$('front').onclick=()=>locate(7,2);
$('back').onclick=()=>{locate(7,2);wardrobe=true;ex=1.12;ez=3.56;yaw=Math.atan2(2.48-ex,1.93-ez);pitch=-.108;ui()};



// 灯具及相邻柜内灯带按空间联动。分组用于预览，不推断现场电路。
const roseLighting = (() => {
 const labels=['客厅水晶灯','餐厅吊灯','主卧吊灯','主卧床头','北墙射灯','绿陶瓷壁灯','门厅与铃兰','厨房','衣帽间','南次卧','电竞房','洗衣区','主卫','客卫','阳台']
 const banks=Array.from({length:4},()=>({value:new T.Vector4(1,1,1,1)}))
 const night={value:0}
 const uniforms={roseA:banks[0],roseB:banks[1],roseC:banks[2],roseD:banks[3],roseNight:night}
 const status=i=>banks[i>>2].value.getComponent(i%4)
 const set=(i,on)=>banks[i>>2].value.setComponent(i%4,+on)
 const css=document.createElement('style')
 css.textContent=`
 #lampSwitch{display:flex;align-items:center;gap:6px;font-size:13px;white-space:nowrap;border:1px solid #ddceb6;color:#714d28;background:#faf5ea;padding:8px 12px}
 #lampSwitch svg{width:16px;fill:#ffdb86;stroke:currentColor;stroke-width:1.6;stroke-linecap:round}
 #lampSwitch[data-off] svg{fill:none}
 #lampSwitch[aria-expanded=true],#lampSwitch[data-night]{background:#214539;border-color:#214539;color:#fff7e8}
 #lampPanel{position:fixed;right:24px;top:68px;z-index:1000;background:#fffef9fa;box-shadow:0 12px 36px #192f2733;border:1px solid #dcdcd0;width:min(315px,calc(100vw - 16px));padding:14px 16px;border-radius:16px;max-height:calc(100vh - 84px);max-height:calc(100dvh - 84px);overflow:auto;overscroll-behavior:contain;color:#243e36}
 #lampPanel[hidden]{display:none!important}
 #lampPanel .row{gap:6px}#lampPanel h2{flex:1;font-size:16px}#lampCount{color:#797665;font-size:12px;font-variant-numeric:tabular-nums}
 #lampPanel button{line-height:1.4;font-size:13px;min-height:34px}
 #lampPanel #lampClose{width:34px;font-size:21px}
 #lampScene,#lampAll,#lampZones{display:grid;gap:6px;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:9px}
 #lampScene{background:#f0efe8;border-radius:10px;padding:3px}
 #lampAll button{color:var(--green);border:1px solid #ccd4ca}
 #lampAll button[aria-pressed=true]{background:#eaf0e8}
 #lampZones{padding:10px 0;margin-top:11px;border-top:1px solid var(--line)}
 #lampZones button{text-align:left;white-space:nowrap;background:#f3f3ef;padding:8px;color:#636961}
 #lampZones button[aria-pressed=true]{color:#664025;background:#faecd3}
 #lampZones button:hover,#lampAll button:hover{box-shadow:inset 0 0 0 1px #c79553}
 #lampZones button:before{content:'';display:inline-block;width:8px;height:8px;border:1px solid #a9aaa2;border-radius:50%;margin-right:7px}
 #lampZones button[aria-pressed=true]:before{background:#f7b448;border-color:#c18533;box-shadow:0 0 6px #ffa5377a}
 #lampPanel p{font-size:11px;color:#706f64}
 @media(max-width:1170px){header{padding:0 15px;gap:6px}#modes{position:static;transform:none}#modes button{padding:8px 12px}#lampSwitch{padding:7px 8px}}
 @media(max-width:960px){#modes button{padding:7px 8px}#lampSwitch{font-size:12px;padding:6px 7px}}
 @media(max-width:820px),(max-height:540px){#lampPanel{right:8px;top:51px;max-height:calc(100vh - 60px);max-height:calc(100dvh - 60px);padding:10px 12px}#lampPanel button{min-height:34px}header{padding:0 10px}#modes button{padding:6px 7px}}
 @media(max-width:680px){#brand{display:none}}
 @media(max-width:500px){header{padding:0 6px;gap:3px}#modes button{font-size:11px;padding:6px 5px}#lampSwitch svg{display:none}#lampSwitch{padding:6px;font-size:11px}}
 @media(max-width:430px){#tools{gap:3px}#help{font-size:0;padding:4px 2px;gap:0;white-space:nowrap;border:none}#help:before{content:'说明';font-size:11px}#modes{padding:3px}#tools select,#tools select.chosen{width:64px}}
 @media(max-width:370px){header{padding:0 4px}#modes button{padding:6px 3px}#tools select,#tools select.chosen{width:58px}#lampSwitch{padding:6px 4px}}
 @media(max-width:335px){#modes button{padding:6px 2px}#modes{padding:2px}#tools select,#tools select.chosen{width:54px;padding:5px 0}#tools{gap:2px}}
 `
 document.head.appendChild(css)
 const toggle=document.createElement('button')
 toggle.id='lampSwitch'
 toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 20h4M11 23h2"/></svg>灯光'
 toggle.setAttribute('aria-controls','lampPanel')
 toggle.setAttribute('aria-expanded','false')
 $('tools').prepend(toggle)
 const panel=document.createElement('section')
 panel.id='lampPanel'
 panel.setAttribute('aria-label','灯光控制')
 panel.hidden=true
 panel.innerHTML=`<div class="row"><h2>灯光</h2><span id="lampCount" aria-live="polite"></span><button id="lampClose" aria-label="关闭灯光面板">×</button></div>
 <div id="lampScene"><button id="lampDay">日间</button><button id="lampNight">暖光夜景</button></div>
 <div id="lampAll"><button id="lampsOn">全屋开灯</button><button id="lampsOff">全屋关灯</button></div>
 <div id="lampZones"></div><p>漫游中预览，柜内灯带随分区联动。亮度和分组为模拟值。</p>`
 document.body.appendChild(panel)
 const zones=labels.map((label,i)=>{
  const button=document.createElement('button')
  button.textContent=label
  button.onclick=()=>{set(i,!status(i));preview()}
  $('lampZones').appendChild(button)
  return button
 })
 function open(value){
  panel.hidden=!value
  toggle.setAttribute('aria-expanded',String(value))
  if(value){keys.clear();$('lampClose').focus({preventScroll:true})}
 }
 toggle.onclick=()=>open(panel.hidden)
 $('lampClose').onclick=()=>{open(false);toggle.focus()}
 document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!toggle.contains(e.target))open(false)},true)
 document.addEventListener('keydown',e=>{if(!panel.hidden&&e.key==='Escape'){open(false);toggle.focus();e.stopPropagation()}},true)
 function preview(){if(mode!==2)locate(selected||1,2);else ui()}
 $('lampsOn').onclick=()=>{labels.forEach((_,i)=>set(i,true));preview()}
 $('lampsOff').onclick=()=>{labels.forEach((_,i)=>set(i,false));preview()}
 $('lampNight').onclick=()=>{solar.fixed(0);night.value=1;preview()}
 $('lampDay').onclick=()=>{solar.fixed(0);night.value=0;preview()}
 for(const name of ['natural','golden','later','compareSun'])$(name).addEventListener('click',()=>{night.value=0},true)
 // 保留原始室外贴图的颜色，切换回日间时逐项恢复。
 const external=new Map()
 const moon=new T.Color(.042,.067,.132)
 outside.traverse(obj=>{
  const m=obj.material
  if(m&&m.color&&!external.has(m))external.set(m,m.color.clone())
 })
 sky.material.uniforms.roseNight=night
 sky.material.fragmentShader='uniform float roseNight;\n'+sky.material.fragmentShader
 sky.material.needsUpdate=true
 function sync(eye){
  if(sunTime)night.value=solar.read().night&&solar.read().live?1:0
  const dark=!!night.value
  sky.material.uniforms.eve.value=sunTime?solar.read().dusk:0
  external.forEach((color,m)=>{m.color.copy(color);if(dark)m.color.multiply(moon)})
  if(dark){
   for(const name of ['natural','golden','later'])pressed($(name),false)
   if(eye&&!sunTime){sun.intensity=0; $('hint').textContent='暖光夜景 · 模拟照明'}
  }
  const count=zones.reduce((n,b,i)=>{pressed(b,status(i));return n+status(i)},0)
  $('lampCount').textContent=count+' / '+labels.length+' 组已开'
  pressed($('lampsOn'),count===labels.length)
  pressed($('lampsOff'),!count)
  pressed($('lampNight'),dark)
  pressed($('lampDay'),!dark)
  toggle.toggleAttribute('data-night',dark&&eye)
  toggle.toggleAttribute('data-off',!count)
 }
 return {uniforms,sync,status}
})()
function syncLampUI(eye,high){roseLighting.sync(eye);sunUI.sync();syncWindows()}
function canGlint(eye){return eye&&!!roseLighting.status(0)}
function bindLamps(sh,id,m){
 Object.assign(sh.uniforms,roseLighting.uniforms,solar.uniforms)
 const sunCode=T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );',`getDirectionalLightInfo( directionalLight, directLight );
 #if UNROLLED_LOOP_INDEX == 0
 if(nearby>.5){
   float lowerEdge=4.*texture2D(sunHorizon,clamp(sitePos.xz/vec2(13.,15.),0.,1.)).r-.5;
   directLight.color*=smoothstep(lowerEdge-.083,lowerEdge+.083,sitePos.y);
 }
 #endif
 `)
 sh.fragmentShader='uniform sampler2D sunHorizon;uniform float nearby;\n'+sh.fragmentShader.replace('#include <lights_fragment_begin>',sunCode)
 sh.fragmentShader=`
 uniform vec4 roseA,roseB,roseC,roseD;
 uniform float roseNight;
 float contact(vec2 pt,vec2 centerPoint,vec2 hs,float spread){
   vec2 q=abs(pt-centerPoint)-hs;
   float d=length(max(q,0.))+min(max(q.x,q.y),0.);
   return (1.-smoothstep(-.65*spread,spread*1.1,d))*.56+(1.-smoothstep(-spread,spread*2.33,d))*.44;
 }
 float roseFalloff(vec3 p,vec3 n,vec3 source){
  vec3 d=source-p;
  float rr=dot(d,d);
  return (.26+.74*max(0.,dot(n,d)*inversesqrt(rr+.024)))/(1.+.69*rr);
 }
 `+sh.fragmentShader
}


let updatePreview=()=>{};
;(()=>{
 const views=[[1,2,"餐厅","v2/01.jpg?v=4"],[2,4,"主卧","v2/02.jpg?v=4"],[3,1,"客厅","v2/03.jpg?v=4"],[4,7,"电竞房","v2/04.jpg?v=4"],[5,4,"主卧北墙","v2/05.jpg?v=4"],[6,5,"衣帽间","v2/06.jpg?v=4"],[7,3,"厨房","v2/07.jpg?v=4"],[8,2,"餐厅吊灯","v2/08.jpg?v=4"],[9,4,"主卧床头墙","v2/09.jpg?v=4"],[10,2,"餐厅酒柜","v2/10.jpg?v=4"],[11,3,"厨房冰箱柜","v2/11.jpg?v=4"],[12,4,"主卧衣柜","v2/12.jpg?v=4"],[13,2,"岛台洗碗机预留位","v2/13.jpg?v=4"]]
 const dlg=$('renderGallery'),choices=$('renderView'),frame=$('renderFrame'),photo=$('renderPicture')
 let index=0,swipe=null,noClick=false
 views.forEach((row,i)=>choices.add(new Option(row[2],String(i))))
 function show(i){
  index=(i+views.length)%views.length
  const [num,room,title,src]=views[index]
  choices.value=String(index)
  frame.classList.remove('zoomed')
  frame.scrollTo(0,0)
  photo.alt=title+' · Blender Cycles 渲染示意'
  photo.src=src
  $('renderCount').textContent=String(index+1).padStart(2,'0')+' / '+String(views.length).padStart(2,'0')
 }
 function initialView(){
  let preferred=({2:12,14:10,15:11,16:13})[solo]
  if(preset){
   if(selected===4)preferred=({'北墙四头灯':5,'床头壁灯':9,'主卧衣柜':12})[preset]
   if(selected===2)preferred=preset==='岛台'?13:preset==='酒柜'?10:lampByTitle[preset]?8:0
   if(selected===3&&preset.includes('冰箱'))preferred=11
  }
  const precise=views.findIndex(v=>v[0]===preferred&&v[1]===selected)
  return precise>=0?precise:Math.max(0,views.findIndex(v=>v[1]===selected))
 } updatePreview=()=>{
 const [num,id,title,src]=views[initialView()]
 $('photoBox').hidden=!!solo||(selected!==0&&selected!==id)
 if(!$('photoBox').hidden){$('thumb').src=src;$('photoLabel').textContent=title+' · 渲染示意'}
 }
 for(const b of document.querySelectorAll('.showRenders'))b.onclick=()=>{
  keys.clear()
  show(initialView())
  dlg.showModal()
 }
 $('renderClose').onclick=()=>dlg.close()
 $('renderPrev').onclick=()=>show(index-1)
 $('renderNext').onclick=()=>show(index+1)
 choices.onchange=()=>{show(Number(choices.value));$('renderNext').focus({preventScroll:true})}
 dlg.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.target===choices||e.altKey||e.metaKey||e.ctrlKey)return
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   show(index+(e.key==='ArrowLeft'?-1:1))
  }
 })
 dlg.addEventListener('keyup',e=>e.stopPropagation())
 dlg.addEventListener('close',()=>{keys.clear();swipe=null;noClick=false;photo.removeAttribute('src')})
 dlg.addEventListener('click',e=>{
  if(e.target!==dlg)return
  const r=dlg.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()
 })
 frame.addEventListener('pointerdown',e=>{
  noClick=false
  swipe=e.isPrimary&&!frame.classList.contains('zoomed')?[e.clientX,e.clientY]:null
 })
 frame.addEventListener('pointercancel',()=>{swipe=null})
 frame.addEventListener('pointerup',e=>{
  if(!swipe)return
  const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1]
  swipe=null
  if(Math.abs(dx)>40&&Math.abs(dx)>1.35*Math.abs(dy)){noClick=true;show(index+(dx<0?1:-1))}
 })
 frame.addEventListener('click',e=>{
  if(noClick){noClick=false;return}
  const r=frame.getBoundingClientRect()
  if(frame.classList.toggle('zoomed')){
   frame.scrollTo(2*(e.clientX-r.left)-r.width/2,2*(e.clientY-r.top)-r.height/2)
  }else frame.scrollTo(0,0)
 })
})()
// Keep the Blender bake and original draw batches. Associate connected islands,
// including pulls and glazing, to the same leaf on both sides of the cut line.
const joinery=(()=>{
 const profiles=[],byMesh=new Map(),restBounds=new Map(),active=new Set(),moving=new Set()
 const axis={S:[1,0,0,1],E:[0,-1,1,0],W:[0,1,-1,0],N:[-1,0,0,-1]}
 const slide=d=>d.type==='slide',round=x=>Math.round(x*1000),Y=new T.Vector3(0,1,0)
 const host=$('inner'),tip=document.createElement('div')
 tip.id='motionNote';tip.hidden=true;tip.role='status';stage.append(tip)
 let tid,stamp=0
 function tell(t){
   tip.textContent=t;tip.hidden=false;clearTimeout(tid);tid=setTimeout(()=>tip.hidden=true,2250)
 }
 function add(c,i,d,j){
   const {id,dir,W,x,z}=c,[ux,uz,vx,vz]=axis[dir],{u,y,v,w,h,handle,style}=d
   let type=handle==='mid'||((id===1||id===2)&&h<.26)||d.inside?'slide':
     id===5&&style==='smoke'?'lift':handle==='left'||handle==='knobL'?'R':'L'
   if(id===13){if(j)return;type='L'}
   if(id===5&&style==='flat')type='LRLRLRR'[j-3]
   if(id===6&&!d.inside)type='LRLR'[j]
   if(id===9&&j===4)type='R'
   if(id===10)type='L'
   if(id===14&&style==='panel'&&round(w)===510)type=u>2.8?'R':'L'
   if(id===1&&type!=='slide')type='L'
   if(id===4&&i===3&&type!=='slide')type='R'
   if(id===7&&j===0)type='R'
   if(id===15&&j===0)return // kitchen corner closure
   if(!id&&((i===1&&j<2)||(i===0&&j===2)))return // behind the perpendicular base run
   const height=id===13?.812:h,tag=[id,i,j].join('-')
   const pin=type==='R'?u+w-.0015:u+.0015
   const outward=new T.Vector3(vx,0,vz),along=new T.Vector3(ux,0,uz)
   const point=(a,b,f)=>new T.Vector3(x+ux*(a-W/2)+vx*f,b,z+uz*(a-W/2)+vz*f)
   const origin=point(pin,y+height-.0015,v+.02),center=point(u+w/2,y+height/2,v+.01)
   const depth=d.inside?.366:id===1?.216:id===14?.266:id===16?.235:id===4&&i===2?.366:id===4&&i===3?.31:.416
   const travel=tag==='4-3-3'?.032:tag==='16-1-2'?.142:depth*.84+(d.inside?.099:id===14?.047:id===16?.02:0)
   const angle=({'0-0-0':59,'6-0-0':87,'4-1-9':76,'4-3-0':78,'4-0-0':81,'4-0-3':81,'4-1-8':81,'4-1-14':81,'15-0-1':78,'0-3-3':77,'0-4-3':79})[tag]|| (type==='lift'?85:89.5)
   const shift=handle==='left'&&type==='L'?w-.086:(handle==='right'||handle==='knobR')&&type==='R'?-(w-.086):0
   profiles.push({id,i,j,tag,dir,type,origin,center,along,outward,point,w,height,depth,travel,angle,u,y,v,shift,style,inside:!!d.inside,
      chunks:[],amount:0,target:0,last:0,axis:type==='lift'?along:Y,boxOrigin:new T.Vector3(x,0,z),W})
 }
 for(const [id,arr] of Object.entries(cabGroups))arr.forEach((c,i)=>{
   c.doors.forEach((d,j)=>add(c,i,d,j))
   if(+id===6||+id===9)for(let k=0;k<2;k++)add(c,i,{inside:true,u:+id===6?1.018:.068,w:+id===6?.764:.674,y:.07+.2*k,h:.196,v:+id===6?.478:.477,handle:'mid'},10+k)
 })
 // Demonstration stops from the model. Adjacent opposite-handed leaves
 // share a stile, so two pulls need room even when both doors are fully open.
 const swingStops={'9-0-1':82.8,'9-0-2':81,'6-0-1':86,'6-0-2':86}
 const sideHinged=d=>d.type==='L'||d.type==='R'
 for(const d of profiles)if(sideHinged(d)&&profiles.some(o=>o.id===d.id&&o.i===d.i&&sideHinged(o)&&
   d.type!==o.type&&Math.abs(d.origin.x-o.origin.x)<.005&&Math.abs(d.origin.z-o.origin.z)<.005&&
   o.y<d.y+d.height-.002&&o.y+o.height>d.y+.002))
   d.angle=Math.min(d.angle,swingStops[d.tag]??81.5)
 // Ease the end panel away from the hinged face and all three drawers.
 // Baked positions include 1.4 mm edge bevels. These are model tolerances.
 for(const o of shelves.cab16_caseL||[])if(o.name.endsWith('|lacquer')){
   const g=o.geometry,P=g.attributes.position.array
   for(let k=0;k<P.length;k+=3){
     if(P[k+2]<.5649||P[k+2]>.5831)continue
     if(Math.abs(P[k]-6.036)<.0016)P[k]+=.0205
     else if(Math.abs(P[k]-6.886)<.0016)P[k]-=.0205
   }
   g.computeBoundingBox();g.computeBoundingSphere()
 }
 function partition(obj,id,front){
   const mat=obj.name.split('|')[1],geo=obj.geometry,P=geo.attributes.position.array,I=geo.index.array
   let candidates=profiles.filter(d=>d.id===id&&(front?!d.inside:slide(d)&&(d.inside||mat==='leather')))
   if(!candidates.length)return
   const n=P.length/3,parent=new Int32Array(n),hash=new Map(),parts=new Map()
   function find(j){while(parent[j]!==j){parent[j]=parent[parent[j]];j=parent[j]}return j}
   for(let j=0,k=0;j<n;j++,k+=3){
     const key=Math.round(P[k]*1e6)+','+Math.round(P[k+1]*1e6)+','+Math.round(P[k+2]*1e6)
     let same=hash.get(key);if(same===undefined){hash.set(key,j);same=j}
     parent[j]=same
   }
   for(let k=0;k<I.length;k+=3){
     const a=find(I[k]);parent[find(I[k+1])]=a;parent[find(I[k+2])]=a
   }
   for(let j=0,k=0;j<n;j++,k+=3){
     let root=find(j),r=parts.get(root)
     if(!r){r={min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]};parts.set(root,r)}
     for(let t=0;t<3;t++){r.min[t]=Math.min(r.min[t],P[k+t]);r.max[t]=Math.max(r.max[t],P[k+t])}
   }
   const buckets=new Map(),lookup=new Uint16Array(n)
   for(const r of parts.values()){
     let [x,y,z]=r.min.map((a,k)=>(a+r.max[k])*.5)
     for(const d of candidates){
       const dx=x-d.boxOrigin.x,dz=z-d.boxOrigin.z
       const u=dx*d.along.x+dz*d.along.z+d.W/2,v=dx*d.outward.x+dz*d.outward.z
       if(u<d.u-.00001||u>d.u+d.w+.00001||y<d.y-.00001||y>d.y+d.height+.00001)continue
       if(front?(v<d.v-.001||v>d.v+.083):(v<d.v-d.depth-.0005||v>d.v+(d.inside?.035:.001)))continue
       if(d.inside){
         const extent=r.max.map((x,k)=>x-r.min[k])
         if(!['leather','brass','metal','lacquer','ashwood'].includes(mat)||extent[1]>.197)continue
         if(mat!=='leather'&&v<d.v)continue
       }
       if(!buckets.has(d))buckets.set(d,{owner:profiles.indexOf(d)+1,d,list:[]})
       r.group=buckets.get(d);break
     }
   }
   for(let j=0;j<n;j++){
     let b=parts.get(find(j)).group
     if(!b)continue
     b.list.push(j);lookup[j]=b.owner
     if(!front&&mat==='leather'&&(id===14||id===16)){
       // Extend the lining to meet the back face of the pulled drawer.
       const d=b.d,local=(P[3*j]-d.boxOrigin.x)*d.outward.x+(P[3*j+2]-d.boxOrigin.z)*d.outward.z
       // Keep the back of the upper island drawer 8 mm clear of the bowl.
       if(d.tag==='16-1-2'&&local<d.v-.216){
         P[3*j]+=d.outward.x*.085;P[3*j+2]+=d.outward.z*.085
       }
       if(local>d.v-.057){
         const reach=id===14?.048:.0198
         P[3*j]+=d.outward.x*reach;P[3*j+2]+=d.outward.z*reach
       }
     }
     if(b.d.shift&&mat==='brass'){
       P[3*j]+=b.d.along.x*b.d.shift;P[3*j+2]+=b.d.along.z*b.d.shift
     }
   }
   if(buckets.size){
     byMesh.set(obj,lookup);geo.computeBoundingBox();geo.computeBoundingSphere();restBounds.set(obj,geo.boundingBox.clone())
     for(let b of buckets.values())b.d.chunks.push({obj,indices:new Uint32Array(b.list),original:null})
   }
 }
 for(const [key,meshes] of Object.entries(shelves)){
   const m=key.match(/^cab(\d+)_(case|door)[HL]$/)
   if(!m)continue
   for(const o of meshes){
     if(m[2]==='case'&&!o.name.endsWith('|leather')&&!['6','9'].includes(m[1]))continue
     partition(o,+m[1],m[2]==='door')
   }
 }
 // Compute each pose from the immutable closed state, never from the previous frame.
 const turn=new T.Quaternion(),pos=new T.Vector3(),normal=new T.Vector3(),offset=new T.Vector3()
 function pose(d,t,changed){
   d.amount=t
   if(slide(d)){turn.identity();offset.copy(d.outward).multiplyScalar(d.travel*t)}
   else{
     turn.setFromAxisAngle(d.axis,(d.type==='R'?1:-1)*t*d.angle*Math.PI/180)
     offset.copy(d.origin).applyQuaternion(turn).negate().add(d.origin)
   }
   for(const c of d.chunks){
     const geo=c.obj.geometry,a=geo.attributes,P=a.position.array,N=a.normal.array
     if(!c.original){
       c.original=new Float32Array(c.indices.length*6)
       let k=0
       for(const ix of c.indices){
         const j=ix*3
         for(let t=0;t<3;t++){c.original[k+t]=P[j+t];c.original[k+3+t]=N[j+t]}k+=6
       }
     }
     let k=0
     for(const ix of c.indices){
       pos.fromArray(c.original,k).applyQuaternion(turn).add(offset).toArray(P,ix*3)
       normal.fromArray(c.original,k+3).applyQuaternion(turn).toArray(N,ix*3);k+=6
     }
     // Merge pending changes, including those made while off camera.
     if(a.position.addUpdateRange&&a.position.updateRanges){
       const first=c.indices[0]*3,last=(c.indices[c.indices.length-1]+1)*3
       for(const attr of [a.position,a.normal]){
         const r=attr.updateRanges[0]
         if(r){
           const end=Math.max(last,r.start+r.count)
           r.start=Math.min(first,r.start);r.count=end-r.start
         }else attr.addUpdateRange(first,last-first)
       }
     }
     changed.add(geo)
     if(!t)c.original=null
   }
 }
 function animate(now){
   if(!moving.size)return
   const changed=new Set()
   for(const d of moving){
     const u=Math.min(1,Math.max(0,(now-d.start)/d.duration)),smooth=u*u*(3-2*u)
     pose(d,u>=1?d.target:d.from+(d.target-d.from)*smooth,changed)
     if(u>=1){moving.delete(d);if(!d.target)active.delete(d)}
   }
   for(const g of changed){
     g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()
   }
   renderer.shadowMap.needsUpdate=true
   if(moving.size)request()
 }
 const viewKey=()=>[mode,solo,selected,preset].join('|')
 function inScope(d){return solo?solo===d.id:!selected||d.lastView===viewKey()||selected===(d.id?unitData[d.id][0]:3)}
 function available(d){return d.chunks.some(c=>c.obj.visible)}
 function opened(){return [...active].filter(d=>d.target&&inScope(d)).sort((a,b)=>b.last-a.last)}
 function refresh(){
   if(!solo)for(const d of active)if(d.tag==='15-0-4'&&d.target){d.target=0;d.from=d.amount;d.duration=1;d.start=performance.now();moving.add(d)}
   const open=opened()
   host.textContent=open.some(d=>d.inside)?'推回内抽':open.length>1?'全部关上':open.length?(slide(open[0])?'推回抽屉':'关柜门'):'开柜门'
   host.setAttribute('aria-label',host.textContent)
   host.title=open.length?'关闭当前空间已开启的柜门和抽屉':'自动打开一扇。直接点门板或抽屉也可单独开关'
   pressed(host,!!open.length)
 }
 function outsidePair(d){return !d.inside&&((d.id===6&&(d.j===2||d.j===3))||(d.id===9&&(d.j===0||d.j===1)))}
 // Only pairs with intersecting swept volumes, including partial swings.
 // Compare in both directions, and hold the interlock until fully shut.
 const interlocks=new Map()
 function lock(a,...others){
   for(const b of others){
     for(const [x,y] of [[a,b],[b,a]]){
       if(!interlocks.has(x))interlocks.set(x,new Set())
       interlocks.get(x).add(y)
     }
   }
 }
 lock('0-0-1','0-1-2')
 lock('0-4-3','15-0-1')
 lock('16-0-0','14-0-15')
 lock('16-0-1','14-0-14')
 lock('16-0-2','14-0-9','14-0-11','14-0-12','14-0-14')
 function clashes(d){
   for(const o of active){
     if(interlocks.get(d.tag)?.has(o.tag)&&(!solo||o.id===d.id))return true
     if(o===d||o.id!==d.id||o.y>=d.y+d.height-.002||o.y+o.height<=d.y+.002)continue
     if(d.id===4&&d.i!==o.i){
       const a=d.i<o.i?d:o,b=d.i<o.i?o:d
       if(a.i===0&&[0,3].includes(a.j)&&b.i===1&&[8,11,12,14].includes(b.j))return true
       if(a.i===1&&[9,10].includes(a.j)&&b.i===2&&b.j===2)return true
       if(a.i===2&&a.j===0&&b.i===3)return true
     }

   }
   return false
 }
 function toggle(d){
   if(!d||!d.chunks.length)return
   if(!d.target&&d.tag==='4-1-1'){tell('此处与窗边桌相接，抽面行程待核');return}
   if(!d.target&&!solo&&d.tag==='15-0-4'){tell('转角净空待核，请在「单柜」查看');return}
   if(!d.target&&clashes(d)){tell('请先关好旁边或对面的门和抽屉');return}
   // A hidden conflicting leaf must be back in its case on leaving solo.
   if(solo&&!d.target)for(const o of active)if(o.id!==d.id&&interlocks.get(d.tag)?.has(o.tag)){
     o.target=0;o.from=o.amount;o.duration=1;o.start=performance.now()-10;moving.add(o)
   }
   d.lastView=viewKey()
   if(d.inside&&!d.target&&profiles.some(p=>p.id===d.id&&outsidePair(p)&&(!p.target||p.amount<.999))){
     tell('先打开抽屉前的两扇柜门');return
   }
   if(d.target&&outsidePair(d)&&[...active].some(p=>p.id===d.id&&p.inside&&(p.target||p.amount>.001))){
     tell('请先推回里面的抽屉');return
   }
   d.from=d.amount;d.target=1-d.target;d.start=performance.now();d.last=++stamp
   const ms=slide(d)?430:d.type==='lift'?665:565
   d.duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.max(100,ms*Math.abs(d.target-d.from))
   active.add(d);moving.add(d);tip.hidden=true;refresh();request()
 }
 const ray=new T.Raycaster(),ndc=new T.Vector2()
 function pick(x,y){
   if(!cam)return
   ray.setFromCamera(ndc.set(x,y),cam)
   const meshes=[]
   for(const [key,arr] of Object.entries(shelves)){
     if(key.startsWith('light_'))continue
     for(const obj of arr){
       if(!obj.visible||obj.material===mats.shadow||obj.material===mats.glazing||obj.material===mats.clearDoor)continue
       meshes.push(obj)
     }
   }
   const front=ray.intersectObjects(meshes,false)[0]
   return front&&profiles[byMesh.get(front.object)?.[front.face.a]-1]
 }
 function command(){
   const o=opened()
   if(o.length){
     const inside=o.filter(d=>d.inside)
     for(const d of (inside.length?inside:o))toggle(d)
     if(inside.length)tell('已推回内抽，可再点关门')
     return
   }
   let items=profiles.filter(d=>!d.inside&&inScope(d))
   if(!solo&&mode!==2){
     const n=(!selected?5:byRoom[selected])||5
     enterCab(n);items=profiles.filter(d=>d.id===n&&!d.inside)
     return requestAnimationFrame(()=>{if(solo===n)command()})
   }
   const sample=[]
   for(const d of items){
     if(!available(d)||d.tag==='4-1-1'||!solo&&d.tag==='15-0-4'||clashes(d))continue
     const toEye=cam.position.clone().sub(d.center)
     if(toEye.dot(d.outward)<.002)continue
     const q=d.center.clone().project(cam)
     if(Math.abs(q.x)>1||Math.abs(q.y)>1||q.z>1||q.z< -1)continue
     sample.push({d,q,cost:q.x*q.x+q.y*q.y*.6+(slide(d)?.04:0)})
   }
   sample.sort((a,b)=>a.cost-b.cost)
   for(const {d,q} of sample.slice(0,9))if(pick(q.x,q.y)===d)return toggle(d)
   tell('转向柜门后点按，或用「单柜」查看')
 }
 host.onclick=command
 let tap=null
 canvas.addEventListener('pointerdown',e=>{
   tap=e.isPrimary&&e.button===0&&touch.size===1?{id:e.pointerId,x:e.clientX,y:e.clientY}:null
 })
 canvas.addEventListener('pointermove',e=>{
   if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>(e.pointerType==='mouse'?4:8))tap=null
 })
 canvas.addEventListener('pointercancel',()=>tap=null)
 canvas.addEventListener('pointerup',e=>{
   if(!tap||tap.id!==e.pointerId)return
   const t=tap;tap=null
   if(Math.hypot(e.clientX-t.x,e.clientY-t.y)>8)return
   const rect=canvas.getBoundingClientRect()
   const d=pick((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2)
   if(d)toggle(d)
 })
 function blocks(x,z){
   for(const d of active){
     if(d.y>1.65||d.amount<.05)continue
     const dx=x-d.origin.x,dz=z-d.origin.z
     let f=dx*d.outward.x+dz*d.outward.z,u=dx*d.along.x+dz*d.along.z
     if(d.type==='lift'){
       const a=d.angle*d.amount*Math.PI/180, clearance=d.height-(d.origin.y-1.67)/Math.cos(a)
       if(clearance>0&&u>-.08&&u<d.w+.08&&f>-.06&&f<d.height*Math.sin(a)+.08)return true
       continue
     }
     if(slide(d)){if(Math.abs(u-d.w*.5)<d.w*.5+.08&&f>=-.07&&f<d.travel*d.amount+.08)return true}
     else{
       if(d.type==='R')u=-u
       const a=d.angle*Math.PI/180*d.amount
       const c=Math.cos(a),s=Math.sin(a),h=u*c+f*s
       if(h>-.06&&h<d.w+.07&&Math.abs(f*c-u*s)<.08)return true
     }
   }
   return false
 }
 return {animate,refresh,blocks,restBounds,profiles,pick,active,moving,toggle,byMesh}
})()

try{
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:false});renderer.outputColorSpace=T.SRGBColorSpace
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.7,Math.sqrt(3100000/Math.max(1,stage.clientWidth*stage.clientHeight))));renderer.setSize(stage.clientWidth,stage.clientHeight,false);request()}
 new ResizeObserver(resize).observe(stage);resize()
}catch(err){$('fallback').hidden=false;console.error(err)}
locate(0)
 window.finishTour()
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('fallback').hidden=false})
 canvas.addEventListener('webglcontextrestored',()=>{$('fallback').hidden=true;request()})




