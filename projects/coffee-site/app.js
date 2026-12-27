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

