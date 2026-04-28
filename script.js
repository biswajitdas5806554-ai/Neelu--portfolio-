const body = document.body;
const themeToggle = document.getElementById('themeToggle');
const menuToggle = document.getElementById('menuToggle');
const nav = document.querySelector('.nav');
const year = document.getElementById('year');
year.textContent = new Date().getFullYear();

const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') body.classList.add('dark');

themeToggle.addEventListener('click', () => {
  body.classList.toggle('dark');
  localStorage.setItem('theme', body.classList.contains('dark') ? 'dark' : 'light');
});

menuToggle.addEventListener('click', () => nav.classList.toggle('open'));

// GSAP animations
if (window.gsap) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.from('.headline', { y: 60, opacity: 0, duration: 1, ease: 'power3.out' });
  gsap.from('.subtext', { y: 32, opacity: 0, delay: 0.25, duration: 0.9 });
  gsap.from('.hero-actions .btn', {
    opacity: 0,
    y: 20,
    duration: 0.7,
    delay: 0.35,
    stagger: 0.14
  });

  gsap.utils.toArray('.reveal').forEach((section) => {
    gsap.from(section, {
      scrollTrigger: {
        trigger: section,
        start: 'top 80%'
      },
      opacity: 0,
      y: 45,
      duration: 0.9,
      ease: 'power2.out'
    });
  });

  gsap.utils.toArray('.tilt').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateY = ((x / rect.width) - 0.5) * 12;
      const rotateX = -((y / rect.height) - 0.5) * 12;

      gsap.to(card, {
        rotateX,
        rotateY,
        transformPerspective: 800,
        duration: 0.35,
        ease: 'power2.out'
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.45, ease: 'power3.out' });
    });
  });
}

// Three.js starfield background
if (window.THREE) {
  const canvas = document.getElementById('bg-canvas');
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 45;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const starsGeometry = new THREE.BufferGeometry();
  const count = 1400;
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 220;
    positions[i + 1] = (Math.random() - 0.5) * 220;
    positions[i + 2] = (Math.random() - 0.5) * 220;
  }

  starsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const starsMaterial = new THREE.PointsMaterial({
    color: 0x8ec5ff,
    size: 0.42,
    transparent: true,
    opacity: 0.9
  });

  const starField = new THREE.Points(starsGeometry, starsMaterial);
  scene.add(starField);

  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (event) => {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  });

  const animate = () => {
    requestAnimationFrame(animate);
    starField.rotation.y += 0.0008;
    starField.rotation.x += 0.00035;
    camera.position.x += (pointer.x * 5 - camera.position.x) * 0.02;
    camera.position.y += (pointer.y * 3 - camera.position.y) * 0.02;
    camera.lookAt(scene.position);
    renderer.render(scene, camera);
  };
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
