import { useMemo, useState } from 'react';
import './App.css';

const products = [
  {
    id: 'sand-sweatshirt',
    name: 'Logo Sweatshirt',
    category: 'Sweatshirts',
    type: 'Crewneck sweatshirt',
    price: null,
    color: 'Sand',
    image: '/products/dream-big-sand-sweatshirt.png',
    badge: 'FIRST DROP',
    tone: 'sand',
    hasSize: true,
  },
  {
    id: 'black-cap',
    name: 'Logo Cap',
    category: 'Caps',
    type: 'Embroidered cap',
    price: null,
    color: 'Black',
    image: '/products/dream-big-black-cap.png',
    badge: '',
    tone: 'sand',
    hasSize: false,
  },
  {
    id: 'black-hoodie',
    name: 'Logo Hoodie',
    category: 'Hoodies',
    type: 'Pullover hoodie',
    price: null,
    color: 'Black',
    image: '/products/dream-big-black-hoodie.png',
    badge: 'FIRST DROP',
    tone: 'sand',
    hasSize: true,
  },
  {
    id: 'white-cap',
    name: 'Logo Cap',
    category: 'Caps',
    type: 'Embroidered cap',
    price: null,
    color: 'White',
    image: '/products/dream-big-white-cap.png',
    badge: '',
    tone: 'sand',
    hasSize: false,
  },
  {
    id: 'black-tee',
    name: 'Logo T-shirt',
    category: 'T-shirts',
    type: 'Short-sleeve T-shirt',
    price: null,
    color: 'Black',
    image: '/products/dream-big-black-tee.jpeg',
    badge: '',
    tone: 'sand',
    hasSize: true,
  },
];

const filters = ['All pieces', 'Hoodies', 'Sweatshirts', 'T-shirts', 'Caps'];
const sizes = ['S', 'M', 'L', 'XL', '2XL'];

function Icon({ name, size = 20 }) {
  const shared = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  if (name === 'bag') {
    return <svg {...shared}><path d="M5 8h14l1 13H4L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></svg>;
  }
  if (name === 'arrow') {
    return <svg {...shared}><path d="M7 17 17 7M7 7h10v10" /></svg>;
  }
  if (name === 'menu') {
    return <svg {...shared}><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
  }
  if (name === 'close') {
    return <svg {...shared}><path d="m6 6 12 12M18 6 6 18" /></svg>;
  }
  if (name === 'minus') {
    return <svg {...shared}><path d="M5 12h14" /></svg>;
  }
  if (name === 'plus') {
    return <svg {...shared}><path d="M12 5v14M5 12h14" /></svg>;
  }
  return null;
}

function App() {
  const [activeFilter, setActiveFilter] = useState('All pieces');
  const [selectedSizes, setSelectedSizes] = useState({});
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const visibleProducts = useMemo(
    () => activeFilter === 'All pieces'
      ? products
      : products.filter((product) => product.category === activeFilter),
    [activeFilter],
  );
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  function addToCart(product) {
    const size = product.hasSize ? selectedSizes[product.id] || 'M' : 'One size';
    setCart((currentCart) => {
      const existing = currentCart.find((item) => item.id === product.id && item.size === size);
      if (existing) {
        return currentCart.map((item) => (
          item.id === product.id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        ));
      }
      return [...currentCart, { ...product, size, quantity: 1 }];
    });
    setNotice(`${product.name} · ${size} added to your bag`);
    window.setTimeout(() => setNotice(''), 2600);
  }

  function changeQuantity(productId, size, change) {
    setCart((currentCart) => currentCart
      .map((item) => (
        item.id === productId && item.size === size
          ? { ...item, quantity: item.quantity + change }
          : item
      ))
      .filter((item) => item.quantity > 0));
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="storefront">
      <div className="announcement">
        <span>DREAM BIG — DROP 01</span>
        <span className="announcement-divider">/</span>
        <span>MADE TO WEAR YOUR WAY</span>
      </div>

      <header className="site-header">
        <button
          className="icon-button mobile-menu-button"
          type="button"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name={menuOpen ? 'close' : 'menu'} />
        </button>
        <a className="wordmark" href="#home" aria-label="Dream Big home" onClick={closeMenu}>
          dream big<span className="wordmark-dot">®</span>
          <span className="wordmark-sub">CLOTHING</span>
        </a>
        <nav className={`main-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          <a href="#shop" onClick={() => { setActiveFilter('All pieces'); closeMenu(); }}>Shop all</a>
          <a href="#shop" onClick={() => { setActiveFilter('Hoodies'); closeMenu(); }}>Hoodies</a>
          <a href="#shop" onClick={() => { setActiveFilter('T-shirts'); closeMenu(); }}>T-shirts</a>
          <a href="#story" onClick={closeMenu}>Our story</a>
        </nav>
        <div className="header-actions">
          <a className="header-shop-link" href="#shop">Shop the first drop <Icon name="arrow" size={16} /></a>
          <button className="bag-button" type="button" onClick={() => setCartOpen(true)} aria-label={`Open bag, ${cartCount} items`}>
            <Icon name="bag" size={21} />
            <span>Bag</span>
            <span className="bag-count">{cartCount}</span>
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <img
            className="hero-image"
            src="/products/dream-big-collection.png"
            alt="Dream Big's first clothing collection: hoodies, sweatshirts, T-shirts and caps"
          />
          <div className="hero-shade" />
          <div className="hero-content">
            <p className="eyebrow hero-eyebrow"><span className="eyebrow-line" /> CLOTHING FOR THE BIG DREAMERS</p>
            <h1>DREAM<br /><span>BIG.</span></h1>
            <div className="hero-bottom">
              <p>Wear the reminder.<br className="desktop-break" /> Keep becoming who you imagined.</p>
              <a className="button button-lime" href="#shop">Shop drop 01 <Icon name="arrow" size={17} /></a>
            </div>
          </div>
          <div className="hero-index"><span>01</span> / 01</div>
          <div className="hero-caption">DREAM BIG — THE FIRST DROP</div>
        </section>

        <section className="ticker" aria-label="Brand values">
          <div className="ticker-track">
            {[0, 1].map((repeat) => (
              <div className="ticker-group" key={repeat}>
                <span>DREAM BIG</span><i>✳</i><span>WEAR IT YOUR WAY</span><i>✳</i>
                <span>MADE FOR YOUR NEXT CHAPTER</span><i>✳</i><span>DREAM BIG</span><i>✳</i>
              </div>
            ))}
          </div>
        </section>

        <section className="collection section-shell" id="shop">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><span className="eyebrow-line" /> DREAM BIG — DROP 01</p>
              <h2>Wear the<br /><span>dream.</span></h2>
            </div>
            <p className="section-intro">A small first collection.<br />Made for everyday, and everything ahead.</p>
          </div>

          <div className="shop-toolbar">
            <div className="filter-list" role="group" aria-label="Filter products by collection">
              {filters.map((filter) => (
                <button
                  className={`filter-button${activeFilter === filter ? ' is-active' : ''}`}
                  key={filter}
                  type="button"
                  aria-pressed={activeFilter === filter}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>
            <span className="product-count">{String(visibleProducts.length).padStart(2, '0')} PIECES</span>
          </div>

          <div className="product-grid">
            {visibleProducts.map((product, index) => (
              <article className="product-card" key={product.id}>
                <div className={`product-image-wrap tone-${product.tone}`}>
                  <img
                    className="product-image"
                    src={product.image}
                    alt={`${product.color} ${product.type} with the Dream Big logo`}
                    loading="lazy"
                  />
                  {product.badge && <span className="product-badge">{product.badge}</span>}
                  <span className="product-number">0{index + 1}</span>
                </div>
                <div className="product-meta">
                  <div>
                    <p className="product-type">{product.type} · {product.category}</p>
                    <h3>{product.name}</h3>
                  </div>
                  <span className="product-price">PRICE SOON</span>
                </div>
                <div className="product-detail-row">
                  <span>{product.color}</span>
                  {product.hasSize ? (
                    <label className="size-select-label">
                      <span className="sr-only">Select size for {product.name}</span>
                      <select
                        value={selectedSizes[product.id] || 'M'}
                        onChange={(event) => setSelectedSizes({ ...selectedSizes, [product.id]: event.target.value })}
                        aria-label={`Size for ${product.name}`}
                      >
                        {sizes.map((size) => <option key={size} value={size}>{size}</option>)}
                      </select>
                    </label>
                  ) : <span className="one-size">ONE SIZE</span>}
                </div>
                <button className="add-button" type="button" onClick={() => addToCart(product)}>
                  Add to preview bag <span><Icon name="arrow" size={16} /></span>
                </button>
              </article>
            ))}
          </div>
          {visibleProducts.length === 0 && (
            <div className="empty-collection">
              <p>More good things are on the way.</p>
              <button type="button" onClick={() => setActiveFilter('All pieces')}>View all pieces</button>
            </div>
          )}
          <div className="collection-footer">
            <span>THE FIRST DREAM BIG COLLECTION.</span>
            <a href="#story">OUR STORY <Icon name="arrow" size={15} /></a>
          </div>
        </section>

        <section className="manifesto" id="story">
          <div className="manifesto-image">
            <img
              src="/products/dream-big-black-hoodie.png"
              alt="Black Dream Big logo hoodie from the first collection"
              loading="lazy"
            />
            <span className="image-note">THE FIRST DROP — MADE TO MEAN SOMETHING.</span>
          </div>
          <div className="manifesto-copy">
            <p className="eyebrow"><span className="eyebrow-line" /> THE IDEA BEHIND THE NAME</p>
            <h2>Think it.<br />Believe it.<br /><span>Wear it.</span></h2>
            <p className="manifesto-body">Dream Big is a clothing brand built around a simple reminder: keep going after the things you imagine. This is our first collection—hoodies, tees, sweatshirts and caps made to carry that message with you.</p>
            <a className="text-link" href="#shop">Explore the first drop <Icon name="arrow" size={17} /></a>
            <div className="manifesto-stamp" aria-hidden="true">db</div>
          </div>
        </section>

        <section className="newsletter">
          <div>
            <p className="eyebrow"><span className="eyebrow-line" /> THE FIRST DREAM BIG DROP</p>
            <h2>Start with<br />a dream.</h2>
          </div>
          <div className="newsletter-aside">
            <p>Find your reminder in the first collection of Dream Big hoodies, tees, sweatshirts and caps.</p>
            <a href="#shop" className="button button-dark">See all pieces <Icon name="arrow" size={17} /></a>
          </div>
          <span className="newsletter-mark" aria-hidden="true">db</span>
        </section>
      </main>

      <footer className="site-footer">
        <a className="wordmark footer-wordmark" href="#home">dream big<span className="wordmark-dot">®</span><span className="wordmark-sub">CLOTHING</span></a>
        <p>Keep believing in what you dream.</p>
        <div className="footer-meta"><span>© 2026 DREAM BIG</span><a href="#home">BACK TO TOP ↑</a></div>
      </footer>

      {notice && <div className="toast" role="status">{notice}</div>}

      {cartOpen && (
        <div className="cart-overlay" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCartOpen(false);
        }}>
          <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title">
            <div className="cart-header">
              <div>
                <p className="eyebrow">YOUR DREAM BIG BAG</p>
                <h2 id="cart-title">Your bag <span>({cartCount})</span></h2>
              </div>
              <button className="icon-button close-cart" type="button" aria-label="Close bag" onClick={() => setCartOpen(false)}><Icon name="close" /></button>
            </div>
            {cart.length === 0 ? (
              <div className="cart-empty">
                <span className="cart-empty-icon"><Icon name="bag" size={27} /></span>
                <h3>Your first piece starts here.</h3>
                <p>Your bag is empty. Add a Dream Big piece to see it here.</p>
                <button className="button button-dark" type="button" onClick={() => setCartOpen(false)}>Explore the collection <Icon name="arrow" size={16} /></button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={`${item.id}-${item.size}`}>
                      <img src={item.image} alt="" />
                      <div className="cart-item-info">
                        <div className="cart-item-heading"><h3>{item.name}</h3><span>Price soon</span></div>
                        <p>{item.color} · {item.size}</p>
                        <div className="quantity-control">
                          <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, item.size, -1)}><Icon name="minus" size={14} /></button>
                          <span>{item.quantity}</span>
                          <button type="button" aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, item.size, 1)}><Icon name="plus" size={14} /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  <p className="shipping-note">Product prices and delivery details will be added before launch.</p>
                  <div className="cart-subtotal"><span>Subtotal</span><strong>Coming soon</strong></div>
                  <p className="tax-note">This preview bag does not place an order.</p>
                  <button className="button button-dark checkout-button" type="button" disabled>Checkout coming soon</button>
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;
