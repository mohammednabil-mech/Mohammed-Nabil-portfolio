import './styles/main.css';
import { profile } from './data/profile';

const $ = <T extends Element>(s: string) => document.querySelector<T>(s);
const $$ = <T extends Element>(s: string) => [...document.querySelectorAll<T>(s)];

// Profile data -> page
$$<HTMLAnchorElement>('[data-cv]').forEach((a) => { a.href = profile.cvPath; a.download = ''; });
const social: Record<string, string> = {
  email: profile.email ? `mailto:${profile.email}` : '',
  linkedin: profile.linkedin,
  github: profile.github,
};
$$<HTMLAnchorElement>('[data-social]').forEach((a) => {
  const url = social[a.dataset.social ?? ''];
  if (!url) { a.hidden = true; return; }
  a.href = url;
  if (!url.startsWith('mailto:')) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
});
const year = $('#year');
if (year) year.textContent = String(new Date().getFullYear());

// Mobile menu
const toggle = $<HTMLButtonElement>('.nav__toggle');
const menu = $<HTMLElement>('#primary-nav');
const setMenu = (open: boolean) => {
  menu?.classList.toggle('is-open', open);
  toggle?.setAttribute('aria-expanded', String(open));
};
toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
menu?.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Highlight the nav link of the section in view
const navLinks = $$<HTMLAnchorElement>('#primary-nav a[href^="#"]');
const spy = new IntersectionObserver((entries) => {
  entries.forEach((en) => {
    if (!en.isIntersecting) return;
    navLinks.forEach((a) => a.setAttribute('aria-current', String(a.hash === `#${en.target.id}`)));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
navLinks.forEach((a) => { const s = $(a.hash); if (s) spy.observe(s); });

// Reveal About Me blocks on scroll (respecting reduced motion)
const aboutSection = $('#about');
const aboutReveals = $$<HTMLElement>('#about [data-reveal]');
if (aboutSection && aboutReveals.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('has-reveal');
  const showAbout = () => aboutReveals.forEach((el) => el.classList.add('is-visible'));
  if (window.location.hash === '#about') {
    showAbout();
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      showAbout();
      observer.disconnect();
    }, { threshold: 0.04 });
    revealObserver.observe(aboutSection);
  }
}

// Reveal sections 02-07 on scroll
const upgradedSections = $$<HTMLElement>('.section:not(#about)');
if (upgradedSections.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('has-reveal');
  const revealSection = (sec: HTMLElement) => {
    sec.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i * 60, 240)}ms`;
      el.classList.add('is-visible');
    });
  };
  const secObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      revealSection(entry.target as HTMLElement);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.01 });
  upgradedSections.forEach((sec) => {
    if (window.location.hash && window.location.hash === `#${sec.id}`) revealSection(sec);
    else secObserver.observe(sec);
  });
}

// Expandable technical scope & project details drawers
$$<HTMLButtonElement>('.cap-toggle, .proj-detail-btn:not(.proj-more-btn)').forEach((btn) => {
  const targetId = btn.getAttribute('aria-controls');
  const panel = targetId ? document.getElementById(targetId) : null;
  if (!panel) return;
  btn.addEventListener('click', () => {
    const next = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(next));
    panel.hidden = !next;
  });
});

// Contact email display & copy helper
const emailLabel = $<HTMLElement>('[data-email-label]');
if (emailLabel && profile.email) emailLabel.textContent = profile.email;

const copyBtn = $<HTMLButtonElement>('#copy-email');
const copyFeedback = $<HTMLElement>('#copy-feedback');
copyBtn?.addEventListener('click', async () => {
  if (!profile.email) return;
  try {
    await navigator.clipboard.writeText(profile.email);
    if (copyFeedback) copyFeedback.textContent = `Copied ${profile.email} to clipboard`;
  } catch {
    if (copyFeedback) copyFeedback.textContent = `Email: ${profile.email}`;
  }
});


// Show or hide the additional projects
const moreBtn = document.querySelector<HTMLButtonElement>('.proj-more-btn');
const moreList = document.getElementById('more-projects');
moreBtn?.addEventListener('click', () => {
  if (!moreList) return;
  const open = moreList.hidden;
  moreList.hidden = !open;
  moreBtn.setAttribute('aria-expanded', String(open));
  moreBtn.textContent = open ? 'Show fewer projects' : 'Show 7 more projects';
  if (!open) moreBtn.scrollIntoView({ block: 'center' });
});


// Photo and video viewer
const viewer = document.querySelector<HTMLDialogElement>('#media-viewer');
const viewerBody = viewer?.querySelector<HTMLElement>('.media-viewer__body');
document.querySelectorAll<HTMLButtonElement>('[data-gallery]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (!viewer || !viewerBody) return;
    const title = btn.dataset.title ?? '';
    viewer.querySelector('h3')!.textContent = title;
    viewerBody.replaceChildren(...(btn.dataset.gallery ?? '').split('|').map((src, i) => {
      if (src.endsWith('.mp4')) {
        const video = document.createElement('video');
        video.src = src; video.controls = true; video.playsInline = true; video.preload = 'metadata';
        return video;
      }
      const img = document.createElement('img');
      img.src = src; img.alt = `${title}, picture ${i + 1}`;
      return img;
    }));
    viewer.showModal();
    viewerBody.scrollTop = 0;
  });
});
viewer?.querySelector('[data-close]')?.addEventListener('click', () => viewer.close());
viewer?.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
viewer?.addEventListener('close', () => viewerBody?.replaceChildren());
