import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

(() => {
  const canvas = document.getElementById('intro3DCanvas');
  const stage = document.getElementById('intro3DStage');
  const intro = document.getElementById('cinematicIntro');
  if (!canvas || !stage || !intro) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (error) {
    stage.classList.add('webgl-unavailable');
    console.warn('ELSAADANY 3D intro: WebGL unavailable.', error);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0.15, 0.1, 11.8);

  scene.add(new THREE.HemisphereLight(0xe9e5d9, 0x17120a, 2.0));
  const key = new THREE.DirectionalLight(0xffe5ad, 4.2);
  key.position.set(-4, 6, 8); key.castShadow = true; scene.add(key);
  const rim = new THREE.PointLight(0xd5a84e, 95, 18, 2);
  rim.position.set(4, 1.8, -2); scene.add(rim);
  const cool = new THREE.PointLight(0x9fb8d0, 34, 14, 2);
  cool.position.set(-4, -1, 3); scene.add(cool);
  const front = new THREE.PointLight(0xfff1d0, 24, 12, 2);
  front.position.set(0, 3, 7); scene.add(front);

  const phone = new THREE.Group(); scene.add(phone);
  const parts = {};
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xb89a5b, metalness: .92, roughness: .22, clearcoat: 1, clearcoatRoughness: .12 });
  const titanium = new THREE.MeshPhysicalMaterial({ color: 0x77736a, metalness: .96, roughness: .2, clearcoat: .8 });
  const darkGlass = new THREE.MeshPhysicalMaterial({ color: 0x080a0d, metalness: .32, roughness: .12, clearcoat: 1, clearcoatRoughness: .045 });
  const screenMat = new THREE.MeshPhysicalMaterial({ color: 0x11151b, metalness: .18, roughness: .08, clearcoat: 1, clearcoatRoughness: .025, emissive: 0x171007, emissiveIntensity: .32 });
  const boardMat = new THREE.MeshStandardMaterial({ color: 0x24382d, metalness: .45, roughness: .55 });
  const chipMat = new THREE.MeshStandardMaterial({ color: 0x151719, metalness: .8, roughness: .25 });
  const batteryMat = new THREE.MeshPhysicalMaterial({ color: 0x292a28, metalness: .55, roughness: .34, clearcoat: .8 });

  function roundedShape(w, h, r) {
    const x=-w/2, y=-h/2, s=new THREE.Shape();
    s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
    s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r);
    s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y); return s;
  }
  function plate(w,h,r,depth,material,bevel=.035) {
    const geo=new THREE.ExtrudeGeometry(roundedShape(w,h,r),{depth,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:12});
    geo.center(); const mesh=new THREE.Mesh(geo,material); mesh.castShadow=true; mesh.receiveShadow=true; return mesh;
  }
  function addPart(name, mesh, position, explode, rotation={x:0,y:0,z:0}) {
    const pivot=new THREE.Group(); pivot.position.set(...position); pivot.rotation.set(rotation.x,rotation.y,rotation.z); pivot.add(mesh); phone.add(pivot);
    parts[name]={pivot,base:new THREE.Vector3(...position),explode:new THREE.Vector3(...explode),baseRot:new THREE.Euler(rotation.x,rotation.y,rotation.z)};
    return pivot;
  }
  // Precision-machined outer chassis and internal assemblies.
  const frame=plate(2.18,4.48,.28,.16,titanium,.045); frame.material=titanium;
  addPart('frame',frame,[0,0,0],[0.02,.03,1.75],{x:.02,y:0,z:-.025});
  const rear=plate(2.06,4.34,.245,.075,darkGlass,.025);
  addPart('rear',rear,[0,0,-.17],[-.22,.12,-1.85],{x:0,y:0,z:.035});
  const board=plate(1.78,3.72,.16,.07,boardMat,.018);
  addPart('board',board,[0,0,.12],[.34,.02,-.58],{x:0,y:0,z:.018});
  // Circuit traces and board components.
  const traceMat=new THREE.MeshStandardMaterial({color:0xc7a45a,metalness:.82,roughness:.28,emissive:0x49330e,emissiveIntensity:.22});
  function bar(parent,x,y,z,w,h,d,mat=traceMat){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
  const boardPivot=parts.board.pivot;
  [[-.55,.85,.06,.52,.025],[.5,.72,.06,.38,.025],[-.52,-.72,.06,.48,.025],[.48,-.95,.06,.42,.025],[-.68,.12,.06,.18,.025],[.64,-.22,.06,.22,.025]].forEach(([x,y,z,w,h])=>bar(boardPivot,x,y,z,w,h,.025));
  const soc=plate(.62,.72,.07,.11,chipMat,.012); soc.position.set(-.08,.12,.12); boardPivot.add(soc);
  const memory=plate(.38,.42,.05,.08,chipMat,.01); memory.position.set(.47,-.5,.12); boardPivot.add(memory);
  for(let i=0;i<9;i++){const cap=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.08,16),gold);cap.rotation.x=Math.PI/2;cap.position.set(-.62+(i%3)*.18,-1.15+Math.floor(i/3)*.16,.1);boardPivot.add(cap);}

  const battery=plate(1.23,2.02,.12,.13,batteryMat,.025);
  const batteryPivot=addPart('battery',battery,[.02,-.08,.31],[.08,-.15,1.42],{x:0,y:0,z:-.018});
  const batteryInset=plate(1.04,1.82,.08,.012,new THREE.MeshStandardMaterial({color:0x17191a,metalness:.25,roughness:.4}),.01);batteryInset.position.z=.085;batteryPivot.add(batteryInset);
  const batteryLine=bar(batteryPivot,0,.55,.11,.34,.035,.025,gold);
  // OLED glass and a layered earpiece / sensor island.
  const screen=plate(2.08,4.36,.25,.045,screenMat,.018);
  const screenPivot=addPart('screen',screen,[0,0,.57],[0,.2,2.55],{x:0,y:0,z:.012});
  const screenGlow=new THREE.Mesh(new THREE.PlaneGeometry(1.65,2.95),new THREE.MeshBasicMaterial({color:0x6b4a1b,transparent:true,opacity:.12}));screenGlow.position.set(0,-.22,.04);screenPivot.add(screenGlow);
  const island=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.38,5,12),new THREE.MeshStandardMaterial({color:0x020304,metalness:.2,roughness:.12}));island.rotation.z=Math.PI/2;island.position.set(0,1.86,.065);screenPivot.add(island);
  // Camera module with three real lens stacks on the rear glass.
  const cameraBlock=plate(.83,1.18,.13,.15,titanium,.025);cameraBlock.position.set(-.49,1.42,.11);parts.rear.pivot.add(cameraBlock);
  const lensGlass=new THREE.MeshPhysicalMaterial({color:0x07101a,metalness:.55,roughness:.08,clearcoat:1,emissive:0x102638,emissiveIntensity:.24});
  [[-.73,1.75],[-.25,1.75],[-.73,1.25]].forEach(([x,y])=>{
    const ring=new THREE.Mesh(new THREE.CylinderGeometry(.155,.155,.07,40),gold);ring.rotation.x=Math.PI/2;ring.position.set(x,y,.22);parts.rear.pivot.add(ring);
    const lens=new THREE.Mesh(new THREE.CylinderGeometry(.112,.112,.075,40),lensGlass);lens.rotation.x=Math.PI/2;lens.position.set(x,y,.27);parts.rear.pivot.add(lens);
    const glint=new THREE.Mesh(new THREE.CircleGeometry(.035,20),new THREE.MeshBasicMaterial({color:0x9ec7e8}));glint.position.set(x-.035,y+.035,.315);parts.rear.pivot.add(glint);
  });
  // Side buttons, speaker apertures and charging port travel with the frame.
  const framePivot=parts.frame.pivot;
  const sideButton=new THREE.Mesh(new THREE.BoxGeometry(.075,.48,.12),gold);sideButton.position.set(1.1,.82,0);framePivot.add(sideButton);
  const volume=new THREE.Mesh(new THREE.BoxGeometry(.075,.68,.12),titanium);volume.position.set(-1.1,.95,0);framePivot.add(volume);
  const port=new THREE.Mesh(new THREE.BoxGeometry(.34,.07,.1),chipMat);port.position.set(0,-2.25,.01);framePivot.add(port);
  for(let i=0;i<6;i++){const hole=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.04,12),chipMat);hole.rotation.x=Math.PI/2;hole.position.set(-.55+i*.22,-2.24,.04);framePivot.add(hole);}

  // Floating micro-particles and two precision orbit rings.
  const particleCount=420, positions=new Float32Array(particleCount*3), speeds=[];
  for(let i=0;i<particleCount;i++){positions[i*3]=(Math.random()-.5)*11;positions[i*3+1]=(Math.random()-.5)*8;positions[i*3+2]=(Math.random()-.5)*5-1;speeds.push(.15+Math.random()*.5);}
  const particleGeo=new THREE.BufferGeometry();particleGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
  const particles=new THREE.Points(particleGeo,new THREE.PointsMaterial({color:0xd8b76e,size:.022,transparent:true,opacity:.65,sizeAttenuation:true}));scene.add(particles);
  const ringGeo=new THREE.TorusGeometry(3.05,.006,8,180);
  const orbitA=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:0x8c6b30,transparent:true,opacity:.34}));orbitA.rotation.set(1.22,.12,.2);scene.add(orbitA);
  const orbitB=new THREE.Mesh(new THREE.TorusGeometry(3.5,.003,6,180),new THREE.MeshBasicMaterial({color:0x80612d,transparent:true,opacity:.2}));orbitB.rotation.set(1.12,-.2,-.4);scene.add(orbitB);

  const clock=new THREE.Clock();
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf=0, disposed=false;
  function resize(){const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.position.z=w<560?13.2:11.8;camera.updateProjectionMatrix();}
  resize();window.addEventListener('resize',resize,{passive:true});
  stage.classList.add('webgl-ready');
  function smooth(a,b,t){const x=THREE.MathUtils.clamp((t-a)/(b-a),0,1);return x*x*(3-2*x);}
  function render(){
    if(disposed)return;
    const t=clock.getElapsedTime();
    // Hold the assembled device, explode each physical subassembly, then precision reassembly.
    const explode=smooth(1.45,2.55,t)*(1-smooth(5.25,6.45,t));
    for(const [name,p] of Object.entries(parts)){
      const wobble=Math.sin(t*1.35+Object.keys(parts).indexOf(name))*.025*explode;
      p.pivot.position.copy(p.base).addScaledVector(p.explode,explode);
      p.pivot.position.y+=wobble;
      p.pivot.rotation.set(p.baseRot.x+explode*.045,p.baseRot.y+explode*.055,p.baseRot.z+explode*.035);
    }
    phone.rotation.y=Math.sin(t*.42)*.22 + (t<1.7?-.22:0);
    phone.rotation.x=Math.sin(t*.34)*.045;
    phone.position.y=Math.sin(t*.8)*.055;
    const brandFade=smooth(5.55,6.8,t);
    const brand=document.querySelector('.intro-brand');if(brand){brand.style.opacity=String(Math.max(parseFloat(getComputedStyle(brand).opacity)||0,brandFade));}
    particles.rotation.y=t*.018;particles.rotation.x=Math.sin(t*.11)*.08;
    orbitA.rotation.z=t*.045;orbitB.rotation.z=-t*.032;
    rim.intensity=85+Math.sin(t*1.7)*16;
    renderer.render(scene,camera);
    raf=requestAnimationFrame(render);
  }
  render();
  const observer=new MutationObserver(()=>{if(!document.body.contains(intro)){disposed=true;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('resize',resize);renderer.dispose();}});
  observer.observe(document.body,{childList:true,subtree:true});
})();
