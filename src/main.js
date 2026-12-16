import * as THREE from 'three';
import './style.css';

const stories=[
 {title:'The Haldi Ritual',tag:'HALDI / JOY',image:'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1800&q=88',side:-1},
 {title:'A Promise, A Lifetime',tag:'WEDDING / LOVE',image:'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1800&q=88',side:1},
 {title:'The Quiet Celebration',tag:'CELEBRATION / TOGETHER',image:'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1800&q=88',side:-1},
 {title:'Before the Forever',tag:'PRE-WEDDING / US',image:'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1800&q=88',side:1},
 {title:'Colour of Traditions',tag:'MEHENDI / DETAILS',image:'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1800&q=88',side:-1},
 {title:'A Day to Remember',tag:'EVENT / MOMENTS',image:'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1800&q=88',side:1}
];
const track=document.querySelector('#gallery'), gallery=document.querySelector('.immersive-gallery'), canvas=document.querySelector('#world');
const progressFill=document.querySelector('.reading-progress span'), countLabel=document.querySelector('[data-current-frame]');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)); let progress=0,active=-1,renderer,scene,camera,frames=[],dust,clock;

track.innerHTML=stories.map((s,i)=>'<article class="story-step" data-story="'+i+'"><div class="story-meta"><span>RATNESH SHARMA <i>/</i> PHOTOGRAPHY</span><span>'+String(i+1).padStart(2,'0')+' <i>—</i> 06</span></div><div class="story-copy"><span class="story-category">'+s.tag+'</span><h3>'+s.title+'</h3><p>THE BEAUTY OF BEING THERE.</p></div><div class="story-hint"><span class="hint-dot"></span> SCROLL TO MOVE THROUGH THE GALLERY</div></article>').join('');

function addBox(w,h,d,x,y,z,mat){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);scene.add(o);return o;}
function addFrame(photo,i){
 const z=-5-i*8.4,x=photo.side*2.72,g=new THREE.Group();g.position.set(x,1.15,z);g.rotation.y=photo.side<0?Math.PI/2:-Math.PI/2;
 const gold=new THREE.MeshStandardMaterial({color:0xb99a67,metalness:.72,roughness:.28}),dark=new THREE.MeshStandardMaterial({color:0x17130f,roughness:.6});
 const W=2.55,H=3.25,r=.105,d=.13;
 [[W,r,0,H/2,0],[W,r,0,-H/2,0],[r,H,0,-W/2,0],[r,H,0,W/2,0]].forEach(a=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a[0],a[1],d),gold);m.position.set(a[2],a[3],a[4]);g.add(m);});
 const back=new THREE.Mesh(new THREE.BoxGeometry(W-.18,H-.18,.045),dark);back.position.z=-.06;g.add(back);
 const plane=new THREE.Mesh(new THREE.PlaneGeometry(W-.28,H-.28),new THREE.MeshBasicMaterial({color:0x514332}));plane.position.z=.078;g.add(plane);
 const plaque=new THREE.Mesh(new THREE.BoxGeometry(.92,.14,.05),gold);plaque.position.set(0,-H/2-.17,.01);g.add(plaque);
 scene.add(g);frames.push(g);
 const loader=new THREE.TextureLoader();loader.setCrossOrigin('anonymous');
 loader.load(photo.image,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();plane.material.map=t;plane.material.color.set(0xffffff);plane.material.needsUpdate=true;});
 const spot=new THREE.SpotLight(0xffd9a0,24,10,Math.PI/5,.6,1.4);spot.position.set(photo.side*2.4,3.55,z+1.4);spot.target.position.set(x,1.1,z);scene.add(spot,spot.target);
}
function init(){
 if(!canvas)return;
 try{
  scene=new THREE.Scene();scene.background=new THREE.Color(0x100e0b);scene.fog=new THREE.FogExp2(0x100e0b,.026);
  camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,120);camera.position.set(0,.1,2.5);
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
  scene.add(new THREE.HemisphereLight(0xcab99b,0x17110b,1.5));const key=new THREE.PointLight(0xe2c18a,42,34);key.position.set(0,3.2,1);scene.add(key);
  const wall=new THREE.MeshStandardMaterial({color:0x28231d,roughness:.88}),floor=new THREE.MeshStandardMaterial({color:0x171513,roughness:.38,metalness:.32}),ceiling=new THREE.MeshStandardMaterial({color:0x1b1814,roughness:.9});
  addBox(7.4,.22,58,0,-2.25,-24,floor);addBox(7.4,.18,58,0,4.1,-24,ceiling);addBox(.22,6.4,58,-3.7,.9,-24,wall);addBox(.22,6.4,58,3.7,.9,-24,wall);addBox(7.4,6.4,.25,0,.9,-53,wall);
  const trim=new THREE.MeshStandardMaterial({color:0x9b7948,metalness:.72,roughness:.32,emissive:0x241708});
  [-3.54,3.54].forEach(x=>{addBox(.035,.035,57,x,-2.08,-24,trim);addBox(.035,.035,57,x,3.82,-24,trim);});
  stories.forEach(addFrame);
  const n=420,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(Math.random()-.5)*6.2;p[i*3+1]=Math.random()*5-1.5;p[i*3+2]=-Math.random()*52;}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(p,3));dust=new THREE.Points(geo,new THREE.PointsMaterial({color:0xd7bd8c,size:.022,transparent:true,opacity:.45}));scene.add(dust);clock=new THREE.Clock();
  addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));});
  function draw(){requestAnimationFrame(draw);const t=clock.getElapsedTime(),max=(stories.length-1)*8.4,segment=progress*(stories.length-1),near=Math.round(segment),s=stories[clamp(near,0,5)];camera.position.x+=(Math.sin(segment*.82)*.2-camera.position.x)*.05;camera.position.y+=(.05+Math.sin(t*.34)*.025-camera.position.y)*.035;camera.position.z+=(2.1-progress*max-camera.position.z)*.085;const yaw=s.side*.42*Math.max(0,1-Math.abs(segment-near)*.8);camera.rotation.y+=(yaw-camera.rotation.y)*.06;camera.lookAt(camera.position.x+Math.sin(camera.rotation.y),camera.position.y-.04,camera.position.z-Math.cos(camera.rotation.y));frames.forEach(f=>{const dist=Math.abs(f.position.z-camera.position.z);f.scale.setScalar(1+Math.max(0,1.4-dist)*.045);});dust.rotation.y=Math.sin(t*.08)*.025;renderer.render(scene,camera);}
  draw();
 }catch(e){console.error('3D scene error',e);canvas.classList.add('is-fallback');}
}
function update(){
 const rect=gallery.getBoundingClientRect(),total=gallery.offsetHeight-innerHeight;progress=total>0?clamp(-rect.top/total,0,1):0;
 const idx=Math.min(5,Math.round(progress*5));if(idx!==active){active=idx;if(countLabel)countLabel.textContent=String(idx+1).padStart(2,'0');}
 document.querySelectorAll('.story-step').forEach((el,i)=>el.classList.toggle('is-active',i===idx));
 const galleryVisible=rect.top<innerHeight && rect.bottom>0;document.querySelector('.gallery-counter')?.classList.toggle('is-visible',galleryVisible);
 const page=document.documentElement.scrollHeight-innerHeight;if(progressFill)progressFill.style.transform='scaleX('+(page>0?clamp(scrollY/page,0,1):0)+')';
}
addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();init();
const menu=document.querySelector('.menu'),nav=document.querySelector('.topbar nav');menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');}));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}}),{threshold:.12});document.querySelectorAll('.intro,.services,.contact').forEach(e=>io.observe(e));}else document.querySelectorAll('.intro,.services,.contact').forEach(e=>e.classList.add('visible'));
