'use strict';

(() => {
  const footer = document.querySelector('.site-footer');
  if (!footer) return;

  const config = window.FOOTER_CONFIG || {};
  const whatsapp = window.WHATSAPP_CONFIG?.phoneNumber || '';
  const mapsUrl = window.BUSINESS_CONFIG?.googleMapsLocationUrl || '';

  const safeText = (value, placeholder) => value || placeholder;
  const phoneText = config.phone || '[0372222877]';
  const emailText = config.email || '[kurunegala@dambulufurniture.lk]';
  const addressText = config.address || '[185 Suratissa Mawatha, Kurunegala]';

  const socialLabels = [
    ['facebook', 'Facebook', 'F'],
    ['instagram', 'Instagram', 'IG'],
    ['tiktok', 'TikTok', 'TT'],
    ['youtube', 'YouTube', 'YT'],
    ['pinterest', 'Pinterest', 'P']
  ];

  const socialLinks = (window.SOCIAL_LINKS || {});
  const socialHtml = socialLabels
    .filter(([key]) => socialLinks[key])
    .map(([key, label, short]) =>
      `<a href="${socialLinks[key]}" target="_blank" rel="noopener noreferrer" aria-label="${label}">${short}</a>`
    ).join('');

  const hoursHtml = Object.entries(config.openingHours || {}).map(([day, time]) =>
    `<li><span>${day}</span><strong>${time || '[Thursday, 9 AM–7 PM]'}</strong></li>`
  ).join('');

  const telHtml = config.phone
    ? `<a href="tel:${config.phone.replace(/\D/g, '')}">${phoneText}</a>`
    : `<span>${phoneText}</span>`;
  const mailHtml = config.email
    ? `<a href="mailto:${config.email}">${emailText}</a>`
    : `<span>${emailText}</span>`;
  const whatsappHtml = whatsapp
    ? `<a href="https://wa.me/${whatsapp}" target="_blank" rel="noopener noreferrer">WhatsApp: ${whatsapp}</a>`
    : `<span>[WHATSAPP NUMBER]</span>`;
  const mapsHtml = mapsUrl
    ? `<a href="${mapsUrl}" target="_blank" rel="noopener noreferrer">Google Maps</a>`
    : `<span>[GOOGLE MAPS LOCATION]</span>`;

  footer.innerHTML = `
    <div class="footer-newsletter">
      <div>
        <div class="section-kicker">STAY INSPIRED WITH DAMBULU FURNITURE</div>
        <h2>Design inspiration,<br><em>delivered thoughtfully.</em></h2>
        <p>Subscribe to receive the latest furniture collections and design inspiration.</p>
      </div>
      <form id="footerNewsletterForm" novalidate>
        <label class="sr-only" for="footerEmail">Email address</label>
        <input id="footerEmail" name="email" type="email" autocomplete="email" placeholder="Email address" required>
        <button type="submit">Subscribe</button>
        <p class="newsletter-status" role="status" aria-live="polite"></p>
      </form>
    </div>

    <div class="footer-main footer-premium">
      <section class="footer-brand-column" aria-label="Dambulu Furniture">
        <a class="footer-brand" href="index.html" aria-label="Dambulu Furniture home">
          <img src="assets/logo/dambulu-logo.png" alt="Dambulu Furniture Luxury Logo" width="175" height="120" loading="lazy">
        </a>
        <p>Discover beautifully crafted furniture designed to bring comfort, elegance and timeless style to your home and workspace.</p>
        <div class="footer-social" aria-label="Social media">${socialHtml || '<span class="social-placeholder">Social profiles will appear when configured</span>'}</div>
      </section>

      <nav class="footer-column" aria-label="Footer quick links">
        <h3>Quick Links</h3>
        <a href="index.html">Home</a>
        <a href="index.html#collections">Shop All</a>
        <a href="living-room.html">Living Room</a>
        <a href="bedroom.html">Bedroom</a>
        <a href="dining-room.html">Dining Room</a>
        <a href="office.html">Office Furniture</a>
        <a href="index.html#about">About Us</a>
        <a href="contact.html">Contact Us</a>
        <a href="reviews.html">Customer Reviews</a>
        <a href="index.html?cart=open" class="footer-cart-link">Shopping Cart</a>
      </nav>

      <section class="footer-column footer-hours">
        <h3>Opening Hours</h3>
        <ul>${hoursHtml}</ul>
      </section>

      <section class="footer-column footer-contact">
        <h3>Contact Us</h3>
        <dl>
          <div><dt>Address</dt><dd>${addressText}</dd></div>
          <div><dt>Phone</dt><dd>${telHtml}</dd></div>
          <div><dt>WhatsApp</dt><dd>${whatsappHtml}</dd></div>
          <div><dt>Email</dt><dd>${mailHtml}</dd></div>
          <div><dt>Location</dt><dd>${mapsHtml}</dd></div>
        </dl>
      </section>
    </div>

    <div class="footer-trust">
      <section><h3>Secure Shopping</h3><p>Customer Support · Shopping Assistance</p></section>
      <div class="footer-location-actions">
        ${mapsUrl ? `<a href="${mapsUrl}" target="_blank" rel="noopener noreferrer">View on Google Maps</a><a href="${window.BUSINESS_CONFIG.googleMapsDirectionsUrl}" target="_blank" rel="noopener noreferrer">Get Directions</a>` : ''}
      </div>
    </div>

    <nav class="footer-bottom-nav" aria-label="Legal and customer support">
      <a href="policies.html#privacy">Privacy Policy</a>
      <a href="policies.html#terms">Terms &amp; Conditions</a>
      <a href="policies.html#returns">Return &amp; Refund Policy</a>
      <a href="policies.html#shipping">Shipping &amp; Delivery Policy</a>
      <a href="policies.html#faq">FAQ</a>
    </nav>

    <div class="footer-copyright">
      <span>© <span id="footerYear"></span> DAMBULU FURNITURE. ALL RIGHTS RESERVED.</span>
      <span>Designed with elegance for modern living.</span>
    </div>
  `;

  const footerYear = document.getElementById('footerYear');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  const newsletterForm = document.getElementById('footerNewsletterForm');
  newsletterForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    const input = document.getElementById('footerEmail');
    const status = newsletterForm.querySelector('.newsletter-status');
    if (!input.checkValidity()) {
      status.textContent = 'Please enter a valid email address.';
      input.focus();
      return;
    }
    status.textContent = 'Newsletter service is not configured. Your email has not been submitted.';
  });

  const cartLink = footer.querySelector('.footer-cart-link');
  cartLink?.addEventListener('click', (event) => {
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
      event.preventDefault();
      document.getElementById('cartButton')?.click();
    }
  });

  const backToTop = document.createElement('button');
  backToTop.type = 'button';
  backToTop.className = 'back-to-top';
  backToTop.setAttribute('aria-label', 'Back to top');
  backToTop.textContent = '↑';
  document.body.appendChild(backToTop);

  const updateBackToTop = () => {
    backToTop.classList.toggle('visible', window.scrollY > 500);
  };
  window.addEventListener('scroll', updateBackToTop, { passive: true });
  updateBackToTop();
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  const isCartRequest = new URLSearchParams(window.location.search).get('cart') === 'open';
  if (isCartRequest) setTimeout(() => document.getElementById('cartButton')?.click(), 300);
})();
