import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const $ = s => document.querySelector(s);
const worldCanvas = $('#world');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#a7dcd5');
scene.fog = new THREE.Fog('#a7dcd5', 32, 105);
const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, .1, 150);
const renderer = new THREE.WebGLRenderer({canvas: worldCanvas, antialias: true, powerPreference: 'low-power'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65)); renderer.setSize(innerWidth, innerHeight, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
scene.add(new THREE.HemisphereLight('#e7ffed', '#66826a', 2.0));
const sun = new THREE.DirectionalLight('#fff1cf', 3.2); sun.position.set(-18, 30, 14); sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024); sun.shadow.camera.left=-38; sun.shadow.camera.right=38; sun.shadow.camera.top=38; sun.shadow.camera.bottom=-38; sun.shadow.bias=-.0003; scene.add(sun);
const mat = (color, roughness=.86) => new THREE.MeshStandardMaterial({color, roughness});
const mats = {grass:mat('#79b86c'), grass2:mat('#8bc878'), darkGrass:mat('#619f61'), dirt:mat('#c4a878'), wood:mat('#9f6340'), cream:mat('#fff0cb'), leaf:mat('#438b61'), leaf2:mat('#77aa55'), stone:mat('#82918a'), roof:mat('#d88357'), white:mat('#fffaf0'), black:mat('#263b35')};
const ground = new THREE.Mesh(new THREE.PlaneGeometry(240,240), mats.grass); ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
// Soft rolling meadow mounds shape the far horizon without expensive terrain tessellation.
for(let i=0;i<18;i++){const a=i/18*Math.PI*2, r=58+(i%3)*7; const hill=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),mat(i%2?'#80bd75':'#93c980')); hill.position.set(Math.cos(a)*r,-2.8,Math.sin(a)*r); hill.scale.set(21+(i%4)*4,7+(i%3)*2,13+(i%4)*3); hill.receiveShadow=true;scene.add(hill)}
// A winding dirt lane and village clearing.
const road=new THREE.Mesh(new THREE.PlaneGeometry(9,115),mats.dirt); road.rotation.x=-Math.PI/2; road.rotation.z=.14; road.position.set(4,.015,-10);road.receiveShadow=true;scene.add(road);
const clearing=new THREE.Mesh(new THREE.CircleGeometry(13,40),mat('#91c77a')); clearing.rotation.x=-Math.PI/2; clearing.position.set(0,.025,0); clearing.receiveShadow=true;scene.add(clearing);
// scattered meadow tufts and flowers, instanced to keep the tablet draw calls low
const tuftGeo=new THREE.ConeGeometry(.075,.38,4); const tuftMat=mat('#4b9b5b'); const tufts=new THREE.InstancedMesh(tuftGeo,tuftMat,360); const dummy=new THREE.Object3D();
for(let i=0;i<360;i++){let x=(Math.random()-.5)*100,z=(Math.random()-.5)*100;if(Math.hypot(x,z)<13) x+=18;dummy.position.set(x,.16,z);dummy.rotation.set(0,Math.random()*6,Math.random()*.18);dummy.scale.setScalar(.55+Math.random()*.9);dummy.updateMatrix();tufts.setMatrixAt(i,dummy.matrix)}scene.add(tufts);
const flowers=new THREE.InstancedMesh(new THREE.SphereGeometry(.11,6,5),mat('#ffe78b'),90);
for(let i=0;i<90;i++){let x=(Math.random()-.5)*84,z=(Math.random()-.5)*84;if(Math.hypot(x,z)<12)x+=17;dummy.position.set(x,.37,z);dummy.scale.set(1,1.1,1);dummy.updateMatrix();flowers.setMatrixAt(i,dummy.matrix)}scene.add(flowers);
function addMesh(parent,geo,material,pos,scale,cast=true){const m=new THREE.Mesh(geo,material);m.position.set(...pos);if(scale)m.scale.set(...scale);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m}
// Tiny storybook cottages make the open world feel lived-in.
function cottage(x,z,rot=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);addMesh(g,new THREE.BoxGeometry(4.5,3.2,3.8),mat('#f2d6a5'),[0,1.6,0],[1,1,1]);const roof=addMesh(g,new THREE.ConeGeometry(3.35,2.1,4),mats.roof,[0,4.1,0],[1,1,.91]);roof.rotation.y=Math.PI/4;const door=addMesh(g,new THREE.BoxGeometry(.85,1.7,.12),mat('#79543b'),[0,.85,1.96]);const winmat=mat('#8bc9c2');for(const wx of [-1.35,1.35]){addMesh(g,new THREE.BoxGeometry(.67,.75,.12),winmat,[wx,1.95,1.96]);addMesh(g,new THREE.BoxGeometry(.82,.12,.17),mats.wood,[wx,1.95,2.04],null,false);addMesh(g,new THREE.BoxGeometry(.1,.82,.16),mats.wood,[wx,1.95,2.04],null,false)}return g}
cottage(-11,-12,.4);cottage(13,-18,-.2);cottage(-20,5,.9);cottage(23,8,-.4);
function tree(x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);scene.add(g);addMesh(g,new THREE.CylinderGeometry(.28,.42,2.4,7),mats.wood,[0,1.2,0]);addMesh(g,new THREE.IcosahedronGeometry(1.7,1),mats.leaf,[0,3.1,0],[1,1.18,.92]);addMesh(g,new THREE.IcosahedronGeometry(1.2,1),mats.leaf2,[-.65,3.45,.2],[.86,.8,.82]);return g}
for(const p of [[-18,-20,1.2],[18,-29,1.5],[-28,-7,1.5],[30,-12,1.3],[-32,17,1.7],[29,23,1.4],[-8,31,1.1],[12,35,1.4],[37,1,1.8],[-39,-1,1.5],[-28,29,1.2],[4,-34,1.6]])tree(...p);
// Fence rails, rocks and a little pond add landmarks around the play space.
for(let i=0;i<18;i++){let x=-14+i*1.65; if(Math.abs(x)<12)continue;for(let z of [-8,-10])addMesh(scene,new THREE.BoxGeometry(.16,.85,.16),mats.wood,[x,.42,z]);addMesh(scene,new THREE.BoxGeometry(1.75,.13,.13),mats.cream,[x+.75,.6,-9]);}
const pond=new THREE.Mesh(new THREE.CircleGeometry(4.5,32),new THREE.MeshStandardMaterial({color:'#78c9c4',roughness:.22,metalness:.08}));pond.rotation.x=-Math.PI/2;pond.position.set(17,.04,17);scene.add(pond);
for(let i=0;i<24;i++){let a=i/24*Math.PI*2;const rock=addMesh(scene,new THREE.DodecahedronGeometry(.65,0),mats.stone,[17+Math.cos(a)*4.7,.35,17+Math.sin(a)*4.7],[1,.65,1]);rock.rotation.set(Math.random(),Math.random(),Math.random())}
// Character creator: same expressive goat builder is used for the hero and preview.
const coats=[{name:'Honey crunch',hex:'#c68a52'},{name:'Cloud puff',hex:'#f5e9cf'},{name:'Midnight snack',hex:'#4d5650'},{name:'Strawberry',hex:'#d98d83'},{name:'Mint chip',hex:'#9abf9b'}];
const hornStyles=['Classic','Curly','Tiny'];const gears=['None','Flower','Crown','Scarf'];
const config={name:'Pickles',coat:0,horns:0,gear:0};
const coatMat=coats.map(c=>mat(c.hex)); const hornMats=[mat('#e8d5a6'),mat('#e9c58f'),mat('#e8d5a6')];
function makeGoat(){const root=new THREE.Group(), body=new THREE.Group();root.add(body);const coat=coatMat[config.coat];
 addMesh(body,new THREE.SphereGeometry(.78,18,14),coat,[0,1.05,0],[1.22,.84,.83]);
 addMesh(body,new THREE.SphereGeometry(.56,16,14),coat,[.45,1.38,.05],[.86,.92,.78]);
 // head points forward along +X; camera/game direction is handled by yaw.
 const head=new THREE.Group();head.position.set(.84,1.72,0);body.add(head);
 addMesh(head,new THREE.SphereGeometry(.49,18,15),coat,[.1,0,0],[.9,1,.83]);
 addMesh(head,new THREE.SphereGeometry(.26,14,12),mat('#e8b99c'),[.48,-.14,0],[.85,.56,.73]);
 addMesh(head,new THREE.SphereGeometry(.075,10,8),mat('#543d38'),[.68,-.08,0],[1,.72,.68]);
 for(const side of [-1,1]){addMesh(head,new THREE.SphereGeometry(.08,10,8),mat('#fff9e9'),[.26,.15,side*.35],[1,1,.65]);addMesh(head,new THREE.SphereGeometry(.045,8,7),mats.black,[.3,.15,side*.405],[1,1,.65]);const ear=addMesh(head,new THREE.ConeGeometry(.17,.55,7),coat,[-.13,.24,side*.49],[.72,1.35,.72]);ear.rotation.z=-.42;ear.rotation.x=side*.18;
 const h=addMesh(head,new THREE.ConeGeometry(.12,.55,8),hornMats[config.horns],[.02,.52,side*.25],[.8,1, .8]);h.rotation.z=-.28;if(config.horns===1){h.rotation.z=-.9;h.scale.set(.65,1.25,.65)}if(config.horns===2){h.scale.set(.65,.58,.65);h.rotation.z=-.25}}
 // tiny smile and fluffy crown
 const smile=addMesh(head,new THREE.TorusGeometry(.105,.018,5,12,Math.PI),mat('#865d4c'),[.55,-.29,0],[1,.6,1]);smile.rotation.z=Math.PI;
 for(let i=0;i<5;i++){const puff=addMesh(body,new THREE.SphereGeometry(.23,9,7),coat,[-.52+i*.23,1.63,0],[1,.75,.85])}
 const legs=[];for(const x of [-.48,.57])for(const z of [-.48,.48]){const leg=new THREE.Group();leg.position.set(x,.68,z);body.add(leg);addMesh(leg,new THREE.CylinderGeometry(.105,.13,.65,8),coat,[0,-.22,0]);addMesh(leg,new THREE.SphereGeometry(.16,9,7),mat('#55463a'),[.04,-.52,0],[1,.55,1]);legs.push(leg)}
 const tail=addMesh(body,new THREE.ConeGeometry(.12,.38,7),coat,[-.86,1.38,0],[.8,1.4,.8]);tail.rotation.z=-1.05;
 const gearGroup=new THREE.Group();head.add(gearGroup);
 if(config.gear===1){const stem=addMesh(gearGroup,new THREE.CylinderGeometry(.025,.025,.32,6),mat('#509359'),[-.02,.57,0]);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;addMesh(gearGroup,new THREE.SphereGeometry(.09,8,6),mat(['#ef7f87','#f5c55e','#ed9caa','#f1dc71','#ed8b88'][i]),[-.02+Math.cos(a)*.1,.74,Math.sin(a)*.1],[1,.75,1])}}
 if(config.gear===2){const crown=addMesh(gearGroup,new THREE.CylinderGeometry(.22,.25,.16,7),mat('#edc84e'),[-.02,.6,0]);for(let i=0;i<3;i++)addMesh(gearGroup,new THREE.ConeGeometry(.07,.19,5),mat('#edc84e'),[-.15+i*.13,.76,0])}
 if(config.gear===3){const scarf=addMesh(body,new THREE.TorusGeometry(.48,.12,7,18),mat('#e66b5b'),[.48,1.45,0],[1,.75,1]);scarf.rotation.y=Math.PI/2;addMesh(body,new THREE.BoxGeometry(.18,.48,.13),mat('#e66b5b'),[.16,1.27,.55],[1,1,1])}
 return {root,body,head,legs,tail,coat};}
let goat=makeGoat();scene.add(goat.root);

// A small, readable playground of destructible props and glowing chaos pickups.
const targets=[]; const pickups=[]; const targetPalette=['#e78a58','#d7b664','#8dba74','#d58189'];
function makeTarget(x,z,i){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.random()*6.2;scene.add(g);let type=i%4;
 if(type===0){addMesh(g,new THREE.BoxGeometry(1.05,1.05,1.05),mat(targetPalette[i%4]),[0,.55,0]);for(let k=-1;k<=1;k+=2){const bar=addMesh(g,new THREE.BoxGeometry(1.1,.09,.09),mats.cream,[0,.55,k*.32]);bar.rotation.y=Math.PI/4}}
 if(type===1){addMesh(g,new THREE.CylinderGeometry(.48,.53,1.2,10),mat('#c67d43'),[0,.62,0]);addMesh(g,new THREE.CylinderGeometry(.51,.51,.08,10),mat('#e9c27a'),[0,1.18,0]);addMesh(g,new THREE.CylinderGeometry(.51,.51,.08,10),mat('#e9c27a'),[0,.08,0])}
 if(type===2){addMesh(g,new THREE.SphereGeometry(.65,9,7),mat('#b4c3a3'),[0,.58,0],[1,.85,1]);addMesh(g,new THREE.SphereGeometry(.2,8,6),mat('#d1d8c4'),[.3,.7,.33])}
 if(type===3){addMesh(g,new THREE.CylinderGeometry(.12,.12,1.55,7),mats.wood,[0,.78,0]);for(let k=-1;k<=1;k++)addMesh(g,new THREE.SphereGeometry(.22,8,6),mat(['#ffe27c','#ff9c8b','#e4a5d6'][(i+k+6)%3]),[k*.25,1.4,0],[1,.82,1])}
 targets.push({group:g,type,alive:true,x,z});}
for(let i=0;i<34;i++){let x,z;do{x=(Math.random()-.5)*42;z=(Math.random()-.5)*42}while(Math.hypot(x,z)<4.5);makeTarget(x,z,i)}
const pickupGeo=new THREE.OctahedronGeometry(.28,0), pickupMat=new THREE.MeshStandardMaterial({color:'#fff29a',emissive:'#d6a839',emissiveIntensity:1.5,roughness:.25});
for(let i=0;i<20;i++){let x,z;do{x=(Math.random()-.5)*46;z=(Math.random()-.5)*46}while(Math.hypot(x,z)<4);const orb=new THREE.Mesh(pickupGeo,pickupMat);orb.position.set(x,.85+Math.random()*.2,z);orb.castShadow=true;scene.add(orb);pickups.push({mesh:orb,x,z,phase:Math.random()*6})}

const previewRenderer=new THREE.WebGLRenderer({canvas:$('#preview'),alpha:true,antialias:true,powerPreference:'low-power'});
previewRenderer.setPixelRatio(Math.min(devicePixelRatio,1.3));previewRenderer.outputColorSpace=THREE.SRGBColorSpace;previewRenderer.toneMapping=THREE.ACESFilmicToneMapping;previewRenderer.toneMappingExposure=1.12;
const previewScene=new THREE.Scene();previewScene.add(new THREE.HemisphereLight('#f1fff0','#718568',2.3));const pSun=new THREE.DirectionalLight('#fff0ce',3);pSun.position.set(-3,7,5);previewScene.add(pSun);
const previewCamera=new THREE.PerspectiveCamera(33,1,.1,30);previewCamera.position.set(2.8,3.4,8.5);previewCamera.lookAt(0,1.15,0);
const previewGround=new THREE.Mesh(new THREE.CircleGeometry(2.5,32),mat('#a8cb95'));previewGround.rotation.x=-Math.PI/2;previewGround.position.y=.02;previewScene.add(previewGround);
let previewGoat=makeGoat();previewGoat.root.scale.setScalar(.78);previewScene.add(previewGoat.root);previewGoat.root.position.y=.06;
function syncPreview(){const b=$('#preview').getBoundingClientRect();previewRenderer.setSize(Math.max(1,b.width),Math.max(1,b.height),false);previewCamera.aspect=b.width/Math.max(1,b.height);previewCamera.updateProjectionMatrix()}

let score=0, smashed=0, active=false, paused=false, soundOn=true, gameTime=0, toastTimer=0, actionTimer=0, tongueTimer=0, jumpV=0, jumping=false, totalSmashes=0;
const input={x:0,z:0};const keys=new Set();let lastTime=performance.now();
function showToast(text){const el=$('#toast');el.textContent=text;el.classList.add('show');toastTimer=1.45}
function showChaos(){const el=$('#center-message');el.classList.add('show');setTimeout(()=>el.classList.remove('show'),750)}
let audioCtx;function beep(freq=360,duration=.09){if(!soundOn)return;try{audioCtx??=new AudioContext();const o=audioCtx.createOscillator(),gain=audioCtx.createGain();o.type='triangle';o.frequency.setValueAtTime(freq,audioCtx.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(90,freq*.55),audioCtx.currentTime+duration);gain.gain.setValueAtTime(.065,audioCtx.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(gain);gain.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration)}catch{}}
function refreshHud(){$('#score').textContent=String(score).padStart(4,'0');$('#quest-count').textContent=`${Math.min(smashed,5)} / 5`;$('#quest-fill').style.width=`${Math.min(smashed,5)*20}%`;$('#quest-text').textContent=smashed>=5?'Valley legend! Keep going':'Smash 5 things'}
function spawnTarget(x,z){makeTarget(x,z,Math.floor(Math.random()*4))}
function smash(target,bonus=0){if(!target.alive)return;target.alive=false;scene.remove(target.group);smashed++;totalSmashes++;score+=100+bonus;refreshHud();showToast(['NICE BONK!','CHAOS +100','SMASHED IT!','WILDLY UNNECESSARY'][Math.floor(Math.random()*4)]);showChaos();beep(260+Math.random()*220,.16);setTimeout(()=>{if(active&&!paused){const a=Math.random()*6.28,r=7+Math.random()*18;spawnTarget(goat.root.position.x+Math.cos(a)*r,goat.root.position.z+Math.sin(a)*r)}},2100)}
function doAction(kind){if(!active||paused)return;if(kind==='jump'){if(!jumping){jumpV=7.8;jumping=true;beep(420,.08)}return}
 const p=goat.root.position;let nearest=null,dist=kind==='bash'?3.25:5.2;
 for(const t of targets){if(!t.alive)continue;const d=Math.hypot(t.x-p.x,t.z-p.z);if(d<dist){dist=d;nearest=t}}
 if(kind==='bash'){actionTimer=.42;if(nearest){smash(nearest,Math.max(0,Math.floor((3.3-dist)*25)));for(const t of targets){if(t.alive&&t!==nearest&&Math.hypot(t.x-p.x,t.z-p.z)<2.05)smash(t,0)}}else showToast('A VERY POWERFUL MISS');goat.head.rotation.z=-.42;setTimeout(()=>goat.head.rotation.z=0,210)}
 if(kind==='lick'){tongueTimer=.55;beep(620,.11);if(nearest){if(dist<3.1){smash(nearest,30)}else{const dx=p.x-nearest.x,dz=p.z-nearest.z;nearest.x+=dx*.25;nearest.z+=dz*.25;nearest.group.position.set(nearest.x,0,nearest.z);showToast('GOT A TASTE!')}}else showToast('NOM NOM?');}
}
function collectPickups(){const p=goat.root.position;for(const o of pickups){if(!o.mesh.visible)continue;if(Math.hypot(o.x-p.x,o.z-p.z)<1.15){o.mesh.visible=false;score+=50;refreshHud();showToast('SHINY! +50');beep(780,.15);setTimeout(()=>{if(active){const a=Math.random()*6.28,r=10+Math.random()*20;o.x=Math.cos(a)*r;o.z=Math.sin(a)*r;o.mesh.position.set(o.x,.88,o.z);o.mesh.visible=true}},5000)}}}

// Creator options are real-time: changing a swatch rebuilds both goat views.
function rebuildGoats(){scene.remove(goat.root);goat=makeGoat();scene.add(goat.root);previewScene.remove(previewGoat.root);previewGoat=makeGoat();previewGoat.root.scale.setScalar(.78);previewScene.add(previewGoat.root)}
function makeChoices(){const coatBox=$('#coat-options');coats.forEach((c,i)=>{const b=document.createElement('button');b.className='swatch'+(config.coat===i?' active':'');b.title=c.name;b.style.background=c.hex;b.onclick=()=>{config.coat=i;$('#coat-name').textContent=c.name;coatBox.querySelectorAll('.swatch').forEach((e,n)=>e.classList.toggle('active',n===i));rebuildGoats()};coatBox.append(b)});
 const buildPills=(id,arr,selected,label,onPick)=>{const box=$(id);arr.forEach((v,i)=>{const b=document.createElement('button');b.className='option-pill'+(i===selected?' active':'');b.textContent=v;b.onclick=()=>{onPick(i);$(label).textContent=v;box.querySelectorAll('.option-pill').forEach((e,n)=>e.classList.toggle('active',n===i));rebuildGoats()};box.append(b)})};
 buildPills('#horn-options',hornStyles,config.horns,'#horn-name',i=>config.horns=i);buildPills('#gear-options',gears,config.gear,'#gear-name',i=>config.gear=i);
}
makeChoices();
$('#play-btn').addEventListener('click',()=>{config.name=$('#goat-name').value.trim()||'Pickles';$('#creator-screen').classList.add('hidden');$('#pause-screen').classList.add('hidden');active=true;paused=false;$('#pause-btn').textContent='Ⅱ';showToast(`GO GET 'EM, ${config.name.toUpperCase()}!`);beep(500,.12)});
function togglePause(){if(!active)return;paused=!paused;$('#pause-screen').classList.toggle('hidden',!paused);$('#pause-btn').textContent=paused?'▶':'Ⅱ'}
$('#pause-btn').addEventListener('click',togglePause);$('#resume-btn').addEventListener('click',togglePause);
$('#customize-btn').addEventListener('click',()=>{$('#pause-screen').classList.add('hidden');$('#creator-screen').classList.remove('hidden');active=false});
$('#again-btn').addEventListener('click',()=>{$('#end-screen').classList.add('hidden');$('#creator-screen').classList.remove('hidden');active=false});
$('#sound-btn').addEventListener('click',e=>{soundOn=!soundOn;e.currentTarget.textContent=soundOn?'♫':'×';if(soundOn)beep(560,.1)});
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();keys.add(e.key.toLowerCase());if(e.repeat)return;if(e.key===' '||e.key==='Spacebar')doAction('jump');if(e.key.toLowerCase()==='e')doAction('lick');if(e.key.toLowerCase()==='f')doAction('bash');if(e.key==='Escape')togglePause()},{passive:false});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
// Floating virtual stick supports mouse testing and touch without blocking the action buttons.
const zone=$('#stick-zone'),knob=$('#stick-knob');let stickId=null,stickCenter=null;
zone.addEventListener('pointerdown',e=>{e.preventDefault();stickId=e.pointerId;zone.setPointerCapture(stickId);const r=zone.getBoundingClientRect();stickCenter={x:r.left+r.width/2,y:r.top+r.height/2};moveStick(e)});
zone.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});
function moveStick(e){if(!stickCenter)return;const dx=e.clientX-stickCenter.x,dy=e.clientY-stickCenter.y,len=Math.hypot(dx,dy),max=39,mul=Math.min(1,max/(len||1));const x=dx*mul,y=dy*mul;knob.style.transform=`translate(${x}px,${y}px)`;input.x=x/max;input.z=y/max}
function releaseStick(){stickId=null;stickCenter=null;input.x=0;input.z=0;knob.style.transform='translate(0,0)'}
zone.addEventListener('pointerup',releaseStick);zone.addEventListener('pointercancel',releaseStick);
document.querySelectorAll('.action-btn').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();doAction(b.dataset.action)})});

function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight,false);syncPreview()}
window.addEventListener('resize',resize);window.addEventListener('orientationchange',()=>setTimeout(resize,150));syncPreview();
const targetCam=new THREE.Vector3();
function tick(now){requestAnimationFrame(tick);const dt=Math.min(.04,(now-lastTime)/1000);lastTime=now;gameTime+=dt;
 if(active&&!paused){let x=input.x,z=input.z;if(keys.has('a')||keys.has('arrowleft'))x-=1;if(keys.has('d')||keys.has('arrowright'))x+=1;if(keys.has('w')||keys.has('arrowup'))z-=1;if(keys.has('s')||keys.has('arrowdown'))z+=1;let len=Math.hypot(x,z);if(len>1){x/=len;z/=len}
 const speed=6.4;goat.root.position.x+=x*speed*dt;goat.root.position.z+=z*speed*dt;goat.root.position.x=THREE.MathUtils.clamp(goat.root.position.x,-47,47);goat.root.position.z=THREE.MathUtils.clamp(goat.root.position.z,-47,47);
 if(len>.12){const yaw=Math.atan2(-z,x);goat.root.rotation.y=THREE.MathUtils.damp(goat.root.rotation.y,yaw,10,dt)}
 if(jumping){jumpV-=19*dt;goat.root.position.y+=jumpV*dt;if(goat.root.position.y<=0){goat.root.position.y=0;jumping=false;jumpV=0}}
 const moving=len>.12;goat.body.position.y=(moving?Math.abs(Math.sin(gameTime*13))*.08:Math.sin(gameTime*2.7)*.035)+(jumping?0:0);goat.body.rotation.z=moving?Math.sin(gameTime*8)*.025:0;
 goat.legs.forEach((leg,i)=>{leg.rotation.z=moving?Math.sin(gameTime*13+i*Math.PI)*.38:0});goat.tail.rotation.x=Math.sin(gameTime*7)*.25;
 collectPickups();
 const lookX=Math.cos(goat.root.rotation.y),lookZ=-Math.sin(goat.root.rotation.y);targetCam.set(goat.root.position.x-lookX*8,goat.root.position.y+5.1,goat.root.position.z-lookZ*8);camera.position.lerp(targetCam,1-Math.exp(-4.2*dt));camera.lookAt(goat.root.position.x,goat.root.position.y+1.05,goat.root.position.z);
 }
 for(const o of pickups){o.mesh.rotation.y+=dt*1.6;o.mesh.rotation.x+=dt*.7;o.mesh.position.y=.84+Math.sin(gameTime*2+o.phase)*.15}
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$('#toast').classList.remove('show')}
 if(actionTimer>0)actionTimer-=dt;if(tongueTimer>0)tongueTimer-=dt;
 previewGoat.root.rotation.y=Math.sin(gameTime*.65)*.2;previewGoat.body.position.y=Math.sin(gameTime*2.7)*.035;
 renderer.render(scene,camera);previewRenderer.render(previewScene,previewCamera);
}
requestAnimationFrame(tick);
