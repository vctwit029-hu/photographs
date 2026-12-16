import * as THREE from 'three';
import './style.css';

const stories = [
  { title:'The Haldi Ritual', tag:'HALDI / JOY', image:'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=2000&q=92', side:-1 },
  { title:'A Promise, A Lifetime', tag:'WEDDING / LOVE', image:'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=2000&q=92', side:1 },
  { title:'The Quiet Celebration', tag:'CELEBRATION / TOGETHER', image:'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=2000&q=92', side:-1 },
  { title:'Before the Forever', tag:'PRE-WEDDING / US', image:'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=2000&q=92', side:1 },
  { title:'Colour of Traditions', tag:'MEHENDI / DETAILS', image:'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=92', side:-1 },
  { title:'A Day to Remember', tag:'EVENT / MOMENTS', image:'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=2000&q=92', side:1 }
];

const track = document.querySelector('#gallery');
const gallery = document.querySelector('.immersive-gallery');
const canvas = document.querySelector('#world');
const progressFill = document.querySelector('.reading-progress span');
const countLabel = document.querySelector('[data-current-frame]');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let progress = 0, active = -1, renderer, scene, camera, frames = [], dust, clock;
const textureLoader = new THREE.TextureLoader();
textureLoader.setCrossOrigin('anonymous');

track.innerHTML = stories.map((s, i) => `
  <article class="story-step" data-story="${i}">
    <img class="photo-fallback" src="${s.image}" alt="${s.title} photography" loading="${i < 2 ? 'eager' : 'lazy'}">
    <div class="story-meta"><span>RATNESH SHARMA <i>/</i> PHOTOGRAPHY</span><span>${String(i + 1).padStart(2, '0')} <i>—</i> 06</span></div>
    <div class="story-copy"><span class="story-category">${s.tag}</span><h3>${s.title}</h3><p>THE BEAUTY OF BEING THERE.</p></div>
    <div class="story-hint"><span class="hint-dot"></span> SCROLL TO MOVE THROUGH THE GALLERY</div>
  </article>`).join('');

function addBox(w, h, d, x, y, z, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  scene.add(mesh);
  return mesh;
}

function addFrame(photo, i) {
  const z = -5.4 - i * 8.6;
  // Mount each photograph directly onto the side wall, not floating in the gallery aisle.
  const x = photo.side * 3.50;
  const group = new THREE.Group();
  group.position.set(x, 1.05, z);
  // Turn the frame outward from the wall so its front faces into the gallery.
  group.rotation.y = photo.side < 0 ? Math.PI / 2 : -Math.PI / 2;

  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0xb85d3b, metalness: .38, roughness: .34 });
  const backingMaterial = new THREE.MeshStandardMaterial({ color: 0x24211d, roughness: .62 });
  const width = 3.35, height = 4.25, rail = .12, depth = .16;
  [[width,rail,0,height/2,0],[width,rail,0,-height/2,0],[rail,height, -width/2,0,0],[rail,height,width/2,0,0]].forEach(([w,h,px,py,pz]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(w,h,depth), frameMaterial);
    bar.position.set(px,py,pz); group.add(bar);
  });

  const backing = new THREE.Mesh(new THREE.BoxGeometry(width-.2,height-.2,.05), backingMaterial);
  backing.position.z = -.07; group.add(backing);
  const photoMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(width-.34,height-.34), photoMaterial);
  plane.position.z = .09; group.add(plane);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.05,.13,.06), frameMaterial);
  plaque.position.set(0,-height/2-.17,.01); group.add(plaque);
  scene.add(group); frames.push(group);

  textureLoader.load(photo.image, texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    photoMaterial.map = texture;
    photoMaterial.needsUpdate = true;
    document.querySelector('[data-story="' + i + '"]')?.classList.add('texture-ready');
  }, undefined, error => {
    console.warn('Gallery texture could not load; showing image fallback.', photo.image, error);
    document.querySelector('[data-story="' + i + '"]')?.classList.add('image-fallback');
  });

  const spot = new THREE.SpotLight(0xffe4c7, 38, 13, Math.PI/5, .62, 1.25);
  spot.position.set(photo.side * 1.5, 3.45, z + 1.6);
  spot.target.position.set(x, 1.05, z);
  scene.add(spot, spot.target);
}

function init() {
  if (!canvas || !window.WebGLRenderingContext) {
    gallery?.classList.add('is-fallback');
    return;
  }
  try {
    scene = new THREE.Scene();
    scene.background = new THREE.Color('#FAF8F5');
    scene.fog = new THREE.FogExp2('#FAF8F5', .018);
    camera = new THREE.PerspectiveCamera(43, innerWidth / innerHeight, .1, 120);
    camera.position.set(0, .05, 2.1);
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    renderer.setSize(innerWidth, innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;

    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9a99a, 2.15));
    const key = new THREE.PointLight(0xfff0dc, 55, 38);
    key.position.set(0, 3.1, 1.5); scene.add(key);

    const wall = new THREE.MeshStandardMaterial({ color: '#EDE8E0', roughness: .9 });
    const floor = new THREE.MeshStandardMaterial({ color: '#DCD5CB', roughness: .48 });
    const ceiling = new THREE.MeshStandardMaterial({ color: '#F5F1EB', roughness: .92 });
    addBox(7.4,.22,58,0,-2.25,-24,floor);
    addBox(7.4,.18,58,0,4.1,-24,ceiling);
    addBox(.22,6.4,58,-3.7,.9,-24,wall);
    addBox(.22,6.4,58,3.7,.9,-24,wall);
    addBox(7.4,6.4,.25,0,.9,-53,wall);

    const trim = new THREE.MeshStandardMaterial({ color: '#B85D3B', metalness: .22, roughness: .5 });
    [-3.54,3.54].forEach(x => {
      addBox(.035,.035,57,x,-2.08,-24,trim);
      addBox(.035,.035,57,x,3.82,-24,trim);
    });

    stories.forEach(addFrame);
    const count = 300, positions = new Float32Array(count * 3);
    for (let i=0;i<count;i++) {
      positions[i*3] = (Math.random()-.5)*6.2;
      positions[i*3+1] = Math.random()*5-1.5;
      positions[i*3+2] = -Math.random()*52;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(positions,3));
    dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: '#B85D3B', size: .014, transparent: true, opacity: .28 }));
    scene.add(dust);
    clock = new THREE.Clock();

    addEventListener('resize', () => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    });

    function draw() {
      requestAnimationFrame(draw);
      const time = clock.getElapsedTime();
      const maxTravel = (stories.length - 1) * 8.6;
      const segment = progress * (stories.length - 1);
      const nearest = clamp(Math.round(segment), 0, stories.length - 1);
      const story = stories[nearest];
      const selectedFrame = frames[nearest];
      // Move to the centre of the corridor beside the selected wall frame, then turn
      // the camera squarely toward it. This creates a deliberate "turn and look" moment.
      const desiredX = story.side < 0 ? -0.15 : 0.15;
      const desiredY = 1.05;
      const desiredZ = selectedFrame ? selectedFrame.position.z + 0.35 : 1.9 - progress * maxTravel;
      camera.position.x += (desiredX - camera.position.x) * .065;
      camera.position.y += (desiredY - camera.position.y) * .065;
      camera.position.z += (desiredZ - camera.position.z) * .065;
      const targetX = selectedFrame ? selectedFrame.position.x : 0;
      const targetY = selectedFrame ? selectedFrame.position.y : 1.05;
      const targetZ = selectedFrame ? selectedFrame.position.z : camera.position.z - 6;
      camera.lookAt(targetX, targetY, targetZ);
      frames.forEach(frame => {
        const distance = Math.abs(frame.position.z - camera.position.z);
        frame.scale.setScalar(1 + Math.max(0, 1.5 - distance) * .035);
      });
      dust.rotation.y = Math.sin(time * .08) * .02;
      renderer.render(scene, camera);
    }
    draw();
  } catch (error) {
    console.error('3D gallery could not initialise:', error);
    gallery?.classList.add('is-fallback');
  }
}

function update() {
  const rect = gallery.getBoundingClientRect();
  const total = gallery.offsetHeight - innerHeight;
  progress = total > 0 ? clamp(-rect.top / total, 0, 1) : 0;
  const index = Math.min(stories.length - 1, Math.round(progress * (stories.length - 1)));
  if (index !== active) {
    active = index;
    if (countLabel) countLabel.textContent = String(index + 1).padStart(2, '0');
  }
  document.querySelectorAll('.story-step').forEach((element, i) => element.classList.toggle('is-active', i === index));
  const visible = rect.top < innerHeight && rect.bottom > 0;
  document.querySelector('.gallery-counter')?.classList.toggle('is-visible', visible);
  const pageHeight = document.documentElement.scrollHeight - innerHeight;
  if (progressFill) progressFill.style.transform = 'scaleX(' + (pageHeight > 0 ? clamp(scrollY / pageHeight, 0, 1) : 0) + ')';
}

addEventListener('scroll', update, { passive: true });
addEventListener('resize', update);
update();
init();

const menu = document.querySelector('.menu');
const nav = document.querySelector('.topbar nav');
menu?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menu?.setAttribute('aria-expanded', 'false');
}));

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealTargets = document.querySelectorAll('.intro,.services,.contact');
if (!reducedMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
  }), { threshold: .12 });
  revealTargets.forEach(element => observer.observe(element));
} else revealTargets.forEach(element => element.classList.add('visible'));
