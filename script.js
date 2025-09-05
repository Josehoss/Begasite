// Pelson Laptops script.js - menu, search, slider, products, cart, admin helpers
const WHATSAPP_NUMBER = "244933307808";
const CALL_NUMBER = "952512559";
const LS_PRODUCTS_KEY = "pelson_products";
const LS_CART_KEY = "pelson_cart";

function qs(s,ctx=document){return ctx.querySelector(s)}
function qsa(s,ctx=document){return Array.from((ctx||document).querySelectorAll(s))}
function fmt(n){return "Kz "+Number(n||0).toLocaleString()}

function seed(){
  if(!localStorage.getItem(LS_PRODUCTS_KEY)){
    const data = [
      {id:1, nome:"Laptop Dell Inspiron", preco:350000, img:"img/capa2.jpg", cat:"laptops"},
      {id:2, nome:"Smartphone X Pro", preco:210000, img:"img/slide2.webp", cat:"smartphones"},
      {id:3, nome:"Perfume Clássico 100ml", preco:25000, img:"img/iphonex.webp", cat:"perfumes"},
      {id:4, nome:"PlayStation 5", preco:650000, img:"img/play1.png", cat:"consoles"},
      {id:5, nome:"Memória RAM 16GB", preco:45000, img:"img/pc-portatil.webp", cat:"acessorios"},
      {id:6, nome:"SSD NVMe 1TB", preco:85000, img:"img/ssd (3).jpg", cat:"acessorios"}
    ];
    localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(data));
  }
}
seed();

function getProducts(){ return JSON.parse(localStorage.getItem(LS_PRODUCTS_KEY)||"[]") }
function saveProducts(d){ localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(d)) }

function getCart(){ return JSON.parse(localStorage.getItem(LS_CART_KEY)||"[]") }
function saveCart(c){ localStorage.setItem(LS_CART_KEY, JSON.stringify(c)); updateBadge(); }

function addToCart(id){
  const prod = getProducts().find(p=>p.id===id); if(!prod) return;
  const cart = getCart(); const found = cart.find(i=>i.id===id);
  if(found) found.qtd +=1; else cart.push({...prod,qtd:1});
  saveCart(cart);
}

function removeFromCart(id){ let c=getCart().filter(i=>i.id!==id); saveCart(c); }
function changeQty(id,delta){ let c=getCart(); const it=c.find(x=>x.id===id); if(!it) return; it.qtd+=delta; if(it.qtd<=0) c=c.filter(x=>x.id!==id); saveCart(c); }

function updateBadge(){ const el=qs("#cart-count"); if(!el) return; const total = getCart().reduce((s,i)=>s+i.qtd,0); el.textContent = total; }

function setupBurger(){ const b=qs(".burger"), d=qs(".drawer"); if(!b||!d) return; b.addEventListener("click", ()=>{ b.classList.toggle("active"); d.classList.toggle("open"); }); qsa(".drawer a").forEach(a=> a.addEventListener("click", ()=>{ d.classList.remove("open"); b.classList.remove("active"); })); }

function setupSearch(){
  const input = qs("#search-input"); if(!input) return;
  input.addEventListener("input", ()=>{
    const q = input.value.trim().toLowerCase();
    qsa(".product-card").forEach(card=>{ const name = (card.dataset.name||"").toLowerCase(); card.style.display = name.includes(q) ? "" : "none"; });
  });
}

function setupHero(){
  const slides = qsa(".hero-slide"); const prev=qs(".hero-prev"), next=qs(".hero-next"); let i=0;
  function show(n){ slides.forEach((s,si)=> s.classList.toggle("active", si===n)); }
  function go(d){ i = (i+d+slides.length)%slides.length; show(i); }
  let t = setInterval(()=>go(1),4000);
  prev && prev.addEventListener("click", ()=>{ go(-1); clearInterval(t); t=setInterval(()=>go(1),4000); });
  next && next.addEventListener("click", ()=>{ go(1); clearInterval(t); t=setInterval(()=>go(1),4000); });
  show(0);
}

function renderGrid(){
  const grid = qs("#products-grid"); if(!grid) return;
  grid.innerHTML = getProducts().map(p=>`
    <div class="product-card" data-name="${p.nome}">
      <div class="product-media"><img src="${p.img}" alt="${p.nome}"></div>
      <div class="product-info">
        <h3>${p.nome}</h3>
        <p class="price">${fmt(p.preco)}</p>
        <button class="btn" data-add="${p.id}">Adicionar</button>
      </div>
    </div>
  `).join("");
  qsa("[data-add]").forEach(b=> b.addEventListener("click", ()=> addToCart(parseInt(b.getAttribute("data-add")))));
}

function renderRail(){
  const rail = qs(".rail"); if(!rail) return;
  const list = getProducts();
  rail.innerHTML = list.map(p=>`
    <div class="rail-card">
      <img src="${p.img}" alt="${p.nome}"/>
      <h4>${p.nome}</h4>
      <p class="price">${fmt(p.preco)}</p>
      <button class="btn btn--sm" data-add="${p.id}">Adicionar</button>
    </div>
  `).join("");
  qsa(".rail [data-add]").forEach(b=> b.addEventListener("click", ()=> addToCart(parseInt(b.getAttribute("data-add")))));
  const prev = qs(".rail-prev"), next = qs(".rail-next");
  if(prev && next){ prev.addEventListener("click", ()=> rail.scrollBy({left:-300, behavior:"smooth"})); next.addEventListener("click", ()=> rail.scrollBy({left:300, behavior:"smooth"})); }
}

function renderCartPage(){
  const el = qs("#cart-list"); const tot = qs("#cart-total");
  if(!el || !tot) return;
  function draw(){
    const cart = getCart();
    if(cart.length===0){ el.innerHTML = "<p class='muted'>Seu carrinho está vazio.</p>"; tot.textContent = fmt(0); return; }
    el.innerHTML = cart.map(i=>`
      <div class="cart-item">
        <img src="${i.img}" alt="${i.nome}">
        <div class="cart-info">
          <h4>${i.nome}</h4>
          <div class="cart-qty">
            <button class="qty" data-chg="${i.id}" data-d="-1">−</button>
            <span>${i.qtd}</span>
            <button class="qty" data-chg="${i.id}" data-d="1">+</button>
          </div>
          <p class="subtotal">${fmt(i.preco * i.qtd)}</p>
        </div>
        <button class="remove" data-rm="${i.id}">✕</button>
      </div>
    `).join("");
    const total = cart.reduce((s,i)=> s + i.preco*i.qtd, 0);
    tot.textContent = fmt(total);
    qsa(".remove").forEach(b=> b.addEventListener("click", ()=>{ removeFromCart(parseInt(b.getAttribute("data-rm"))); draw(); }));
    qsa(".qty").forEach(b=> b.addEventListener("click", ()=>{ changeQty(parseInt(b.getAttribute("data-chg")), parseInt(b.getAttribute("data-d"))); draw(); }));
  }
  draw();
}

function finalizeWhatsApp(){
  const cart = getCart(); if(cart.length===0){ alert("Carrinho vazio"); return; }
  const total = cart.reduce((s,i)=> s + i.preco*i.qtd, 0);
  let msg = "Olá, gostaria de finalizar minha compra na Pelson Laptops.%0AProdutos:%0A";
  cart.forEach(i=> msg += `- ${i.nome} x${i.qtd} (${fmt(i.preco)})%0A`);
  msg += `Total: ${fmt(total)}%0A`;
  window.open(`https://wa.me/244933307808?text=${msg}`, "_blank");
  // opcional: limpar carrinho
  // localStorage.removeItem(LS_CART_KEY);
  updateBadge();
}

document.addEventListener("DOMContentLoaded", ()=>{
  setupBurger();
  setupSearch();
  setupHero();
  renderGrid();
  renderRail();
  updateBadge();
  renderCartPage();
  const fin = qs("#finalize-whatsapp") || qs("#finalize-whatsapp-button") || qs("#finalize-whatsapp-btn");
  const btn = qs("#finalize-whatsapp") || qs("#finalize-whatsapp");
  const finalize = qs("#finalize-whatsapp") || qs("#finalize-whatsapp");
  const x = qs("#finalize-whatsapp") || qs("#finalize-whatsapp");
  qsa(".btn--sm").forEach(b=> b.addEventListener("click", ()=> { if(b.dataset.add) addToCart(parseInt(b.dataset.add)); }));
  const finalizeBtn = qs("#finalize-whatsapp") || qs("#finalize-whatsapp-btn") || qs("#finalize-whatsapp") || qs("#finalize-whatsapp");
  const finalize2 = qs("#finalize-whatsapp") || qs("#finalize-whatsapp");
  const fbtn = qs("#finalize-whatsapp") || qs("#finalize-whatsapp") || qs("#finalize-whatsapp");
  const finalBtn = qs("#finalize-whatsapp") || qs("#finalize-whatsapp") || qs("#finalize-whatsapp");
  const bfinal = qs("#finalize-whatsapp") || qs("#finalize-whatsapp");
  const finalizeMain = qs("#finalize-whatsapp") || qs("#finalize-whatsapp");
  const fb = qs("#finalize-whatsapp");
  const f = qs("#finalize-whatsapp");
  const fbtn2 = qs("#finalize-whatsapp");
  const finalizeMainBtn = qs("#finalize-whatsapp");
  if(qs("#finalize-whatsapp")) qs("#finalize-whatsapp").addEventListener("click", finalizeWhatsApp);
  if(qs("#finalize-whatsapp")) qs("#finalize-whatsapp").addEventListener("click", finalizeWhatsApp);
  const railPrev = qs(".rail-prev"), railNext = qs(".rail-next");
  if(railPrev && railNext){ railPrev.addEventListener("click", ()=> qs(".rail").scrollBy({left:-300,behavior:'smooth'})); railNext.addEventListener("click", ()=> qs(".rail").scrollBy({left:300,behavior:'smooth'})); }
  if(qs("#finalize-whatsapp")) qs("#finalize-whatsapp").addEventListener("click", finalizeWhatsApp);
});