/* ========================================= */
/* LOCALLOGIC — app.js                       */
/* ========================================= */

/* ========================================= */
/* TOAST NOTIFICATION SYSTEM                 */
/* ========================================= */

function showToast(message, type = 'info', duration = 3000){
  let toast = document.getElementById('toast');
  if(!toast){
    toast = document.createElement('div');
    toast.id = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = `show ${type}`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.className = toast.className.replace('show','').trim();
  }, duration);
}

/* ========================================= */
/* LOCAL STORAGE HELPERS                     */
/* ========================================= */

function getStore(key, fallback = null){
  try{
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch(e){ return fallback; }
}

function setStore(key, value){
  try{ localStorage.setItem(key, JSON.stringify(value)); }
  catch(e){}
}

/* ========================================= */
/* SESSION / AUTH STATE                      */
/* ========================================= */

function getSession(){
  return getStore('ll_session', null);
}

function setSession(role, userData){
  setStore('ll_session', { role, user: userData, loggedAt: Date.now() });
}

function clearSession(){
  localStorage.removeItem('ll_session');
}

function requireAuth(role){
  const session = getSession();
  if(!session){
    window.location.href = role === 'seller' ? 'seller-login.html' : 'buyer-login.html';
    return false;
  }
  return true;
}

/* ========================================= */
/* NAVIGATION HELPERS                        */
/* ========================================= */

function openSellerProfile(){ window.location.href = 'seller-profile.html'; }
function openBuyerProfile(){ window.location.href = 'buyer-profile.html'; }
function openMySellerProfile(){ window.location.href = 'my-seller-profile.html'; }
function openMyBuyerProfile(){ window.location.href = 'my-buyer-profile.html'; }
function goBuyerHome(){ window.location.href = 'buyer-home.html'; }
function goSellerHome(){ window.location.href = 'seller-home.html'; }
function openProduct(productId){ window.location.href = `product.html${productId ? '?id=' + productId : ''}`; }
function goUpload(){ window.location.href = 'upload.html'; }
function goWishlist(){ window.location.href = 'wishlist.html'; }
function goOrders(){ window.location.href = 'orders.html'; }
function goNotifications(){ window.location.href = 'notifications.html'; }
function goAnalytics(){ window.location.href = 'analytics.html'; }
function goCheckout(){ window.location.href = 'checkout.html'; }

function goBack(){
  if(window.history.length > 1){ window.history.back(); }
  else { window.location.href = 'index.html'; }
}

/* ========================================= */
/* SCROLL TO PRODUCTS                        */
/* ========================================= */

function scrollToProducts(){
  const section = document.getElementById('productsSection');
  if(section){ section.scrollIntoView({ behavior:'smooth' }); }
}

/* ========================================= */
/* WISHLIST (localStorage)                   */
/* ========================================= */

function getWishlist(){
  return getStore('ll_wishlist', []);
}

function toggleSave(button, productId){
  const list = getWishlist();
  const id = productId || button.closest('.product-card')?.dataset.id || 'unknown';
  const idx = list.indexOf(id);

  if(button.classList.contains('saved')){
    button.classList.remove('saved');
    button.innerHTML = '🤍 Save';
    if(idx > -1) list.splice(idx, 1);
    showToast('Removed from wishlist', 'info');
  } else {
    button.classList.add('saved');
    button.innerHTML = '💙 Saved';
    if(idx === -1) list.push(id);
    showToast('Added to wishlist! ❤️', 'success');
  }
  setStore('ll_wishlist', list);

  // update notification dot
  updateWishlistCount();
}

function updateWishlistCount(){
  const count = getWishlist().length;
  const dot = document.getElementById('wishlistDot');
  if(dot){ dot.style.display = count > 0 ? 'block' : 'none'; }
  const badge = document.getElementById('wishlistCount');
  if(badge){ badge.textContent = count; }
}

/* ========================================= */
/* LIKES                                     */
/* ========================================= */

function getLikes(){
  return getStore('ll_likes', []);
}

function toggleLike(button, productId){
  const list = getLikes();
  const id = productId || button.closest('.product-card')?.dataset.id || 'unknown';
  const idx = list.indexOf(id);

  if(button.classList.contains('liked')){
    button.classList.remove('liked');
    button.innerHTML = '❤️ Like';
    if(idx > -1) list.splice(idx, 1);
  } else {
    button.classList.add('liked');
    button.innerHTML = '💖 Liked';
    if(idx === -1) list.push(id);
    showToast('Liked! 💖', 'success');
  }
  setStore('ll_likes', list);
}

/* ========================================= */
/* FOLLOW SELLER                             */
/* ========================================= */

function getFollowing(){
  return getStore('ll_following', []);
}

function followSeller(button, sellerId){
  const list = getFollowing();
  const id = sellerId || 'seller1';
  const idx = list.indexOf(id);

  if(button.classList.contains('following')){
    button.classList.remove('following');
    button.innerHTML = 'Follow';
    if(idx > -1) list.splice(idx, 1);
    showToast('Unfollowed seller', 'info');
  } else {
    button.classList.add('following');
    button.innerHTML = '✓ Following';
    if(idx === -1) list.push(id);
    showToast('Now following this seller! 🎉', 'success');
  }
  setStore('ll_following', list);
}

/* ========================================= */
/* BUY NOW / ORDER POPUP                     */
/* ========================================= */

function buyNow(){
  window.location.href = 'checkout.html';
}

function openBuyModal(){
  const modal = document.getElementById('buyModal');
  if(modal) modal.style.display = 'flex';
}

function closeBuyModal(){
  const modal = document.getElementById('buyModal');
  if(modal) modal.style.display = 'none';
}

function closePopup(){
  const popup = document.getElementById('buyPopup');
  if(popup) popup.style.display = 'none';
}

function completePayment(){
  // Save order to localStorage
  const orders = getStore('ll_orders', []);
  orders.unshift({
    id: 'ORD' + Date.now(),
    product: 'Handmade Lamp',
    seller: 'UrbanCraft',
    price: 1499,
    status: 'confirmed',
    date: new Date().toLocaleDateString('en-IN'),
    image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4'
  });
  setStore('ll_orders', orders);

  closeBuyModal();
  showToast('Order placed successfully! 🎉', 'success', 4000);

  const popup = document.getElementById('buyPopup');
  if(popup) popup.style.display = 'flex';
}

/* ========================================= */
/* PRODUCT IMAGE GALLERY                     */
/* ========================================= */

function changeImage(thumb){
  const main = document.getElementById('mainProductImage');
  if(main){
    main.src = thumb.src;
    // Active class
    document.querySelectorAll('.gallery img').forEach(img => img.classList.remove('active'));
    thumb.classList.add('active');
  }
}

/* ========================================= */
/* PRODUCT UPLOAD                            */
/* ========================================= */

function uploadProduct(){
  const name = document.querySelector('input[placeholder="Product Name"]')?.value.trim();
  const price = document.querySelector('input[placeholder="Price ₹"]')?.value.trim();
  const category = document.querySelector('input[placeholder="Category"], select[name="category"]')?.value.trim();
  const description = document.querySelector('textarea')?.value.trim();

  if(!name){ showToast('Please enter product name', 'error'); return; }
  if(!price){ showToast('Please enter product price', 'error'); return; }
  if(!description){ showToast('Please add a product description', 'error'); return; }

  // Save to localStorage
  const products = getStore('ll_my_products', []);
  products.unshift({
    id: 'PRD' + Date.now(),
    name,
    price: parseInt(price),
    category: category || 'General',
    description,
    likes: 0,
    views: 0,
    date: new Date().toLocaleDateString('en-IN')
  });
  setStore('ll_my_products', products);

  showToast('Product uploaded successfully! 🚀', 'success', 3500);
  setTimeout(() => window.location.href = 'my-seller-profile.html', 2000);
}

/* ========================================= */
/* PREVIEW IMAGES                            */
/* ========================================= */

function previewProfile(event){
  const image = document.getElementById('profilePreview');
  if(image && event.target.files[0]){
    image.src = URL.createObjectURL(event.target.files[0]);
  }
}

function previewProduct(event){
  const image = document.getElementById('productPreview');
  if(image && event.target.files[0]){
    image.src = URL.createObjectURL(event.target.files[0]);
  }
}

/* ========================================= */
/* EDIT PROFILE                              */
/* ========================================= */

function enableEdit(){
  const editable = document.querySelectorAll('.editable');
  editable.forEach(item => {
    item.contentEditable = true;
    item.style.border = '2px dashed var(--accent)';
    item.style.borderRadius = '10px';
    item.style.padding = '6px 10px';
    item.style.outline = 'none';
  });
  showToast('Edit mode enabled — click on fields to edit', 'info');
}

function saveProfile(){
  const editable = document.querySelectorAll('.editable');
  const profileData = {};

  editable.forEach(item => {
    item.contentEditable = false;
    item.style.border = 'none';
    item.style.padding = '';
    profileData[item.dataset.field || item.className] = item.textContent.trim();
  });

  // Persist
  const session = getSession();
  if(session){
    session.user = { ...session.user, ...profileData };
    setStore('ll_session', session);
  }

  showToast('Profile saved successfully! ✓', 'success');
}

/* ========================================= */
/* SEARCH PRODUCTS                           */
/* ========================================= */

function searchProducts(){
  const input = document.getElementById('searchInput');
  if(!input) return;
  const query = input.value.toLowerCase().trim();
  const cards = document.querySelectorAll('.product-card');
  let visible = 0;

  cards.forEach(card => {
    const title = card.innerText.toLowerCase();
    const match = !query || title.includes(query);
    card.style.display = match ? 'block' : 'none';
    if(match) visible++;
  });

  // Show no-results message
  let noResults = document.getElementById('noResults');
  if(!noResults){
    noResults = document.createElement('div');
    noResults.id = 'noResults';
    noResults.style.cssText = 'text-align:center;padding:50px;color:#4A7FA7;font-size:18px;font-weight:600;grid-column:1/-1;display:none;';
    noResults.textContent = '🔍 No products found for "' + query + '"';
    const grid = document.querySelector('.product-grid');
    if(grid) grid.appendChild(noResults);
  }

  noResults.textContent = `🔍 No products found for "${query}"`;
  noResults.style.display = (visible === 0 && query) ? 'block' : 'none';
}

/* ========================================= */
/* LOGIN VALIDATION                          */
/* ========================================= */

function handleBuyerLogin(){
  const email = document.querySelector('input[type="email"]')?.value.trim();
  const pass = document.querySelector('input[type="password"]')?.value.trim();

  if(!email){ showToast('Please enter your email', 'error'); return; }
  if(!pass){ showToast('Please enter your password', 'error'); return; }
  if(!email.includes('@')){ showToast('Please enter a valid email', 'error'); return; }

  setSession('buyer', { email, name: email.split('@')[0] });
  showToast('Login successful! Welcome back 👋', 'success');
  setTimeout(() => window.location.href = 'buyer-home.html', 1200);
}

function handleSellerLogin(){
  const email = document.querySelector('input[type="email"]')?.value.trim();
  const pass = document.querySelector('input[type="password"]')?.value.trim();

  if(!email){ showToast('Please enter your business email', 'error'); return; }
  if(!pass){ showToast('Please enter your password', 'error'); return; }

  setSession('seller', { email, shopName: 'My Shop' });
  showToast('Welcome back to your dashboard! 🏪', 'success');
  setTimeout(() => window.location.href = 'seller-home.html', 1200);
}

/* ========================================= */
/* SIGNUP VALIDATION                         */
/* ========================================= */

function handleBuyerSignup(){
  const inputs = document.querySelectorAll('form input');
  let name, email, pass, confirm;

  inputs.forEach(inp => {
    if(inp.placeholder.includes('Full Name')) name = inp.value.trim();
    if(inp.type === 'email') email = inp.value.trim();
    if(inp.placeholder.includes('Create Password')) pass = inp.value;
    if(inp.placeholder.includes('Confirm Password')) confirm = inp.value;
  });

  if(!name){ showToast('Please enter your full name', 'error'); return; }
  if(!email || !email.includes('@')){ showToast('Please enter a valid email', 'error'); return; }
  if(!pass || pass.length < 6){ showToast('Password must be at least 6 characters', 'error'); return; }
  if(pass !== confirm){ showToast('Passwords do not match', 'error'); return; }

  setSession('buyer', { email, name });
  showToast('Account created! Welcome to LocalLogic 🎉', 'success');
  setTimeout(() => window.location.href = 'buyer-home.html', 1400);
}

function handleSellerSignup(){
  const shopInput = document.querySelector('input[placeholder="Shop Name"]');
  const emailInput = document.querySelector('input[type="email"]');
  const passInput = document.querySelector('input[placeholder="Create Password"]');
  const confirmInput = document.querySelector('input[placeholder="Confirm Password"]');
  const checkbox = document.querySelector('input[type="checkbox"]');

  const shopName = shopInput?.value.trim();
  const email = emailInput?.value.trim();
  const pass = passInput?.value;
  const confirm = confirmInput?.value;

  if(!shopName){ showToast('Please enter your shop name', 'error'); return; }
  if(!email || !email.includes('@')){ showToast('Please enter a valid business email', 'error'); return; }
  if(!pass || pass.length < 6){ showToast('Password must be at least 6 characters', 'error'); return; }
  if(pass !== confirm){ showToast('Passwords do not match', 'error'); return; }
  if(checkbox && !checkbox.checked){ showToast('Please confirm your shop details are valid', 'error'); return; }

  setSession('seller', { email, shopName });
  showToast('Seller account created! Let\'s start selling 🚀', 'success');
  setTimeout(() => window.location.href = 'seller-home.html', 1400);
}

/* ========================================= */
/* FAKE GOOGLE LOGIN                         */
/* ========================================= */

function googleLogin(role){
  showToast('Signing in with Google...', 'info');
  setTimeout(() => {
    if(role === 'buyer'){
      setSession('buyer', { email: 'buyer@gmail.com', name: 'Aryan Sharma' });
      window.location.href = 'buyer-home.html';
    } else {
      setSession('seller', { email: 'seller@gmail.com', shopName: 'UrbanCraft' });
      window.location.href = 'seller-home.html';
    }
  }, 1000);
}

/* ========================================= */
/* LOGOUT                                    */
/* ========================================= */

function logout(){
  clearSession();
  showToast('Logged out successfully', 'info');
  setTimeout(() => window.location.href = 'index.html', 900);
}

/* ========================================= */
/* CHECKOUT PAYMENT METHODS                  */
/* ========================================= */

let selectedPayment = null;

function selectPayment(method, btn){
  selectedPayment = method;
  document.querySelectorAll('.payment-method-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
}

function placeOrder(){
  if(!selectedPayment){
    showToast('Please select a payment method', 'error');
    return;
  }

  const orders = getStore('ll_orders', []);
  orders.unshift({
    id: 'ORD' + Date.now(),
    product: 'Handmade Lamp',
    seller: 'UrbanCraft',
    price: 1499,
    status: 'confirmed',
    payment: selectedPayment,
    date: new Date().toLocaleDateString('en-IN'),
    image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4'
  });
  setStore('ll_orders', orders);

  showToast('Order placed successfully! 🎉', 'success', 4000);

  const successPopup = document.getElementById('orderSuccessPopup');
  if(successPopup) successPopup.style.display = 'flex';
}

/* ========================================= */
/* NOTIFICATION MARK AS READ                 */
/* ========================================= */

function markAllRead(){
  document.querySelectorAll('.notif-item.unread').forEach(n => n.classList.remove('unread'));
  const dot = document.getElementById('notifDot');
  if(dot) dot.style.display = 'none';
  showToast('All notifications marked as read', 'info');
}

/* ========================================= */
/* DELETE PRODUCT CONFIRM                    */
/* ========================================= */

function deleteProduct(btn){
  if(confirm('Are you sure you want to delete this product?')){
    const card = btn.closest('.product-card');
    if(card){
      card.style.opacity = '0';
      card.style.transform = 'scale(0.8)';
      setTimeout(() => card.remove(), 350);
      showToast('Product deleted', 'info');
    }
  }
}

/* ========================================= */
/* MOBILE MENU TOGGLE                        */
/* ========================================= */

function toggleMenu(){
  const menu = document.getElementById('mobileMenu');
  if(menu) menu.classList.toggle('show-menu');
}

/* ========================================= */
/* CLOSE MODAL ON OVERLAY CLICK              */
/* ========================================= */

document.addEventListener('click', function(e){
  if(e.target.classList.contains('buy-popup') ||
     e.target.classList.contains('modal-overlay')){
    e.target.style.display = 'none';
  }
});

/* ========================================= */
/* ON PAGE LOAD                              */
/* ========================================= */

document.addEventListener('DOMContentLoaded', function(){
  updateWishlistCount();

  // Restore notification dot
  const notifDot = document.getElementById('notifDot');
  if(notifDot){
    const notifs = getStore('ll_notifications', []);
    const unread = notifs.filter(n => !n.read).length;
    notifDot.style.display = unread > 0 ? 'block' : 'none';
  }

  // Restore saved/liked states on product cards
  const wishlist = getWishlist();
  const likes = getLikes();

  document.querySelectorAll('.product-card').forEach(card => {
    const id = card.dataset.id;
    if(!id) return;
    const saveBtn = card.querySelector('[onclick*="toggleSave"]');
    const likeBtn = card.querySelector('[onclick*="toggleLike"]');
    if(saveBtn && wishlist.includes(id)){
      saveBtn.classList.add('saved');
      saveBtn.innerHTML = '💙 Saved';
    }
    if(likeBtn && likes.includes(id)){
      likeBtn.classList.add('liked');
      likeBtn.innerHTML = '💖 Liked';
    }
  });
});
