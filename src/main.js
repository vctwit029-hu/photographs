import * as THREE from 'three';
import './style.css';

const photos = [
  { title: 'The Haldi Ritual', type: 'haldi', tag: 'HALDI / JOY', img: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=2000&q=90' },
  { title: 'A Promise, A Lifetime', type: 'wedding', tag: 'WEDDING / LOVE', img: 'https://images.unsplash.com/photo-1591604466107-ec97de577aff?auto=format&fit=crop&w=2000&q=90' },
  { title: 'The Quiet Celebration', type: 'celebration', tag: 'CELEBRATION / TOGETHER', img: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=2000&q=90' },
  { title: 'Before the Forever', type: 'wedding', tag: 'PRE-WEDDING / US', img: 'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=2000&q=90' },
  { title: 'Colour of Traditions', type: 'haldi', tag: 'MEHENDI / DETAILS', img: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=90' },
  { title: 'A Day to Remember', type: 'celebration', tag: 'EVENT / MOMENTS', img: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=2000&q=90' }
];

const gallery = document.querySelector('#gallery');
const progressFill = document.querySelector('.reading-progress span');
const currentCount = document.querySelector('[data-current-frame]');

function renderGallery(filter = 'all') {
  gallery.innerHTML = '';
  const selected = photos.filter(photo => filter === 'all' || photo.type === filter);
  selected.forEach((photo, index) => {
    const card = document.createElement('article');
    card.className = 'photo-card scroll-frame';
    card.innerHTML = `
      <img class="frame-image" src="${photo.img}" alt="${photo.title}" loading="${index < 2 ? 'eager' : 'lazy'}">
      <div class="frame-shade"></div>
      <div class="frame-top"><span>RATNESH SHARMA <i> / </i> PHOTOGRAPHY</span><span>${String(index + 1).padStart(2, '0')} <i>—</i> ${String(selected.length).padStart(2, '0')}</span></div>
      <div class="frame-caption"><span>${photo.tag}</span><h3>${photo.title}</h3><p>THE BEAUTY OF BEING THERE.</p></div>
      <span class="frame-scroll">CONTINUE THE STORY <b>↓</b></span>
      <span class="frame-index">${String(index + 1).padStart(2, '0')}</span>`;
    gallery.append(card);
  });

  const cards = [...gallery.querySelectorAll('.scroll-frame')];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      const index = cards.indexOf(entry.target) + 1;
      if (currentCount) currentCount.textContent = String(index).padStart(2, '0');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.38 });
  cards.forEach(card => observer.observe(card));
}

renderGallery();
document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('.filter.active')?.classList.remove('active');
    button.classList.add('active');
    renderGallery(button.dataset.filter);
  });
});

const menuButton = document.querySelector('.menu');
const nav = document.querySelector('.topbar nav');
menuButton?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
}));

const updateProgress = () => {
  const scrollable = document.documentElement.scrollHeight - innerHeight;
  const ratio = scrollable > 0 ? scrollY / scrollable : 0;
  if (progressFill) progressFill.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
};
addEventListener('scroll', updateProgress, { passive: true });
addEventListener('resize', updateProgress);
updateProgress();

// Restrained Three.js installation: softly lit framed photographs in the opening scene.
const canvas = document.querySelector('#world');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (canvas && !reducedMotion) {
  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 100);
    camera.position.set(0, 0, 12);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.setSize(innerWidth, innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    scene.add(new THREE.AmbientLight(0xffe7c5, 1.2));
    const key = new THREE.PointLight(0xd9b477, 28, 30);
    key.position.set(4, 4, 7);
    scene.add(key);
    const group = new THREE.Group();
    scene.add(group);
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    const positions = [[-3.2, 1.1, -1.2], [2.9, 0.9, -2], [-2.2, -1.9, -1], [3.5, -1.5, -2.4], [0.2, 2.5, -3.3], [-0.2, -2.9, -3.8]];
    photos.forEach((photo, index) => {
      const [x, y, z] = positions[index];
      const backing = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 2.4, 0.1),
        new THREE.MeshStandardMaterial({ color: 0xb99b6b, metalness: 0.65, roughness: 0.4 })
      );
      backing.position.set(x, y, z);
      group.add(backing);
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 2.28), new THREE.MeshBasicMaterial({ color: 0x292522 }));
      plane.position.set(x, y, z + 0.061);
      group.add(plane);
      loader.load(photo.img, texture => {
        texture.colorSpace = THREE.SRGBColorSpace;
        plane.material.map = texture;
        plane.material.color.set(0xffffff);
        plane.material.needsUpdate = true;
      });
    });
    let pointerX = 0, pointerY = 0;
    addEventListener('pointermove', event => {
      pointerX = (event.clientX / innerWidth - 0.5) * 2;
      pointerY = (event.clientY / innerHeight - 0.5) * 2;
    }, { passive: true });
    addEventListener('resize', () => {
      camera.aspect = innerWidth / innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(innerWidth, innerHeight);
    });
    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      group.rotation.y += (pointerX * 0.045 - group.rotation.y) * 0.018;
      group.rotation.x += (-pointerY * 0.025 - group.rotation.x) * 0.018;
      group.children.forEach((item, index) => {
        if (item.isMesh && item.geometry.type === 'BoxGeometry') {
          item.position.y = positions[index][1] + Math.sin(t * 0.42 + index) * 0.045;
        }
      });
      renderer.render(scene, camera);
    };
    animate();
  } catch (error) {
    canvas.hidden = true;
  }
}

// Soft section reveals, with motion disabled for accessibility preferences.
if (!reducedMotion) {
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  }), { threshold: 0.12 });
  document.querySelectorAll('.intro, .work, .services, .contact, .service-list article').forEach(element => revealObserver.observe(element));
} else {
  document.querySelectorAll('.intro, .work, .services, .contact, .service-list article').forEach(element => element.classList.add('visible'));
}
