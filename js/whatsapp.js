'use strict';

(() => {
  const config = window.WHATSAPP_CONFIG || {};
  const mapLocation = window.BUSINESS_CONFIG?.googleMapsLocationUrl || 'https://maps.app.goo.gl/su1LU9uThywGsc4a8';

  const icon = `
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16.04 3A12.9 12.9 0 0 0 5.2 22.16L3.5 28.6l6.62-1.74A12.98 12.98 0 1 0 16.04 3Zm7.6 18.5c-.32.9-1.88 1.72-2.62 1.83-.67.1-1.54.15-2.48-.15-.57-.18-1.31-.42-2.25-.83a10.85 10.85 0 0 1-4.16-3.68A4.78 4.78 0 0 1 11.1 15.6c-.44-.58-.05-.9.25-1.2l.66-.76c.22-.24.29-.42.44-.7.15-.29.07-.54-.04-.76l-1.07-2.58c-.28-.68-.57-.58-.78-.59h-.67c-.24 0-.61.09-.93.43-.32.34-1.22 1.19-1.22 2.9 0 1.72 1.25 3.38 1.42 3.61.17.22 2.45 3.74 5.94 5.24.83.36 1.48.57 1.98.73.83.26 1.59.22 2.19.13.67-.1 1.88-.77 2.15-1.51.27-.74.27-1.38.19-1.51-.08-.14-.31-.22-.64-.39Z"/>
    </svg>`;

  const quickActions = [
    ['Furniture Price Inquiry', 'Hello Dambulu Furniture, I would like to know the prices of your furniture collections.'],
    ['Product Availability', 'Hello, is this furniture product currently available? Please provide availability details.'],
    ['Place an Order', 'Hello Dambulu Furniture, I would like to place an order and confirm product availability.'],
    ['Delivery Information', 'Hello, I would like to know about your furniture delivery services, delivery areas and charges.'],
    ['Custom Furniture Inquiry', 'Hello Dambulu Furniture, I am interested in ordering custom-made furniture. Could you please provide more details?'],
    ['Showroom Location', `Hello Dambulu Furniture, could you please share showroom directions? Location: ${mapLocation}`],
    ['Talk to Customer Support', 'Hello Dambulu Furniture, I need assistance regarding your products and services.']
  ];

  function validateWhatsAppNumber(number) {
    if (typeof number !== 'string') return false;
    const digits = number.replace(/\D/g, '');
    return /^94\d{9}$/.test(digits);
  }

  function generateWhatsAppURL(message) {
    const number = String(config.phoneNumber || config.businessNumber || '').replace(/\D/g, '');
    if (!validateWhatsAppNumber(number)) return null;
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  }

  function showConfigurationNotice() {
    const toast = document.querySelector('.whatsapp-toast');
    if (!toast) return;
    toast.textContent = 'WhatsApp number is not configured. Please add the verified business number in js/config.js.';
    toast.classList.add('open');
    setTimeout(() => toast.classList.remove('open'), 4500);
  }

  function openWhatsAppChat(message) {
    const url = generateWhatsAppURL(message);
    if (!url) {
      showConfigurationNotice();
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function sendProductEnquiry(product) {
    const name = product.name || 'Furniture product';
    const category = product.category || 'Furniture';
    const price = product.price || 'Price on request';
    const productId = product.id ? `Product ID: ${product.id}\n` : '';
    const message =
      `Hello ${config.businessName || 'Dambulu Furniture'},\n\n` +
      `I am interested in the following product:\n\n` +
      `Product Name: ${name}\n` +
      `Product Category: ${category}\n` +
      `Product Price: ${price}\n` +
      productId +
      `Product Page: ${window.location.href}\n\n` +
      `Could you please provide more information about this product?\n\nThank you.`;
    openWhatsAppChat(message);
  }

  function sendCartEnquiry() {
    let cart = [];
    try {
      cart = JSON.parse(localStorage.getItem('dambulu-cart') || '[]');
    } catch {
      cart = [];
    }
    if (!cart.length) {
      const existingToast = document.querySelector('.whatsapp-toast');
      if (existingToast) existingToast.textContent = 'Your demonstration bag is empty.';
      if (existingToast) {
        existingToast.classList.add('open');
        setTimeout(() => existingToast.classList.remove('open'), 3000);
      }
      return;
    }
    const items = cart.map((item, index) => `${index + 1}. ${item}\nQuantity: 1\nPrice: Price on request`).join('\n\n');
    const message =
      `Hello ${config.businessName || 'Dambulu Furniture'},\n\n` +
      `I would like to inquire about placing an order.\n\nMy Cart Items:\n\n${items}\n\n` +
      `Please confirm product availability and delivery details.\n\nThank you.`;
    openWhatsAppChat(message);
  }

  const floatButton = document.createElement('button');
  floatButton.type = 'button';
  floatButton.className = 'whatsapp-float';
  floatButton.dataset.tooltip = 'Chat With Us';
  floatButton.setAttribute('aria-label', 'Open WhatsApp chat');
  floatButton.setAttribute('aria-expanded', 'false');
  floatButton.innerHTML = icon;

  const chat = document.createElement('section');
  chat.className = 'whatsapp-chat';
  chat.setAttribute('role', 'dialog');
  chat.setAttribute('aria-label', 'WhatsApp chat options');
  chat.setAttribute('aria-hidden', 'true');
  chat.innerHTML = `
    <header class="whatsapp-chat-header">
      ${icon}
      <div><strong>${config.businessName || 'DAMBULU FURNITURE'}</strong><span>WhatsApp customer support</span></div>
      <button class="whatsapp-chat-close" type="button" aria-label="Close WhatsApp chat">×</button>
    </header>
    <div class="whatsapp-chat-body">
      <p class="whatsapp-welcome">Welcome to Dambulu Furniture!\n\nThank you for visiting our website. How can we help you today?</p>
      <div class="whatsapp-actions">
        ${quickActions.map(([label, message]) => `<button class="whatsapp-action" type="button" data-message="${encodeURIComponent(message)}">${label}</button>`).join('')}
      </div>
    </div>`;

  const toast = document.createElement('div');
  toast.className = 'whatsapp-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');

  document.body.append(floatButton, chat, toast);

  function setChatOpen(open) {
    chat.classList.toggle('open', open);
    chat.setAttribute('aria-hidden', String(!open));
    floatButton.setAttribute('aria-expanded', String(open));
    if (open) chat.querySelector('.whatsapp-chat-close')?.focus();
  }

  floatButton.addEventListener('click', () => setChatOpen(!chat.classList.contains('open')));
  chat.querySelector('.whatsapp-chat-close').addEventListener('click', () => {
    setChatOpen(false);
    floatButton.focus();
  });
  chat.querySelectorAll('.whatsapp-action').forEach((button) => {
    button.addEventListener('click', () => openWhatsAppChat(decodeURIComponent(button.dataset.message)));
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && chat.classList.contains('open')) {
      setChatOpen(false);
      floatButton.focus();
    }
  });

  document.querySelectorAll('.add-to-cart').forEach((button) => {
    button.dataset.whatsappReady = 'true';
  });
  document.querySelectorAll('.product-card').forEach((card) => {
    if (card.querySelector('.whatsapp-inquire')) return;
    const name = card.dataset.name || card.querySelector('h3')?.textContent || 'Furniture product';
    const category = card.dataset.category || card.querySelector('.product-meta p')?.textContent || 'Furniture';
    const price = card.querySelector('.demo-price')?.textContent || 'Price on request';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'whatsapp-inquire';
    button.dataset.whatsappProduct = name;
    button.dataset.whatsappCategory = category;
    button.dataset.whatsappPrice = price;
    button.dataset.whatsappId = card.dataset.productId || '';
    button.textContent = 'INQUIRE ON WHATSAPP';

    const actions = card.querySelector('.product-actions');
    if (actions) actions.appendChild(button);
  });

  document.querySelectorAll('[data-whatsapp-product]').forEach((button) => {
    button.addEventListener('click', () => sendProductEnquiry({
      name: button.dataset.whatsappProduct,
      category: button.dataset.whatsappCategory,
      price: button.dataset.whatsappPrice,
      id: button.dataset.whatsappId
    }));
  });

  const cartEnquiry = document.getElementById('cartEnquiry');
  cartEnquiry?.addEventListener('click', (event) => {
    event.preventDefault();
    sendCartEnquiry();
  });

  window.DambuluWhatsApp = Object.freeze({
    validateWhatsAppNumber,
    generateWhatsAppURL,
    openWhatsAppChat,
    sendProductEnquiry,
    sendCartEnquiry
  });

  const generalMessage = `Hello ${config.businessName || 'Dambulu Furniture'}, I would like to make a furniture inquiry.`;
  const generalUrl = generateWhatsAppURL(generalMessage);

  if (generalUrl) {
    const headerNav = document.querySelector('.main-nav');
    if (headerNav) {
      const headerLink = document.createElement('a');
      headerLink.className = 'nav-link whatsapp-header-link';
      headerLink.href = generalUrl;
      headerLink.target = '_blank';
      headerLink.rel = 'noopener';
      headerLink.textContent = 'WhatsApp';
      headerLink.setAttribute('aria-label', 'Chat with Dambulu Furniture on WhatsApp');
      headerNav.appendChild(headerLink);
    }

    const footerMain = document.querySelector('.footer-main');
    if (footerMain) {
      const footerLink = document.createElement('a');
      footerLink.className = 'footer-link whatsapp-footer-link';
      footerLink.href = generalUrl;
      footerLink.target = '_blank';
      footerLink.rel = 'noopener';
      footerLink.textContent = 'WhatsApp Chat ↗';
      footerMain.appendChild(footerLink);
    }
  }
})();
