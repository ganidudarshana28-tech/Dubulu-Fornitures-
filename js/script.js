'use strict';

const header = document.getElementById('siteHeader');
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');

function updateHeader() {
  header?.classList.toggle('scrolled', window.scrollY > 24);
}
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

menuToggle?.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
  mainNav?.classList.toggle('open', !isOpen);
});

mainNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
    menuToggle?.setAttribute('aria-label', 'Open navigation');
  });
});

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// If the hero video file is not present, the CSS background remains as a visual fallback.
const heroVideo = document.querySelector('.hero-video');
heroVideo?.addEventListener('error', () => heroVideo.remove());

const cartDrawer = document.getElementById('cartDrawer');
const cartButton = document.getElementById('cartButton');
const cartClose = document.getElementById('cartClose');
const pageOverlay = document.getElementById('pageOverlay');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const toast = document.getElementById('toast');
let toastTimer;

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('dambulu-cart') || '[]');
  } catch {
    return [];
  }
}

function saveCart(items) {
  localStorage.setItem('dambulu-cart', JSON.stringify(items));
  renderCart();

  window.addEventListener('dambulu-cart-updated', renderCart);
}

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('open');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('open'), 2200);
}

function setCartOpen(open) {
  cartDrawer?.classList.toggle('open', open);
  cartDrawer?.setAttribute('aria-hidden', String(!open));
  pageOverlay?.classList.toggle('open', open);
}

function renderCart() {
  const items = getCart();
  if (cartCount) cartCount.textContent = String(items.length);
  if (!cartItems) return;
  if (!items.length) {
    cartItems.innerHTML = '<p class="cart-empty">Your bag is currently empty.</p>';
    return;
  }
  cartItems.innerHTML = items.map((item, index) =>
    `<div class="cart-item"><div><strong>${item}</strong><br><small>Demonstration item</small></div><button type="button" data-remove-cart="${index}" aria-label="Remove ${item}">Remove</button></div>`
  ).join('');
}

cartButton?.addEventListener('click', () => setCartOpen(true));
cartClose?.addEventListener('click', () => setCartOpen(false));
pageOverlay?.addEventListener('click', () => setCartOpen(false));

cartItems?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove-cart]');
  if (!button) return;
  const items = getCart();
  const removed = items.splice(Number(button.dataset.removeCart), 1)[0];
  saveCart(items);
  showToast(`${removed} removed`);
});

document.querySelectorAll('.add-to-cart').forEach((button) => {
  button.addEventListener('click', () => {
    const items = getCart();
    items.push(button.dataset.product);
    saveCart(items);
    showToast(`${button.dataset.product} added to your bag`);
  });
});

renderCart();

const searchPanel = document.getElementById('searchPanel');
const searchButton = document.getElementById('searchButton');
const searchClose = document.getElementById('searchClose');
const searchForm = document.getElementById('searchForm');
const productSearch = document.getElementById('productSearch');

function setSearchOpen(open) {
  searchPanel?.classList.toggle('open', open);
  searchPanel?.setAttribute('aria-hidden', String(!open));
  if (open) setTimeout(() => productSearch?.focus(), 250);
}

searchButton?.addEventListener('click', () => setSearchOpen(!searchPanel?.classList.contains('open')));
searchClose?.addEventListener('click', () => setSearchOpen(false));

searchForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const query = productSearch.value.trim().toLowerCase();
  document.querySelectorAll('.product-card').forEach((card) => {
    const name = (card.dataset.name || card.querySelector('h3')?.textContent || '').toLowerCase();
    card.classList.toggle('hidden', Boolean(query) && !name.includes(query));
  });
  setSearchOpen(false);
  document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth' });
});

document.querySelectorAll('.filter-button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter-button').forEach((item) => item.classList.remove('active'));
    button.classList.add('active');
    document.querySelectorAll('.product-card').forEach((card) => {
      card.classList.toggle('hidden', button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter);
    });
  });
});

document.querySelectorAll('.wishlist-toggle').forEach((button) => {
  button.addEventListener('click', () => {
    button.classList.toggle('active');
    button.textContent = button.classList.contains('active') ? '♥' : '♡';
    showToast(button.classList.contains('active') ? 'Added to wishlist' : 'Removed from wishlist');
  });
});

const quickViewModal = document.getElementById('quickViewModal');
const quickViewName = document.getElementById('quickViewName');
const modalAddToCart = document.getElementById('modalAddToCart');
let selectedProduct = '';

document.querySelectorAll('.quick-view').forEach((button) => {
  button.addEventListener('click', () => {
    selectedProduct = button.dataset.product;
    if (quickViewName) quickViewName.textContent = selectedProduct;
    quickViewModal?.showModal();
  });
});

document.getElementById('quickViewClose')?.addEventListener('click', () => quickViewModal?.close());
modalAddToCart?.addEventListener('click', () => {
  if (!selectedProduct) return;
  const items = getCart();
  items.push(selectedProduct);
  saveCart(items);
  showToast(`${selectedProduct} added to your bag`);
  quickViewModal?.close();
});

document.getElementById('newsletterForm')?.addEventListener('submit', (event) => {
  event.preventDefault();
  event.currentTarget.reset();
  showToast('Thank you for subscribing');
});

const galleryImages = Array.from(document.querySelectorAll('.category-product-image'));

if (galleryImages.length) {
  const lightbox = document.createElement('dialog');
  lightbox.className = 'image-lightbox';
  lightbox.innerHTML = `
    <button class="lightbox-close" type="button" aria-label="Close image preview">×</button>
    <button class="lightbox-prev" type="button" aria-label="Previous image">‹</button>
    <img class="lightbox-image" alt="">
    <button class="lightbox-next" type="button" aria-label="Next image">›</button>
    <div class="lightbox-caption" aria-live="polite"></div>
  `;
  document.body.appendChild(lightbox);

  const lightboxImage = lightbox.querySelector('.lightbox-image');
  const lightboxCaption = lightbox.querySelector('.lightbox-caption');
  let galleryIndex = 0;

  function getGallerySource(element) {
    const background = getComputedStyle(element).backgroundImage;
    const match = background.match(/url\(["']?(.*?)["']?\)/);
    return match ? match[1] : '';
  }

  function showGalleryImage(index) {
    galleryIndex = (index + galleryImages.length) % galleryImages.length;
    const source = getGallerySource(galleryImages[galleryIndex]);
    const name = galleryImages[galleryIndex].parentElement?.querySelector('h3')?.textContent || 'Furniture image';
    lightboxImage.src = source;
    lightboxImage.alt = name;
    lightboxCaption.textContent = `${name} — ${galleryIndex + 1} / ${galleryImages.length}`;
  }

  galleryImages.forEach((image, index) => {
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', 'Open furniture image preview');
    const open = () => {
      showGalleryImage(index);
      lightbox.showModal();
    };
    image.addEventListener('click', open);
    image.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        open();
      }
    });
  });

  lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
  lightbox.querySelector('.lightbox-prev').addEventListener('click', () => showGalleryImage(galleryIndex - 1));
  lightbox.querySelector('.lightbox-next').addEventListener('click', () => showGalleryImage(galleryIndex + 1));
  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showGalleryImage(galleryIndex - 1);
    if (event.key === 'ArrowRight') showGalleryImage(galleryIndex + 1);
  });
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
  });
}

const mapsConfig = window.BUSINESS_CONFIG;
if (mapsConfig) {
  document.querySelectorAll('.maps-directions').forEach((link) => {
    link.href = mapsConfig.googleMapsDirectionsUrl;
  });
  document.querySelectorAll('.map-location-link').forEach((link) => {
    link.href = mapsConfig.googleMapsLocationUrl;
  });
  document.querySelectorAll('.google-map-embed').forEach((iframe) => {
    iframe.src = mapsConfig.googleMapsEmbedUrl;
  });
}
