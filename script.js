const slidesEl = document.getElementById('slides');
const slideEls = [...document.querySelectorAll('.slide')];
const dotsEl = document.getElementById('dots');
const slideCounter = document.getElementById('slideCounter');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

const bgMusic = document.getElementById('bgMusic');
const startBtn = document.getElementById('startBtn');
const loveBtn = document.getElementById('loveBtn');
const heartLayer = document.getElementById('hearts');

const modal = document.getElementById('photoModal');
const modalImage = document.getElementById('modalImage');
const modalTitle = document.getElementById('modalTitle');
const modalText = document.getElementById('modalText');
const closeModalBtn = document.getElementById('closeModal');

const secretInput = document.getElementById('secretInput');
const unlockBtn = document.getElementById('unlockBtn');
const secretReveal = document.getElementById('secretReveal');

const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');

const startDate = new Date('2026-04-05T00:00:00-03:00');
const secretWords = ['iris', 'amor', 'meu amor', 'princesa'];

let currentIndex = 0;
let heartTimer = null;

function buildDots() {
  dotsEl.innerHTML = '';
  slideEls.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (index === 0 ? ' active' : '');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Ir para o slide ${index + 1}`);
    dot.addEventListener('click', () => goToSlide(index));
    dotsEl.appendChild(dot);
  });
}

function updateIndicators(index) {
  currentIndex = index;
  slideCounter.textContent = `${index + 1} / ${slideEls.length}`;
  [...dotsEl.children].forEach((dot, i) => dot.classList.toggle('active', i === index));
}

function goToSlide(index) {
  const safeIndex = Math.max(0, Math.min(index, slideEls.length - 1));
  slidesEl.scrollTo({
    left: safeIndex * slidesEl.clientWidth,
    behavior: 'smooth'
  });
  updateIndicators(safeIndex);
}

function currentSlideFromScroll() {
  const index = Math.round(slidesEl.scrollLeft / slidesEl.clientWidth);
  if (index !== currentIndex) {
    updateIndicators(index);
  }
}

slidesEl.addEventListener('scroll', () => {
  window.requestAnimationFrame(currentSlideFromScroll);
});

window.addEventListener('resize', () => {
  goToSlide(currentIndex);
});

prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-goto]');
  if (target) {
    goToSlide(Number(target.dataset.goto));
  }

  const photoCard = event.target.closest('.love-card, .gallery-card');
  if (photoCard) {
    openModal(
      photoCard.dataset.photo || photoCard.querySelector('img')?.src || '',
      photoCard.dataset.title || photoCard.querySelector('span')?.textContent || 'Lembrança',
      photoCard.dataset.message || photoCard.dataset.caption || 'Uma memória linda.'
    );
  }
});

function openModal(image, title, text) {
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  modalImage.src = image;
  modalImage.alt = title;
  modalTitle.textContent = title;
  modalText.textContent = text;
}

function closeModal() {
  modal.classList.add('hidden');
  document.body.style.overflow = 'hidden';
  modalImage.src = '';
}

closeModalBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (event) => {
  if (event.target.dataset.close === 'true') closeModal();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') goToSlide(currentIndex - 1);
  if (event.key === 'ArrowRight') goToSlide(currentIndex + 1);
  if (event.key === 'Escape') closeModal();
});

function tryPlayMusic() {
  if (!bgMusic) return;
  bgMusic.volume = 0.65;
  const playPromise = bgMusic.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {
      // autoplay pode ser bloqueado; usuário pode tocar de novo em qualquer botão
    });
  }
}

if (startBtn) {
  startBtn.addEventListener('click', () => {
    tryPlayMusic();
    goToSlide(1);
    burstHearts(18);
  });
}

if (loveBtn) {
  loveBtn.addEventListener('click', () => {
    tryPlayMusic();
    burstHearts(40);
    openModal(
      'fotos/foto1.jpeg',
      'Feliz Dia dos Namorados',
      'Você é, sem dúvida, uma das partes mais bonitas da minha vida.'
    );
  });
}

function updateCounter() {
  const now = new Date();
  const diff = now - startDate;

  const totalSeconds = Math.max(0, Math.floor(diff / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  daysEl.textContent = days;
  hoursEl.textContent = hours;
  minutesEl.textContent = minutes;
  secondsEl.textContent = seconds;
}

setInterval(updateCounter, 1000);
updateCounter();

function burstHearts(amount = 12) {
  for (let i = 0; i < amount; i++) {
    createHeart(true);
  }
}

function createHeart(burst = false) {
  const heart = document.createElement('span');
  heart.className = 'heart';

  const size = burst ? 10 + Math.random() * 16 : 8 + Math.random() * 10;
  const left = Math.random() * 100;
  const duration = burst ? 3 + Math.random() * 2 : 7 + Math.random() * 5;
  const delay = burst ? 0 : Math.random() * 4;

  heart.style.left = `${left}vw`;
  heart.style.width = `${size}px`;
  heart.style.height = `${size}px`;
  heart.style.animationDuration = `${duration}s`;
  heart.style.animationDelay = `${delay}s`;
  heart.style.opacity = burst ? `${0.65 + Math.random() * 0.35}` : `${0.35 + Math.random() * 0.45}`;

  heartLayer.appendChild(heart);
  setTimeout(() => heart.remove(), (duration + delay) * 1000);
}

function startHeartRain() {
  if (heartTimer) clearInterval(heartTimer);
  for (let i = 0; i < 18; i++) createHeart(false);
  heartTimer = setInterval(() => {
    createHeart(false);
    if (Math.random() > 0.65) createHeart(false);
  }, 450);
}

function unlockSecret() {
  const value = (secretInput.value || '').trim().toLowerCase();
  if (secretWords.includes(value)) {
    secretReveal.classList.remove('hidden');
    burstHearts(24);
    goToSlide(7);
  } else {
    secretReveal.classList.add('hidden');
    secretInput.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }],
      { duration: 220, iterations: 1 }
    );
  }
}

unlockBtn.addEventListener('click', unlockSecret);
secretInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') unlockSecret();
});

function setupTouchSwipe() {
  let startX = 0;
  let startY = 0;
  let tracking = false;

  slidesEl.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    startX = touch.clientX;
    startY = touch.clientY;
    tracking = true;
  }, { passive: true });

  slidesEl.addEventListener('touchend', (event) => {
    if (!tracking) return;
    tracking = false;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      if (dx < 0) goToSlide(currentIndex + 1);
      else goToSlide(currentIndex - 1);
    }
  }, { passive: true });
}

buildDots();
goToSlide(0);
startHeartRain();
setupTouchSwipe();

// also make the dots and slide count reflect smooth scrolling after initial paint
setTimeout(() => updateIndicators(0), 50);
