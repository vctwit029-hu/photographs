import * as THREE from 'three';
import './style.css';

const photos = [
 {title:'The Haldi Ritual',type:'haldi',tag:'HALDI / JOY',img:'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1100&q=85'},
 {title:'A Promise, A Lifetime',type:'wedding',tag:'WEDDING / LOVE',img:'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=1100&q=85'},
 {title:'The Quiet Celebration',type:'celebration',tag:'CELEBRATION / TOGETHER',img:'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1100&q=85'},
 {title:'Before the Forever',type:'wedding',tag:'PRE-WEDDING / US',img:'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=1100&q=85'},
 {title:'Colour of Traditions',type:'haldi',tag:'MEHENDI / DETAILS',img:'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1100&q=85'},
 {title:'A Day to Remember',type:'celebration',tag:'EVENT / MOMENTS',img:'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1100&q=85'}
];
const gallery=document.querySelector('#gallery');
function renderGallery(filter='all'){
 gallery.innerHTML='';
 const selected=photos.filter(p=>filter==='all'||p.type===filter);
 selected.forEach((p,i)=>{
  const card=document.createElement('article');card.className='photo-card scroll-frame';
  card.innerHTML=`<img class="frame-image" src="${p.img}" alt="${p.title}" loading="${i<2?'eager':'lazy'}"><div class="frame-shade"></div><div class="frame-top"><span>RATNESH SHARMA — PHOTOGRAPHY</span><span>0${i+1} <i>/</i> 0${selected.length}</span></div><div class="frame-caption"><span>${p.tag}</span><h3>${p.title}</h3><p>ONE MOMENT. A LIFETIME OF FEELING.</p></div><span class="frame-scroll">SCROLL TO THE NEXT STORY <b>↓</b></span><span class="frame-index">0${i+1}</span>`;
  gallery.append(card);
 });
 const cards=[...gallery.querySelectorAll('.scroll-frame')];
 const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');const img=e.target.querySelector('.frame-image');img.style.transform='scale(1)';}}),{threshold:.45});
 cards.forEach(card=>io.observe(card));
}
renderGallery();
document.querySelectorAll('.filter').forEach(btn=>btn.addEventListener('click',()=>{document.querySelector('.filter.active')?.classList.remove('active');btn.classList.add('active');renderGallery(btn.dataset.filter)}));
document.querySelector('.menu').addEventListener('click',()=>document.querySelector('.topbar nav').classList.toggle('open'));

// A restrained 3D installation: a floating constellation of framed photographs.
const canvas=document.querySelector('#world');
const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x11100f,.055);
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,100);camera.position.set(0,0,12);
const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;
scene.add(new THREE.AmbientLight(0xffe7c5,1.4));
const key=new THREE.PointLight(0xd9b477,35,30);key.position.set(4,4,7);scene.add(key);
const rim=new THREE.PointLight(0x8c6b4b,18,25);rim.position.set(-5,-2,4);scene.add(rim);
const group=new THREE.Group();scene.add(group);
const textureLoader=new THREE.TextureLoader();textureLoader.setCrossOrigin('anonymous');
const positions=[[-3.3,1.1,-1.2],[2.9,.9,-2],[-2.2,-1.9,-1],[3.5,-1.5,-2.4],[.2,2.5,-3.3],[-.2,-2.9,-3.8]];
const frameMeshes=[];
photos.forEach((p,i)=>{
 const [x,y,z]=positions[i];const w=1.85,h=2.35;
 const backing=new THREE.Mesh(new THREE.BoxGeometry(w+.12,h+.12,.12),new THREE.MeshStandardMaterial({color:0xc5a875,metalness:.72,roughness:.32}));
 backing.position.set(x,y,z);group.add(backing);
 const mat=new THREE.MeshBasicMaterial({color:0x292522});
 const plane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);plane.position.set(x,y,z+.071);group.add(plane);
 textureLoader.load(p.img,t=>{t.colorSpace=THREE.SRGBColorSpace;plane.material.map=t;plane.material.color.set(0xffffff);plane.material.needsUpdate=true;});
 const glow=new THREE.PointLight(0xc6a16a,1.2,4);glow.position.set(x,y,z+1);group.add(glow);
 frameMeshes.push({backing,plane,base:new THREE.Vector3(x,y,z),phase:i*.8});
});
const dustGeo=new THREE.BufferGeometry();const dustCount=260;const dustPos=new Float32Array(dustCount*3);
for(let i=0;i<dustCount;i++){dustPos[i*3]=(Math.random()-.5)*16;dustPos[i*3+1]=(Math.random()-.5)*10;dustPos[i*3+2]=(Math.random()-.5)*8;}
dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xd8bd8b,size:.018,transparent:true,opacity:.55}));scene.add(dust);
let mx=0,my=0,scroll=0;addEventListener('pointermove',e=>{mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2;});
addEventListener('scroll',()=>{scroll=scrollY/innerHeight;});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();camera.position.x+=(mx*.48-camera.position.x)*.025;camera.position.y+=(-my*.3-camera.position.y)*.025;camera.position.z=12+Math.min(scroll,2)*1.4;group.rotation.y+=(mx*.055-group.rotation.y)*.02;group.rotation.x+=(-my*.025-group.rotation.x)*.02;frameMeshes.forEach(o=>{o.backing.position.y=o.base.y+Math.sin(t*.55+o.phase)*.09;o.plane.position.y=o.backing.position.y;});dust.rotation.y=t*.012;renderer.render(scene,camera);}
animate();

// Reveal elements gently as the page enters view.
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.intro,.work,.services,.contact,.photo-card,.service-list article').forEach(el=>observer.observe(el));
