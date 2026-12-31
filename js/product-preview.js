'use strict';

(() => {
  if (!Array.isArray(window.DAMBULU_PRODUCTS)) return;

  const modal = document.createElement('dialog');
  modal.className = 'product-preview-modal';
  modal.setAttribute('aria-label', 'Product preview');
  modal.innerHTML = `
    <button class="preview-close" type="button" aria-label="Close product preview">×</button>
    <div class="preview-shell">
      <section class="preview-gallery">
        <div class="preview-main-frame"><img class="preview-main-image" alt="" loading="lazy"></div>
        <div class="preview-thumbnails"></div>
        <div class="preview-nav">
          <button class="preview-prev" type="button" aria-label="Previous product image">← Previous</button>
          <button class="preview-fullscreen" type="button" aria-label="Toggle fullscreen gallery">Fullscreen</button>
          <button class="preview-next" type="button" aria-label="Next product image">Next →</button>
        </div>
      </section>
      <section class="preview-info">
        <div class="preview-kicker">Sample product</div>
        <h2 class="preview-name"></h2>
        <div class="preview-category"></div>
        <div class="preview-price">Price on request</div>
        <p class="preview-description"></p>
        <span class="preview-status"></span>
        <div class="preview-specifications"></div>
        <div class="preview-quantity" aria-label="Quantity selector">
          <button class="preview-minus" type="button" aria-label="Decrease quantity">−</button>
          <output class="preview-output">1</output>
          <button class="preview-plus" type="button" aria-label="Increase quantity">+</button>
        </div>
        <div class="preview-actions">
          <button class="preview-add" type="button">Add to Cart</button>
          <button class="preview-buy" type="button">Buy Now</button>
          <button class="preview-wishlist" type="button">Add to Wishlist</button>
          <button class="preview-whatsapp" type="button">Inquire About This Product</button>
        </div>
      </section>
      <section class="preview-related"><h3>You May Also Like</h3><div class="preview-related-grid"></div></section>
    </div>`;
  document.body.appendChild(modal);

  let activeProduct = null;
  let imageIndex = 0;
  let quantity = 1;
  let zoom = 1;
  let touchStartX = 0;

  const mainImage = modal.querySelector('.preview-main-image');
  const thumbnails = modal.querySelector('.preview-thumbnails');

  function showImage(index) {
    if (!activeProduct) return;
    imageIndex = (index + activeProduct.images.length) % activeProduct.images.length;
    zoom = 1;
    mainImage.style.opacity = '0';
    mainImage.src = activeProduct.images[imageIndex];
    mainImage.alt = `${activeProduct.name} - view ${imageIndex + 1}`;
    mainImage.onload = () => { mainImage.style.opacity = '1'; };
    thumbnails.querySelectorAll('.preview-thumbnail').forEach((button, buttonIndex) =>
      button.classList.toggle('active', buttonIndex === imageIndex)
    );
  }

  function openProduct(productOrId) {
    const product = typeof productOrId === 'string'
      ? window.findDambuluProduct(productOrId)
      : productOrId;
    if (!product) return;
    activeProduct = product;
    quantity = 1;
    modal.querySelector('.preview-output').textContent = '1';
    modal.querySelector('.preview-name').textContent = product.name;
    modal.querySelector('.preview-category').textContent = product.category;
    modal.querySelector('.preview-price').textContent = product.price ? `LKR ${product.price.toLocaleString('en-LK')}` : 'Price on request';
    modal.querySelector('.preview-description').textContent = product.description;
    modal.querySelector('.preview-status').textContent = product.availability || 'Availability: Enquiry required';

    const specs = modal.querySelector('.preview-specifications');
    specs.innerHTML = `<dl>${Object.entries(product.specifications).map(([key, value]) =>
      `<div><dt>${key.replace(/([A-Z])/g,' $1').replace(/^./, char => char.toUpperCase())}</dt><dd>${value}</dd></div>`
    ).join('')}</dl>`;

    thumbnails.innerHTML = product.images.map((image, index) =>
      `<button class="preview-thumbnail${index === 0 ? ' active' : ''}" type="button" data-image-index="${index}" aria-label="View ${product.name} image ${index + 1}">
        <img src="${image}" alt="" loading="lazy">
      </button>`
    ).join('');
    showImage(0);

    const related = (product.related || [])
      .map((id) => window.findDambuluProduct(id))
      .filter((item) => item && item.id !== product.id)
      .slice(0,4);
    modal.querySelector('.preview-related-grid').innerHTML = related.map((item) =>
      `<article class="preview-related-card"><button type="button" data-related-id="${item.id}"><img src="${item.images[0]}" alt="${item.name}" loading="lazy"><span>${item.name}<br>Price on request</span></button></article>`
    ).join('');

    modal.showModal();
  }

  thumbnails.addEventListener('click', (event) => {
    const button = event.target.closest('[data-image-index]');
    if (button) showImage(Number(button.dataset.imageIndex));
  });
  modal.querySelector('.preview-prev').addEventListener('click', () => showImage(imageIndex - 1));
  modal.querySelector('.preview-next').addEventListener('click', () => showImage(imageIndex + 1));
  modal.querySelector('.preview-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', (event) => { if (event.target === modal) modal.close(); });

  modal.addEventListener('keydown', (event) => {
    if (!modal.open) return;
    if (event.key === 'ArrowLeft') showImage(imageIndex - 1);
    if (event.key === 'ArrowRight') showImage(imageIndex + 1);
  });

  modal.querySelector('.preview-main-frame').addEventListener('wheel', (event) => {
    event.preventDefault();
    zoom = Math.max(1, Math.min(2.5, zoom + (event.deltaY < 0 ? .1 : -.1)));
    mainImage.style.transform = `scale(${zoom})`;
  }, { passive:false });
  modal.querySelector('.preview-main-frame').addEventListener('click', () => {
    zoom = zoom > 1 ? 1 : 1.8;
    mainImage.style.transform = `scale(${zoom})`;
  });
  modal.querySelector('.preview-fullscreen').addEventListener('click', () => {
    if (modal.requestFullscreen) modal.requestFullscreen().catch(() => {});
  });

  mainImage.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive:true });
  mainImage.addEventListener('touchend', (event) => {
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 45) showImage(imageIndex + (delta < 0 ? 1 : -1));
  }, { passive:true });

  modal.querySelector('.preview-minus').addEventListener('click', () => {
    quantity = Math.max(1, quantity - 1);
    modal.querySelector('.preview-output').textContent = String(quantity);
  });
  modal.querySelector('.preview-plus').addEventListener('click', () => {
    quantity += 1;
    modal.querySelector('.preview-output').textContent = String(quantity);
  });

  function addActiveProduct(openCart) {
    if (!activeProduct) return;
    const cart = JSON.parse(localStorage.getItem('dambulu-cart') || '[]');
    for (let index = 0; index < quantity; index += 1) cart.push(activeProduct.name);
    localStorage.setItem('dambulu-cart', JSON.stringify(cart));
    document.getElementById('cartCount')?.replaceChildren(String(cart.length));
    window.dispatchEvent(new CustomEvent('dambulu-cart-updated', {detail:{cart}}));
    modal.close();
    if (openCart) document.getElementById('cartButton')?.click();
  }
  modal.querySelector('.preview-add').addEventListener('click', () => addActiveProduct(false));
  modal.querySelector('.preview-buy').addEventListener('click', () => {
    addActiveProduct(false);
    window.location.href = 'checkout.html';
  });

  modal.querySelector('.preview-wishlist').addEventListener('click', (event) => {
    event.currentTarget.textContent = event.currentTarget.textContent === 'Added to Wishlist' ? 'Add to Wishlist' : 'Added to Wishlist';
  });

  modal.querySelector('.preview-whatsapp').addEventListener('click', () => {
    if (!activeProduct) return;
    const config = window.WHATSAPP_CONFIG || {};
    const number = config.phoneNumber || config.businessNumber || '';
    if (!/^94\d{9}$/.test(number)) {
      alert('Please configure a valid Sri Lankan WhatsApp number.');
      return;
    }
    const message =
      `Hello ${config.businessName || 'Dambulu Furniture'},\n\n` +
      `I am interested in this product:\nProduct Name: ${activeProduct.name}\nProduct ID: ${activeProduct.id}\nCategory: ${activeProduct.category}\nPrice: ${activeProduct.price ? `LKR ${activeProduct.price}` : 'Price on request'}\nQuantity: ${quantity}\nProduct Page: ${window.location.href}\n\nPlease provide more information.`;
    window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`,'_blank','noopener,noreferrer');
  });

  modal.querySelector('.preview-related-grid').addEventListener('click', (event) => {
    const button = event.target.closest('[data-related-id]');
    if (button) openProduct(button.dataset.relatedId);
  });

  function inferProduct(element) {
    const card = element.closest('.product-card');
    if (!card) return null;
    const name = card.dataset.name || card.querySelector('h3')?.textContent;
    return window.findDambuluProduct(name);
  }

  document.querySelectorAll('.product-card').forEach((card) => {
    card.querySelectorAll('.product-art,.category-product-image,h3,.quick-view').forEach((element) => {
      element.style.cursor = 'pointer';
      element.addEventListener('click', (event) => {
        if (element.classList.contains('wishlist-toggle')) return;
        event.preventDefault();
        openProduct(inferProduct(element));
      });
    });
  });

  window.openDambuluProductPreview = openProduct;
})();
