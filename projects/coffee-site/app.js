(() => {
  const header = document.querySelector('.header');
  if (!header) return;
  const banner = document.createElement('aside');
  banner.className = 'studio-contact';
  banner.setAttribute('aria-label', 'Заказать сайт у Lowrense');
  banner.innerHTML = `
    <div class="studio-contact-copy">
      <span class="studio-contact-label">LOWRENSE · WEB STUDIO</span>
      <strong>Хотите такой же сайт?</strong>
      <span class="studio-contact-note">Напишите мне, обсудим ваш проект.</span>
    </div>
    <div class="studio-contact-links">
      <a class="studio-phone" href="tel:+79219974767">+7 921 997-47-67</a>
      <a class="studio-whatsapp" href="https://wa.me/79219974767" target="_blank" rel="noopener noreferrer" aria-label="Написать Lowrense в WhatsApp">
        <svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 2a13.7 13.7 0 0 0-11.9 20.5L2 30l7.7-2a13.8 13.8 0 1 0 6.3-26Zm0 24.8a11.1 11.1 0 0 1-5.7-1.6l-.4-.2-4.5 1.2 1.2-4.4-.3-.5a11.1 11.1 0 1 1 9.7 5.5Zm6.1-8.3c-.3-.2-2.3-1.1-2.6-1.2-.4-.1-.6-.2-.8.2l-1.1 1.3c-.2.2-.4.3-.8.1-2.2-1.1-3.7-2-5.1-4.6-.4-.6.4-.8 1.1-2.1.2-.3.1-.6 0-.8l-1.2-2.8c-.3-.7-.6-.6-.8-.6h-.7c-.3 0-.8.1-1.2.6-1.3 1.3-1.6 3.1-.4 5.2 2.2 3.8 5.1 6.5 9.3 8.2 2.6 1 3.6.7 4.9.4 1.5-.4 2.3-1.7 2.6-2.8.3-1 .3-1.8.1-2.1-.3-.2-.8-.4-1.5-.7Z"/></svg>
        WhatsApp
      </a>
      <a class="studio-telegram" href="https://t.me/Lqwrense" target="_blank" rel="noopener noreferrer" aria-label="Написать Lowrense в Telegram">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M21.8 3.4 2.7 10.8c-1.3.5-1.3 1.2-.2 1.6l4.9 1.6 1.9 5.8c.2.7.5.9 1 .9s.8-.3 1.2-.7l2.3-2.3 5 3.7c.9.5 1.5.2 1.8-.9l3.2-15.3c.3-1.4-.5-2-2-1.8ZM9.6 13.6l9.6-6.1c.5-.3.9-.1.6.3l-7.9 7.1-.3 3.4-2-4.7Z"/></svg>
        Telegram
      </a>
    </div>`;
  header.insertAdjacentElement('afterend', banner);
})();

const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const products=document.querySelector('#products');
const dialog=document.querySelector('#cartDialog');
let filter=document.body.dataset.category||'all';
let search='';
let cart={};
try{
  const saved=JSON.parse(localStorage.getItem('zerno-cart')||'{}');
  for(const p of menu) if(Number.isInteger(saved[p.id])&&saved[p.id]>0) cart[p.id]=Math.min(saved[p.id],99);
}catch{}
function save(){try{localStorage.setItem('zerno-cart',JSON.stringify(cart))}catch{}}
function renderProducts(){
  if(!products)return;
  const matches=menu.filter(p=>(filter==='all'||p.category===filter)&&
    (p.name+' '+p.desc+' '+p.composition).toLocaleLowerCase('ru').includes(search));
  products.innerHTML=matches.length?matches.map(p=>`
    <article class="product">
      <a class="product-art" href="product-${p.id}.html"><img src="assets/photo-${p.id}.jpg" alt="${p.name}" loading="lazy" decoding="async" width="900" height="600"></a>
      <div class="product-body"><h3><a href="product-${p.id}.html">${p.name}</a></h3><p>${p.desc}</p>
      <a class="recipe-link" href="product-${p.id}.html">Способ приготовления ↗</a>
      <div class="product-bottom"><span>${money(p.price)}</span><button class="add" data-add="${p.id}" aria-label="Добавить ${p.name}">+</button></div></div>
    </article>`).join(''):'<p class="empty-results" role="status">Ничего не найдено. Попробуйте другое название.</p>';
}
document.querySelector('#catalogSearch')?.addEventListener('input',e=>{
  search=e.target.value.trim().toLocaleLowerCase('ru');renderProducts();
});
document.querySelector('.filters')?.addEventListener('click',e=>{
  const b=e.target.closest('[data-filter]');if(!b)return;
  filter=b.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});
  renderProducts();
});
let toastTimer;
function notify(message){
  const toast=document.querySelector('#toast');toast.textContent=message;toast.classList.add('show');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1800);
}
function updateCart(){
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  document.querySelector('#cartCount').textContent=count;
  const selected=menu.filter(p=>cart[p.id]);
  document.querySelector('#cartItems').innerHTML=selected.length?selected.map(p=>`
    <div class="cart-row"><div><strong>${p.name}</strong><div>${money(p.price*cart[p.id])}</div></div>
    <div class="quantity"><button data-change="-1" data-id="${p.id}" aria-label="Уменьшить количество">−</button>
    <span>${cart[p.id]}</span><button data-change="1" data-id="${p.id}" aria-label="Увеличить количество">+</button></div></div>`).join(''):'<p style="padding:20px 0">Корзина пока пуста.</p>';
  document.querySelector('#cartTotal').textContent=money(selected.reduce((n,p)=>n+p.price*cart[p.id],0));
  document.querySelector('#checkout').disabled=!count;
  document.querySelector('#cartNote').textContent='';
  save();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-add]');if(!b)return;
  const id=Number(b.dataset.add),p=menu.find(x=>x.id===id);if(!p)return;
  cart[id]=Math.min(99,(cart[id]||0)+1);updateCart();notify('Добавлено: '+p.name);
});
document.querySelector('#cartItems').addEventListener('click',e=>{
  const b=e.target.closest('[data-change]');if(!b)return;
  const id=b.dataset.id;cart[id]=Math.min(99,(cart[id]||0)+Number(b.dataset.change));
  if(cart[id]<=0)delete cart[id];updateCart();
});
document.querySelector('#openCart').addEventListener('click',()=>{updateCart();dialog.showModal()});
document.querySelector('#closeCart').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{
  if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}
});
document.querySelector('#checkout').addEventListener('click',async()=>{
  const note=document.querySelector('#cartNote');
  const method=document.querySelector('[name="payment"]:checked').value;
  const items=menu.filter(p=>cart[p.id]).map(p=>({id:p.id,quantity:cart[p.id]}));
  if(!items.length)return;
  if(!window.CHECKOUT_ENDPOINT){
    note.textContent='Выбран способ '+({sbp:'СБП',sber:'Сбер',ton:'TON'}[method])+'. Оплата пока не подключена. Покажите список заказа бариста: '+items.map(i=>menu.find(p=>p.id===i.id).name+' × '+i.quantity).join(', ')+'.';
    return;
  }
  const button=document.querySelector('#checkout');button.disabled=true;note.textContent='Подготавливаем оплату…';
  try{
    const response=await fetch(window.CHECKOUT_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items,method})});
    if(!response.ok)throw new Error('checkout');
    const result=await response.json();
    const url=new URL(result.paymentUrl);
    if(!['https:','ton:','tonkeeper:'].includes(url.protocol))throw new Error('url');
    window.location.href=url.href;
  }catch{note.textContent='Не удалось открыть оплату. Попробуйте ещё раз или обратитесь к бариста.'}
  finally{button.disabled=false}
});
const toggle=document.querySelector('#navToggle'),nav=document.querySelector('#nav');
document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('active'))));
toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open))});
nav.addEventListener('click',e=>{if(e.target.closest('a')){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}});
nav.querySelectorAll('a').forEach(a=>{
  if(a.getAttribute('href')===location.pathname.split('/').pop()){a.setAttribute('aria-current','page')}
});
renderProducts();updateCart();
if('IntersectionObserver' in window&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target)}
  },{threshold:.12});
  document.querySelectorAll('.section-heading,.about,.craft-grid article').forEach(el=>{el.classList.add('reveal-ready');observer.observe(el)});
}
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const progressBar=document.querySelector('.scroll-progress'),heroPhoto=document.querySelector('.hero-art');
let framePending=false;
function updateMotion(){
  const maxScroll=document.documentElement.scrollHeight-window.innerHeight;
  progressBar.style.transform='scaleX('+(maxScroll>0?Math.min(1,window.scrollY/maxScroll):0)+')';
  if(heroPhoto&&!reducedMotion.matches&&window.scrollY<heroPhoto.offsetHeight+150)
    heroPhoto.style.setProperty('--photo-shift',Math.min(24,window.scrollY*.07)+'px');
  framePending=false;
}
function scheduleMotion(){if(!framePending){framePending=true;requestAnimationFrame(updateMotion)}}
window.addEventListener('scroll',scheduleMotion,{passive:true});
window.addEventListener('resize',scheduleMotion);updateMotion();

