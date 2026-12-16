'use strict';

// Появление персонажа и смена его реплик синхронизированы с активной сценой.
const scenes = [...document.querySelectorAll('.hero-scene, .about-scene, .topics-scene')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const timers = new Map();

function startSpeech(scene) {
  if (timers.has(scene)) return;
  const textNodes = [...scene.querySelectorAll('.speech-text[data-messages]')];
  const titleNodes = [...scene.querySelectorAll('.speech-title')];
  const character = scene.querySelector('.stork-welcome, .stork-info, .stork-swaddles');
  const messageSets = textNodes.map(node => node.dataset.messages.split('|'));
  let index = 0;
  if (reducedMotion) return;
  const timer = window.setInterval(() => {
    index++;
    if (character) {
      character.classList.add('is-speaking');
      window.setTimeout(() => character.classList.remove('is-speaking'), 1250);
    }
    scene.classList.add('has-speaking');
    window.setTimeout(() => scene.classList.remove('has-speaking'), 1250);
    textNodes.forEach((node, i) => {
      const messages = messageSets[i];
      if (!messages?.length) return;
      node.classList.add('is-changing');
      window.setTimeout(() => {
        node.textContent = messages[index % messages.length];
        node.classList.remove('is-changing');
      }, 230);
    });
    titleNodes.forEach(node => {
      const titles = scene.classList.contains('about-scene')
        ? ['Всё важное — для вашей семьи', 'Разберёмся вместе!', 'Поддержка рядом']
        : ['Ну что, начнём?', 'Выбирайте свой раздел', 'Я помогу вам!'];
      node.classList.add('is-changing');
      window.setTimeout(() => {
        node.textContent = titles[index % titles.length];
        node.classList.remove('is-changing');
      }, 230);
    });
  }, 4600);
  timers.set(scene, timer);
}
function stopSpeech(scene) {
  scene.classList.remove('has-speaking');
  scene.querySelectorAll('.is-speaking').forEach(node => node.classList.remove('is-speaking'));
  const timer = timers.get(scene);
  if (timer) window.clearInterval(timer);
  timers.delete(scene);
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const scene = entry.target;
      if (entry.isIntersecting) {
        scene.classList.add('is-active');
        startSpeech(scene);
      } else {
        stopSpeech(scene);
      }
    });
  }, { threshold: 0.32 });
  scenes.forEach(scene => observer.observe(scene));
} else {
  scenes.forEach(scene => { scene.classList.add('is-active'); });
}

// Появление прочих блоков страницы.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('is-visible'));
}
