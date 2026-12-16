    const menu = [
      {id:'premium-thali', name:'Premium Thali', price:199, category:'thali', type:'Thali', desc:'A fuller home-style thali for a satisfying everyday meal.'},
      {id:'regular-thali', name:'Regular Thali', price:149, category:'thali', type:'Thali', desc:'Fresh everyday home-style thali.'},
      {id:'aloo-pyaz-paratha', name:'Aloo / Pyaz Paratha', price:99, category:'paratha', type:'Paratha', desc:'Choose Aloo or Pyaz Paratha.'},
      {id:'paneer-paratha', name:'Paneer Paratha', price:149, category:'paratha', type:'Paratha', desc:'₹99 paratha price + ₹50 paneer extra.'},
      {id:'rajma-chawal', name:'Rajma Chawal', price:99, category:'paratha', type:'Combo', desc:'Comforting rajma with rice.'},
      {id:'kadhi-chawal', name:'Kadhi Chawal', price:99, category:'paratha', type:'Combo', desc:'Classic kadhi with rice.'},
      {id:'chole-chawal', name:'Chole Chawal', price:99, category:'paratha', type:'Combo', desc:'Homestyle chole served with rice.'},
      {id:'bread-roll', name:'Bread Roll', price:50, category:'snack', type:'Snack', desc:'Quick savoury snack.'},
      {id:'bread-pakoda', name:'Bread Pakoda', price:40, category:'snack', type:'Snack', desc:'Classic crispy bread pakoda.'},
      {id:'dhai-ke-sholay', name:'Dhai ke Sholay', price:100, category:'snack', type:'Snack', desc:'Creamy, crispy snack favourite.'},
      {id:'cheese-cigar-roll', name:'Cheese Cigar Roll', price:120, category:'snack', type:'Snack', desc:'Crispy roll with a cheesy centre.'},
      {id:'achari-aloo-roll', name:'Achari Aloo Roll', price:100, category:'snack', type:'Snack', desc:'Tangy achari aloo wrapped as a roll.'},
      {id:'paneer-burger', name:'Paneer Burger', price:100, category:'snack', type:'Snack', desc:'Paneer-filled burger.'},
      {id:'cheese-burger', name:'Cheese Burger', price:150, category:'snack', type:'Snack', desc:'Cheesy vegetarian burger.'},
      {id:'cheese-cutlet', name:'Cheese Cutlet', price:80, category:'snack', type:'Snack', desc:'Crispy cheese cutlet.'},
      {id:'normal-cutlet', name:'Normal Cutlet', price:40, category:'snack', type:'Snack', desc:'Classic vegetarian cutlet.'},
      {id:'hara-bhara-kebab', name:'Hara Bhara Kebab', price:100, category:'snack', type:'Snack', desc:'Vegetable and greens kebab.'},
      {id:'sabudana-vada', name:'Sabudana Vada', price:120, category:'snack', type:'Snack', desc:'Crisp sabudana vada.'},
      {id:'paneer-tikka-roll', name:'Paneer Tikka Roll', price:200, category:'snack', type:'Snack', desc:'Paneer tikka wrapped in a hearty roll.'},
      {id:'aloo-tikki-burger', name:'Aloo Tikki Burger', price:50, category:'snack', type:'Snack', desc:'Classic aloo tikki burger.'}
    ];
    let cart = {};

    const formatINR = n => '₹' + n.toLocaleString('en-IN');
    function renderMenu(filter='all'){
      const grid=document.getElementById('menuGrid');
      const items=filter==='all'?menu:menu.filter(i=>i.category===filter);
      grid.innerHTML=items.map(item=>`<article class="menu-card" data-cat="${item.category}">
        <div class="type">${item.type}</div><h3>${item.name}</h3><p>${item.desc}</p>
        <div class="price-row"><div class="price">${formatINR(item.price)}</div><button class="add-btn" data-action="add-to-cart" data-item-id="${item.id}" aria-label="Add ${item.name} to cart">+</button></div>
      </article>`).join('');
    }
    function addToCart(id){cart[id]=(cart[id]||0)+1;updateCart();showToast();}
    function changeQty(id,delta){cart[id]=(cart[id]||0)+delta;if(cart[id]<=0) delete cart[id];updateCart();}
    function cartEntries(){return Object.entries(cart).map(([id,qty])=>({item:menu.find(m=>m.id===id),qty})).filter(x=>x.item)}
    function updateCart(){
      const entries=cartEntries();
      const count=entries.reduce((a,x)=>a+x.qty,0); document.getElementById('cartCount').textContent=count;
      const total=entries.reduce((a,x)=>a+x.item.price*x.qty,0); document.getElementById('subtotal').textContent=formatINR(total);
      const snackTotal=entries.filter(x=>x.item.category==='snack').reduce((a,x)=>a+x.item.price*x.qty,0);
      document.getElementById('snackWarning').style.display=(snackTotal>0 && snackTotal<200)?'block':'none';
      const box=document.getElementById('cartItems');
      if(!entries.length){box.innerHTML='<div class="cart-empty"><div class="cart-empty-icon">🍲</div><b>Your cart is empty</b><div class="cart-empty-copy">Add a thali, combo or snack from the menu.</div></div>';}
      else box.innerHTML=entries.map(({item,qty})=>`<div class="cart-item"><div><b>${item.name}</b><small>${formatINR(item.price)} each</small><div class="qty"><button data-action="change-quantity" data-item-id="${item.id}" data-quantity-delta="-1">−</button><span>${qty}</span><button data-action="change-quantity" data-item-id="${item.id}" data-quantity-delta="1">+</button></div></div><div class="cart-price">${formatINR(item.price*qty)}</div></div>`).join('');
      document.getElementById('checkoutBtn').disabled=!entries.length;
      localStorage.setItem('cc-cart',JSON.stringify(cart));
    }
    function openCart(){document.getElementById('cart').classList.add('show');document.getElementById('overlay').classList.add('show');document.body.classList.add('cart-open')}
    function closeCart(){document.getElementById('cart').classList.remove('show');document.getElementById('overlay').classList.remove('show');document.body.classList.remove('cart-open')}
    function openCheckout(){if(!cartEntries().length)return;closeCart();document.getElementById('checkoutModal').classList.add('show')}
    function closeCheckout(){document.getElementById('checkoutModal').classList.remove('show')}
    function openQuickOrder(){if(!cartEntries().length){document.getElementById('menu').scrollIntoView({behavior:'smooth'});showToast('Choose an item to start your order');}else openCart()}
    function sendWhatsAppOrder(){
      const name=document.getElementById('name').value.trim(), phone=document.getElementById('phone').value.trim(), address=document.getElementById('address').value.trim();
      if(!name||!phone||!address){showToast('Please fill name, phone and address');return;}
      const entries=cartEntries(); if(!entries.length){showToast('Your cart is empty');return;}
      const total=entries.reduce((a,x)=>a+x.item.price*x.qty,0);
      const lines=entries.map(({item,qty})=>`• ${item.name} × ${qty} — ${formatINR(item.price*qty)}`);
      const time=document.getElementById('time').value||'Please confirm';
      const payment=document.getElementById('payment').value;
      const notes=document.getElementById('notes').value.trim()||'None';
      const msg=[
        'Hi Clove & Curry, I would like to place an order:', '', ...lines, '', `Subtotal: ${formatINR(total)}`, '', `Name: ${name}`, `Phone: ${phone}`, `Delivery address: ${address}`, `Preferred time: ${time}`, `Payment: ${payment}`, `Notes: ${notes}`, '', 'Please confirm availability, final amount and delivery timing.'].join('\n');
      window.open('https://wa.me/919599668259?text='+encodeURIComponent(msg),'_blank');
    }
    function showToast(msg='Added to your order'){const t=document.getElementById('toast');t.textContent=msg;t.classList.add('show');clearTimeout(window.__toast);window.__toast=setTimeout(()=>t.classList.remove('show'),1800)}

    document.getElementById('cartBtn').addEventListener('click',openCart);
    document.addEventListener('click',e=>{
      const target=e.target.closest('[data-action]');
      if(!target)return;
      switch(target.dataset.action){
        case 'quick-order': openQuickOrder(); break;
        case 'open-cart': openCart(); break;
        case 'close-cart': closeCart(); break;
        case 'open-checkout': openCheckout(); break;
        case 'close-checkout': closeCheckout(); break;
        case 'send-order': sendWhatsAppOrder(); break;
        case 'open-whatsapp': window.open('https://wa.me/919599668259?text=Hi%20Clove%20%26%20Curry%2C%20I%20want%20to%20place%20an%20order.','_blank'); break;
        case 'add-to-cart': addToCart(target.dataset.itemId); break;
        case 'change-quantity': changeQty(target.dataset.itemId,Number(target.dataset.quantityDelta)); break;
      }
    });
    document.getElementById('filters').addEventListener('click',e=>{if(!e.target.matches('.filter-btn'))return;document.querySelectorAll('.filter-btn').forEach(b=>b.classList.remove('active'));e.target.classList.add('active');renderMenu(e.target.dataset.filter)});
    document.getElementById('menuToggle').addEventListener('click',()=>{document.getElementById('menu').scrollIntoView({behavior:'smooth'})});
    window.addEventListener('scroll',()=>document.getElementById('siteHeader').classList.toggle('scrolled',scrollY>20));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeCart();closeCheckout()}});
    try{cart=JSON.parse(localStorage.getItem('cc-cart')||'{}')||{}}catch(e){cart={}}
    document.getElementById('year').textContent=new Date().getFullYear();
    renderMenu();updateCart();
    window.addEventListener('load',()=>setTimeout(()=>document.getElementById('loader').classList.add('hide'),950));
