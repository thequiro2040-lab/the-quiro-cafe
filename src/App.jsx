import React, { useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Instagram, MapPin, Phone, ShoppingBag, Coffee, Utensils, IceCream, ArrowRight } from 'lucide-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const categories = ['All', 'Coffee', 'Food', 'Ice Cream'];
const sampleMenu = [
  { id: 'sample-1', name: 'Menu coming soon', category: 'Coffee', description: 'Our menu will be updated shortly.', price: 0, available: true }
];

function App() {
  const params = new URLSearchParams(window.location.search);
  const tableParam = params.get('table');
  const tableNumber = tableParam && /^[1-9]$/.test(tableParam) ? Number(tableParam) : null;
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [orderType, setOrderType] = useState(tableNumber ? 'dine_in' : 'takeaway');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [payMethod, setPayMethod] = useState('pay_at_counter');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const menu = sampleMenu;
  const visibleMenu = useMemo(() => menu.filter(x => category === 'All' || x.category === category), [category]);
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  function add(item) {
    if (!item.price) { setNotice('Our menu and prices will be added soon.'); return; }
    setCart(old => {
      const found = old.find(x => x.id === item.id);
      return found ? old.map(x => x.id === item.id ? {...x, qty: x.qty + 1} : x) : [...old, {...item, qty: 1}];
    });
  }
  function changeQty(id, delta) {
    setCart(old => old.map(x => x.id === id ? {...x, qty: x.qty + delta} : x).filter(x => x.qty > 0));
  }
  async function submitOrder() {
    if (!supabase) { setNotice('Ordering will be enabled after the secure database is connected.'); return; }
    if (!cart.length) { setNotice('Please add items after the menu is published.'); return; }
    if (!customerName.trim() || !/^\\d{10}$/.test(phone)) { setNotice('Enter your name and 10-digit mobile number.'); return; }
    if (orderType === 'dine_in' && !tableNumber) { setNotice('Please scan your table QR code to order dine-in.'); return; }
    setBusy(true); setNotice('');
    const { data, error } = await supabase.from('orders').insert({
      customer_name: customerName.trim(), customer_phone: phone,
      order_type: orderType, table_number: orderType === 'dine_in' ? tableNumber : null,
      payment_method: payMethod, payment_status: 'pending',
      status: 'new', total_amount: total,
      order_items: cart.map(({id,name,price,qty}) => ({menu_item_id:id,name,unit_price:price,quantity:qty}))
    }).select('id').single();
    setBusy(false);
    if (error) { setNotice('Order could not be placed. Please contact the cafe.'); return; }
    setNotice(`Order received! Reference: ${data.id}. Payment is pending confirmation.`);
    setCart([]);
  }

  return <div className="page">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark">Q</span><span>THE QUIRO CAFE<small>COFFEE · FOOD · GOOD TIMES</small></span></a><a className="cart-link" href="#order"><ShoppingBag size={18}/> <span>{cart.reduce((n,x)=>n+x.qty,0)}</span></a></header>
    <main>
      <section className="hero">
        <div className="hero-copy"><span className="eyebrow">A LITTLE PLACE FOR BIG MOMENTS</span><h1>Good food.<br/><em>Better moments.</em></h1><p>Your neighbourhood cafe in Shikohabad. Come in, slow down and enjoy something lovely.</p><a className="primary" href="#menu">Explore menu <ArrowRight size={17}/></a></div>
        <div className="hero-art"><div className="sun"></div><div className="cup"><Coffee size={74}/></div><span className="art-note">MADE WITH<br/>A LITTLE LOVE</span></div>
      </section>
      <section className="welcome"><span className="eyebrow">WELCOME TO QUIRO</span><h2>Your table is waiting.</h2><p>Freshly prepared favourites, comforting sips and a sweet little escape.</p></section>
      <section id="menu" className="menu-section"><div className="section-head"><div><span className="eyebrow">TAKE A LOOK</span><h2>Our menu</h2></div><span className="menu-soon">MENU UPDATING SOON</span></div>
        <div className="filters">{categories.map(c=><button className={category===c?'active':''} onClick={()=>setCategory(c)} key={c}>{c}</button>)}</div>
        <div className="menu-grid">{visibleMenu.map(item=><article className="menu-card" key={item.id}><div className="food-icon">{item.category==='Coffee'?<Coffee/>:item.category==='Ice Cream'?<IceCream/>:<Utensils/>}</div><div><span className="food-cat">{item.category}</span><h3>{item.name}</h3><p>{item.description}</p></div><button className="add-btn" onClick={()=>add(item)}>Details</button></article>)}</div>
      </section>
      <section className="order-section" id="order"><div><span className="eyebrow">ORDER YOUR WAY</span><h2>Dine in or take away.</h2><p>{tableNumber ? `Welcome! Your table is ${tableNumber}.` : 'Scan your table QR for dine-in ordering, or choose takeaway.'}</p></div>
        <div className="order-box">
          <label>Order type<select value={orderType} onChange={e=>setOrderType(e.target.value)}><option value="takeaway">Takeaway</option><option value="dine_in" disabled={!tableNumber}>Dine-in (scan table QR)</option></select></label>
          {orderType==='dine_in' && <p className="hint">Table {tableNumber}</p>}
          <label>Your name<input value={customerName} onChange={e=>setCustomerName(e.target.value)} placeholder="Name"/></label>
          <label>Mobile number<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="10-digit mobile number" inputMode="numeric" maxLength="10"/></label>
          <label>Payment<select value={payMethod} onChange={e=>setPayMethod(e.target.value)}><option value="pay_at_counter">Cash / UPI at counter</option><option value="online">Online payment (coming soon)</option></select></label>
          <div className="cart-lines">{cart.map(x=><div key={x.id}><span>{x.name} × {x.qty}</span><span>₹{x.price*x.qty}</span><span><button onClick={()=>changeQty(x.id,-1)}>−</button><button onClick={()=>changeQty(x.id,1)}>+</button></span></div>)}</div>
          <div className="total"><b>Total</b><b>₹{total.toFixed(2)}</b></div>
          <button className="primary full" disabled={busy} onClick={submitOrder}>{busy?'Sending…':'Place order'} <ArrowRight size={17}/></button>
          {notice && <p className="notice" role="status">{notice}</p>}
          <small className="secure-note">Online payments activate after payment gateway verification.</small>
        </div>
      </section>
      <section className="visit"><div><span className="eyebrow">COME SAY HELLO</span><h2>Find your happy place.</h2><p><MapPin size={17}/> Station Road, Mela Wala Bagh, Shikohabad</p><p><Phone size={17}/> <a href="tel:7617782744">7617782744</a> · <a href="tel:8630562745">8630562745</a></p><p><Instagram size={17}/> <a href="https://instagram.com/the_quiro_cafe" target="_blank" rel="noreferrer">@the_quiro_cafe</a></p></div><div className="visit-stamp">SEE YOU<br/><strong>SOON!</strong></div></section>
    </main>
    <footer>© {new Date().getFullYear()} The Quiro Cafe · Shikohabad <span>GSTIN: 09AFOPG3280M1ZY</span></footer>
  </div>;
}
export default App;