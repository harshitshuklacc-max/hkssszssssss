import React, { useState, useEffect } from "react";
import { Product, CartItem, Order, User } from "./types";
import { Header, Footer } from "./components/Navigation";
import ShopView from "./components/ShopView";
import ProductDetailView from "./components/ProductDetailView";
import CartView from "./components/CartView";
import CheckoutView from "./components/CheckoutView";
import TrackingView from "./components/TrackingView";
import AdminPanel from "./components/AdminPanel";
import { 
  Sparkles, ShieldCheck, Mail, Send, Compass, Instagram, MapPin, Watch, Phone, Gift, Heart, ArrowRight, UserCheck, X, Search
} from "lucide-react";

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>("home");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // Cart, Wishlist, Search, and Selected product parameters
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");

  // Authentication states
  const [loginOpen, setLoginOpen] = useState(false);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [loginUser, setLoginUser] = useState("");
  const [loginPass, setLoginPass] = useState("");

  // Customer Authentication states
  const [customerUser, setCustomerUser] = useState<any | null>(null);
  const [customerLoginOpen, setCustomerLoginOpen] = useState(false);
  const [customerProfileOpen, setCustomerProfileOpen] = useState(false);
  const [custAuthMode, setCustAuthMode] = useState<"login" | "register">("login");
  const [custUsername, setCustUsername] = useState("");
  const [custPassword, setCustPassword] = useState("");
  const [custName, setCustName] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custAuthError, setCustAuthError] = useState("");

  // Promotional Banner config
  const [promotions, setPromotions] = useState({
    message: "BLACK FRIDAY DROPS COMMENCING SUNDAY. SPREAD THE WORD TO BILASPUR HOODS.",
    hours: "11:00 AM - 09:30 PM",
    days: "Monday - Sunday"
  });

  // Newsletter states
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Cart math parameters
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);

  // Load products and active statements upon boot
  useEffect(() => {
    fetchProducts();
    fetchOrders();
    // Simulate initial load and verify if user was logged in
    const cachedToken = localStorage.getItem("shoe-mafia-session");
    if (cachedToken) {
      setAdminUser({ username: "SHoEmafia", role: "admin" });
    }
    // Verify if customer was logged in
    const cachedCustomer = localStorage.getItem("shoe-mafia-customer");
    if (cachedCustomer) {
      try {
        setCustomerUser(JSON.parse(cachedCustomer));
      } catch (e) {}
    }
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders/track/SM-ORD-");
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error("Failed to boot load orders list.", e);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error("Express API connection blocked. Using local state fallback.", e);
    }
  };

  const handleApplyCoupon = async (code: string): Promise<boolean> => {
    // Check coupon value
    const normalSub = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    if (code.toUpperCase() === "MAFIA20") {
      setCouponCode("MAFIA20");
      setDiscount(Math.floor(normalSub * 0.20));
      return true;
    }
    if (code.toUpperCase() === "WELCOME1000") {
      setCouponCode("WELCOME1000");
      setDiscount(Math.min(1000, normalSub));
      return true;
    }
    return false;
  };

  // Cart operations
  const handleAddToCart = (product: Product, size: string) => {
    const existIdx = cart.findIndex(item => item.product.id === product.id && item.selectedSize === size);
    
    if (existIdx > -1) {
      const updated = [...cart];
      updated[existIdx].quantity += 1;
      setCart(updated);
    } else {
      setCart([...cart, { product, selectedSize: size, quantity: 1 }]);
    }
  };

  const handleUpdateCartQty = (index: number, newQty: number) => {
    const updated = [...cart];
    updated[index].quantity = newQty;
    setCart(updated);
  };

  const handleRemoveCartItem = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  // Wishlist operations
  const handleToggleWishlist = (product: Product) => {
    const idx = wishlist.findIndex(item => item.id === product.id);
    if (idx > -1) {
      setWishlist(wishlist.filter(item => item.id !== product.id));
    } else {
      setWishlist([...wishlist, product]);
    }
  };

  // Login handler
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUser, password: loginPass })
      });

      if (res.ok) {
        const data = await res.json();
        setAdminUser({ username: data.username, role: data.role });
        localStorage.setItem("shoe-mafia-session", data.token);
        setLoginOpen(false);
        setLoginUser("");
        setLoginPass("");
        setCurrentTab("admin");
      } else {
        alert("Incorrect Admin billing password/username.");
      }
    } catch (e) {
      alert("Verification Server Down.");
    }
  };

  const handleLogout = () => {
    setAdminUser(null);
    localStorage.removeItem("shoe-mafia-session");
    setCurrentTab("home");
  };

  // Order placing handler
  const handlePlaceOrder = async (details: any) => {
    try {
      const itemsPayload = cart.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        size: item.selectedSize,
        quantity: item.quantity
      }));

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...details,
          items: itemsPayload,
          couponCode
        })
      });

      if (res.ok) {
        const data = await res.json();
        setCart([]);
        setCouponCode("");
        setDiscount(0);
        fetchProducts(); // Refresh stocks list instantly
        fetchOrders(); // Refresh order history list instantly
        return { success: true, orderId: data.order.id };
      } else {
        const err = await res.json();
        return { success: false, error: err.error };
      }
    } catch (err) {
      return { success: false, error: "Connection timed out." };
    }
  };

  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const cartGst = Math.floor((cartSubtotal - discount) * 0.18);
  const cartGrandTotal = (cartSubtotal - discount) + cartGst;

  return (
    <div className="min-h-screen bg-[#050505] text-[#F5F5F5] font-sans flex flex-col justify-between selection:bg-[#00FFAA] selection:text-black">
      
      {/* Dynamic Promotion Sliders Ribbon */}
      <div className="bg-[#00FFAA] text-black h-8 text-[10px] tracking-widest font-black uppercase flex items-center justify-center text-center overflow-hidden relative font-mono select-none px-4">
        <span className="truncate">{promotions.message}</span>
      </div>

      <Header
        currentTab={currentTab}
        onChangeTab={setCurrentTab}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        wishlistCount={wishlist.length}
        onSearchToggle={() => setSearchOpen(true)}
        onAdminLoginToggle={() => {
          if (adminUser) {
            setCurrentTab("admin");
          } else {
            setLoginOpen(true);
          }
        }}
        onCustomerLoginToggle={() => {
          if (customerUser) {
            setCustomerProfileOpen(true);
          } else {
            setCustomerLoginOpen(true);
          }
        }}
        adminLoggedIn={!!adminUser}
        customerUser={customerUser}
      />

      {/* Main Container router tabs switcher */}
      <main className="flex-1 flex flex-col">
        {currentTab === "home" && (
          <div className="flex-col animate-fadeIn">
            {/* Cinematic Large displaying Hero */}
            <section className="relative px-6 md:px-12 py-24 md:py-36 border-b border-white/10 overflow-hidden bg-radial from-neutral-900 via-[#050505] to-[#050505] text-center md:text-left">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-12 relative z-10">
                
                {/* Left Text content info */}
                <div className="space-y-6 md:w-3/5">
                  <div className="inline-block px-3 py-1 border border-[#00FFAA]/40 text-[#00FFAA] text-[10px] uppercase tracking-[0.3em] font-bold backdrop-blur-sm bg-[#00FFAA]/5">
                    Authorized Premium Streetwear Dealer
                  </div>
                  <h1 className="text-5xl md:text-8xl leading-[0.9] font-black uppercase italic tracking-tighter text-white">
                    Rare <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00FFAA] via-white to-neutral-700">
                      Footwear
                    </span>
                  </h1>
                  <p className="text-neutral-400 max-w-md text-sm leading-relaxed">
                    Unlocking elite globally sourced sneaker models directly to Bilaspur. Real-time POS ledger stock holds applied dynamically on every collection drop.
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center md:justify-start">
                    <button
                      onClick={() => setCurrentTab("shop")}
                      className="px-8 py-4 bg-white text-black font-extrabold text-xs uppercase tracking-widest hover:bg-[#00FFAA] hover:text-black transition-all rounded-xl shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                    >
                      Browse Drops <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setCurrentTab("track")}
                      className="px-8 py-4 bg-transparent border border-white/20 hover:border-[#00FFAA] hover:text-[#00FFAA] text-white font-extrabold text-xs uppercase tracking-widest transition-all rounded-xl cursor-pointer"
                    >
                      Track Shipping
                    </button>
                  </div>
                </div>

                {/* Right Visual item mock */}
                <div className="md:w-2/5 flex justify-center relative select-none">
                  {/* Styled Sneaker card glass widget */}
                  <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-8 relative overflow-hidden flex flex-col justify-between h-80 w-80 shadow-2xl">
                    <div className="absolute -top-10 -right-10 w-44 h-44 bg-[#00FFAA]/10 rounded-full blur-3xl pointer-events-none"></div>
                    <div>
                      <h4 className="text-[10px] uppercase tracking-widest text-[#00FFAA] font-black">Featured Vault Release</h4>
                      <p className="text-2xl font-black italic uppercase text-white mt-1">Jordan 1 Retro High 'OG'</p>
                      <p className="text-sm font-mono text-neutral-400 mt-1">Released: ₹18,500</p>
                    </div>

                    <div className="flex justify-between items-end">
                      <span className="text-xs uppercase font-mono tracking-widest text-[#00FFAA]">POS CONNECTED</span>
                      <span className="text-[10px] font-mono text-neutral-500">Live stock sync</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Futuristic grids */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#111_1px,transparent_1px),linear-gradient(to_bottom,#111_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-35 pointer-events-none"></div>
            </section>

            {/* Quick specifications logos banner */}
            <section className="bg-black py-8 border-b border-white/10">
              <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                <div className="space-y-1">
                  <span className="text-white uppercase font-black text-sm tracking-wider">OFFLINE + ONLINE</span>
                  <p className="text-[10px] uppercase tracking-wider text-neutral-500">Synchronized Stock Live</p>
                </div>
                <div className="space-y-1">
                  <span className="text-white uppercase font-black text-sm tracking-wider">BUSY PDF INTEGRATED</span>
                  <p className="text-[10px] uppercase tracking-wider text-neutral-500">Auto LEDGER import OCR</p>
                </div>
                <div className="space-y-1">
                  <span className="text-white uppercase font-black text-sm tracking-wider">100% AUTHENTIC</span>
                  <p className="text-[10px] uppercase tracking-wider text-neutral-500">Curates with strict audit</p>
                </div>
                <div className="space-y-1">
                  <span className="text-white uppercase font-black text-sm tracking-wider">BILASPUR BOUTIQUE</span>
                  <p className="text-[10px] uppercase tracking-wider text-neutral-500">Telipara store connections</p>
                </div>
              </div>
            </section>

            {/* Trending Sneakers drop feed section */}
            <section className="max-w-7xl mx-auto px-6 py-16">
              <div className="flex flex-col md:flex-row justify-between items-center mb-10 text-center md:text-left gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-[#00FFAA] font-extrabold block">HOT RELEASES</span>
                  <h2 className="text-3xl font-black uppercase text-white mt-1">Trending Sneakers Drops</h2>
                </div>
                <button
                  onClick={() => setCurrentTab("shop")}
                  className="text-xs uppercase tracking-widest text-[#00FFAA] font-extrabold hover:underline"
                >
                  View full ledger ({products.length})
                </button>
              </div>

              {products.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-white/15 rounded-3xl select-none">
                  <Compass className="w-10 h-10 text-neutral-600 mx-auto mb-4 animate-pulse" />
                  <p className="text-sm font-sans font-bold text-white uppercase">New drops coming soon.</p>
                  <p className="text-xs text-neutral-500 font-mono uppercase mt-1">Admin catalog loading ledger systems currently.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                  {products.slice(0, 4).map((p) => (
                    <div
                      key={p.id}
                      onClick={() => setSelectedProduct(p)}
                      className="group bg-[#0a0a0a] border border-white/10 hover:border-[#00FFAA]/50 rounded-2xl overflow-hidden cursor-pointer transition-all hover:-translate-y-1"
                    >
                      <div className="aspect-square bg-gradient-to-b from-[#0a0a0a] to-[#040404] flex items-center justify-center p-4 relative">
                        {p.images && p.images[0] && p.images[0] !== "/placeholder-sneaker.png" ? (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="max-h-full max-w-full object-contain filter drop-shadow-[0_10px_10px_rgba(0,0,0,0.6)]"
                          />
                        ) : (
                          <span className="text-xs font-mono text-neutral-600 uppercase tracking-widest">No Image</span>
                        )}
                        <span className="absolute bottom-4 left-4 text-[9px] uppercase tracking-widest text-neutral-500 font-mono">
                          {p.brand}
                        </span>
                      </div>
                      <div className="p-4 border-t border-white/5 flex items-center justify-between">
                        <span className="text-sm font-bold text-white uppercase truncate pr-2 max-w-[150px]">{p.name}</span>
                        <span className="text-xs font-mono font-extrabold text-[#00FFAA]">₹{p.price.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Store hours details maps locator section */}
            <section className="bg-[#0a0a0a] border-t border-b border-white/10 py-16 px-6">
              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                
                {/* Text specs */}
                <div className="lg:col-span-4 space-y-6">
                  <span className="text-[10px] uppercase font-extrabold tracking-widest text-[#00FFAA]">LOCATE SHOE MAFIA</span>
                  <h3 className="text-3xl font-black uppercase text-white tracking-tight">Visit the boutique</h3>
                  <p className="text-sm text-neutral-400 leading-relaxed font-sans">
                    Drop by our physical flagship streetwear boutique located at the center of Telipara, Bilaspur for instant on-feet scans and limited physical pos billings.
                  </p>

                  <div className="space-y-4 font-mono text-xs">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-neutral-500 shrink-0 mt-0.5" />
                      <span>Bus Stand, Old Telephone Exchange Road, Telipara, Bilaspur, Chhattisgarh - 495001</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-neutral-500 shrink-0" />
                      <span>+91 75875 55558</span>
                    </div>
                    <div className="flex items-start gap-3">
                      <Watch className="w-5 h-5 text-neutral-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-white">STORE HOURS: {promotions.hours}</p>
                        <p className="text-neutral-500">OPERATES: {promotions.days}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Google Maps Embed iframe securely displaying location beautifully */}
                <div className="lg:col-span-8 h-80 rounded-2xl overflow-hidden border border-white/10 saturate-50 contrast-125">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3674.150917717614!2d82.15579997531!3d22.08383857983693!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a280b15740d12ab%3A0xe5a33c2e68b31a23!2sTelipara%2C%20Bilaspur%2C%20Chhattisgarh%20495001!5e0!3m2!1sen!2sin!4v1716834190281!5m2!1sen!2sin"
                    className="w-full h-full border-0"
                    allowFullScreen={false}
                    loading="lazy"
                    title="Shoe Mafia Location Map on Google"
                  ></iframe>
                </div>

              </div>
            </section>

            {/* Newsletter subscriber section conforming to standard aesthetics */}
            <section className="max-w-3xl mx-auto px-6 py-20 text-center space-y-6 select-none">
              <Mail className="w-12 h-12 text-[#00FFAA] mx-auto animate-pulse" />
              <h3 className="text-2xl font-black uppercase text-white tracking-tight">Access members drop calendars</h3>
              <p className="text-sm text-neutral-400 max-w-sm mx-auto">
                Join our premium list to parse stock ledger alerts and secure drop allocations.
              </p>

              {newsletterSubscribed ? (
                <div className="text-xs uppercase font-mono tracking-widest text-[#00FFAA] bg-[#00FFAA]/5 border border-[#00FFAA]/15 py-3 rounded-xl max-w-sm mx-auto">
                  ✓ Verified subscription active.
                </div>
              ) : (
                <form
                  onSubmit={(e) => { e.preventDefault(); setNewsletterSubscribed(true); }}
                  className="flex gap-2 max-w-md mx-auto"
                >
                  <input
                    type="email"
                    required
                    placeholder="Enter email e.g. hiker@gmail.com"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="flex-1 bg-[#0a0a0a] border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-white hover:bg-[#00FFAA] text-black font-extrabold text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer"
                  >
                    Subscribe
                  </button>
                </form>
              )}
            </section>

          </div>
        )}

        {currentTab === "shop" && (
          <ShopView
            products={products}
            onSelectProduct={setSelectedProduct}
            onAddToCart={handleAddToCart}
            onAddToWishlist={handleToggleWishlist}
            wishlistIds={wishlist.map(w => w.id)}
          />
        )}

        {currentTab === "cart" && (
          <CartView
            cart={cart}
            onUpdateQty={handleUpdateCartQty}
            onRemoveItem={handleRemoveCartItem}
            discount={discount}
            appliedCoupon={couponCode}
            onApplyCoupon={handleApplyCoupon}
            onProceedToCheckout={() => {
              if (cart.length > 0) {
                setCurrentTab("checkout");
              } else {
                setCurrentTab("shop");
              }
            }}
          />
        )}

        {currentTab === "checkout" && (
          <CheckoutView
            cart={cart}
            subtotal={cartSubtotal}
            discount={discount}
            tax={cartGst}
            total={cartGrandTotal}
            couponCode={couponCode}
            onPlaceOrder={handlePlaceOrder}
            onBackToCart={() => setCurrentTab("cart")}
            customerUser={customerUser}
          />
        )}

        {currentTab === "track" && (
          <TrackingView />
        )}

        {currentTab === "wishlist" && (
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 flex-1 flex flex-col">
            <h2 className="text-4xl font-black uppercase italic tracking-tighter text-white mb-8">
              My <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/20">Wishlist</span>
            </h2>

            {wishlist.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-20 text-center select-none text-neutral-500 text-xs uppercase tracking-widest leading-relaxed">
                <Heart className="w-10 h-10 text-neutral-700 mx-auto mb-4" />
                <span>Closet Wishlist indices empty. Browse Collections to add sneaker drops.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {wishlist.map(p => (
                  <div
                    key={p.id}
                    className="p-4 bg-[#0a0a0a] border border-white/5 rounded-2xl flex flex-col justify-between"
                  >
                    <div className="aspect-square bg-black flex items-center justify-center rounded-xl p-4">
                      {p.images && p.images[0] && p.images[0] !== "/placeholder-sneaker.png" ? (
                        <img src={p.images[0]} alt="" className="max-h-full max-w-full object-contain" />
                      ) : (
                        <span className="text-neutral-700 text-xs tracking-wider uppercase font-mono">SNEAKER</span>
                      )}
                    </div>
                    <div className="mt-4 flex justify-between items-center">
                      <span className="text-sm font-bold text-white uppercase truncate max-w-[120px]">{p.name}</span>
                      <button
                        onClick={() => setSelectedProduct(p)}
                        className="text-xs uppercase text-[#00FFAA] font-extrabold"
                      >
                        Grab
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentTab === "admin" && adminUser && (
          <div className="animate-fadeIn">
            <div className="max-w-7xl mx-auto px-6 pt-8 flex flex-col sm:flex-row items-center justify-between border-b border-white/10 pb-4 gap-4">
              <div>
                <h3 className="text-xl font-black tracking-tight uppercase text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-[#00FFAA]" /> Authenticated Admin Terminal
                </h3>
                <p className="text-xs text-neutral-400 mt-1 uppercase font-mono">Operator ID: {adminUser.username}</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 border border-white/10 hover:border-red-500 hover:text-red-500 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all cursor-pointer"
              >
                Sign Out operator
              </button>
            </div>
            <AdminPanel
              products={products}
              orders={orders}
              onRefreshData={() => {
                fetchProducts();
                // Also trigger order fetch update
                fetch("/api/orders/track/SM-ORD-")
                  .then(r => r.ok ? r.json() : [])
                  .then(data => setOrders(Array.isArray(data) ? data : []))
                  .catch(() => {});
              }}
            />
          </div>
        )}

        {currentTab === "about" && (
          <div className="max-w-3xl mx-auto px-6 py-16 space-y-8 text-center animate-fadeIn">
            <span className="text-[10px] uppercase font-bold text-[#00FFAA] tracking-widest px-3 py-1 bg-[#00FFAA]/5 border border-[#00FFAA]/25 rounded-full inline-block">
              Our Visionary Heritage
            </span>
            <h2 className="text-5xl font-black uppercase text-white tracking-tighter italic">THE SNEAKER MAFIA</h2>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-xl mx-auto font-sans">
              Founded at old telephone exchange road, Telipara, Bilaspur, SHOE MAFIA stands as Chhattisgarh's foremost specialized elite authorized streetwear platform. Built for sneakers community fanatics, we maintain the highest standards of physical POS inventory checks, code scannings, and original PDF invoicing.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 text-left font-mono text-xs">
              <div className="p-5 bg-[#0a0a0a] border border-white/5 rounded-2xl">
                <span className="text-[#00FFAA] font-black block mb-2">VETO VERIFIED</span>
                Every sneaker drop undergoes a rigorous multi-point physical authenticity inspection before allocation.
              </div>
              <div className="p-5 bg-[#0a0a0a] border border-white/5 rounded-2xl">
                <span className="text-[#00FFAA] font-black block mb-2">INTEGRATED BINARY</span>
                Instant database locks update offline walk-in POS billing grids and online storefront carts.
              </div>
              <div className="p-5 bg-[#0a0a0a] border border-white/5 rounded-2xl">
                <span className="text-[#00FFAA] font-black block mb-2">BUSY SYNC OCR</span>
                Seamless inventory uploads parsing product details, quantity metrics, and BCN values immediately via active OCR.
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Dynamic Selected Product specifications modal backdrop */}
      {selectedProduct && (
        <ProductDetailView
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onAddToWishlist={handleToggleWishlist}
          wishlistIds={wishlist.map(w => w.id)}
        />
      )}

      {/* Admin Credentials Login dialog overlay screen */}
      {loginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-[#0a0a0a] border border-white/10 p-6 md:p-8 w-full max-w-md rounded-3xl space-y-6 relative shadow-2xl animate-fadeIn">
            <button
              onClick={() => setLoginOpen(false)}
              className="absolute top-4 right-4 p-2 text-white/50 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <span className="text-[10px] uppercase tracking-widest text-[#00FFAA] font-extrabold font-mono">LOCK-IN ACCESS COMMAND</span>
              <h3 className="text-2xl font-black uppercase italic text-white flex justify-center gap-1">ADMIN PORTAL</h3>
              <p className="text-xs text-neutral-500">Sign in using specialized business credentials.</p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-1.5 font-mono">Operator ID</label>
                <input
                  type="text"
                  required
                  placeholder="Enter Operator ID"
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-[#00FFAA]"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-1.5 font-mono">Ledger Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-[#00FFAA]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-[#00FFAA] text-black font-black text-xs uppercase tracking-widest rounded-xl hover:bg-white transition-all cursor-pointer shadow-[0_0_8px_#00FFAA]"
              >
                Authenticate Terminal
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Customer Credentials Login / Register dialogue overlay screen */}
      {customerLoginOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-[#0a0a0a] border border-white/10 p-6 md:p-8 w-full max-w-md rounded-3xl space-y-6 relative shadow-2xl animate-fadeIn">
            <button
              onClick={() => {
                setCustomerLoginOpen(false);
                setCustAuthError("");
              }}
              className="absolute top-4 right-4 p-2 text-white/50 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <span className="text-[10px] uppercase tracking-widest text-[#00FFAA] font-extrabold font-mono">CUSTOMER PORTAL ACCESS</span>
              <h3 className="text-2xl font-black uppercase italic text-white flex justify-center gap-1">CUSTOMER SIGN-IN</h3>
              <p className="text-xs text-neutral-500">Sign in to track orders and claim loyal perks.</p>
            </div>

            {/* Sub-tabs to switch login vs registration mode */}
            <div className="flex border-b border-white/10 text-xs font-bold font-mono">
              <button
                onClick={() => {
                  setCustAuthMode("login");
                  setCustAuthError("");
                }}
                className={`flex-1 pb-3 text-center uppercase tracking-wider transition-colors ${custAuthMode === "login" ? "text-[#00FFAA] border-b-2 border-[#00FFAA]" : "text-neutral-500"}`}
              >
                Sign In
              </button>
              <button
                onClick={() => {
                  setCustAuthMode("register");
                  setCustAuthError("");
                }}
                className={`flex-1 pb-3 text-center uppercase tracking-wider transition-colors ${custAuthMode === "register" ? "text-[#00FFAA] border-b-2 border-[#00FFAA]" : "text-neutral-500"}`}
              >
                Register
              </button>
            </div>

            {custAuthError && (
              <div className="p-3 bg-red-950/30 border border-red-500/20 text-red-400 text-[11px] font-mono rounded-xl text-center">
                {custAuthError}
              </div>
            )}

            <form onSubmit={async (e) => {
              e.preventDefault();
              setCustAuthError("");
              try {
                const endpoint = custAuthMode === "login" ? "/api/auth/customer/login" : "/api/auth/customer/register";
                const payload = custAuthMode === "login" 
                  ? { username: custUsername, password: custPassword }
                  : { username: custUsername, password: custPassword, name: custName, phone: custPhone, email: custEmail };

                const res = await fetch(endpoint, {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(payload)
                });

                const data = await res.json();
                if (res.ok) {
                  setCustomerUser(data.user);
                  localStorage.setItem("shoe-mafia-customer", JSON.stringify(data.user));
                  setCustomerLoginOpen(false);
                  setCustUsername("");
                  setCustPassword("");
                  setCustName("");
                  setCustPhone("");
                  setCustEmail("");
                } else {
                  setCustAuthError(data.error || "Authentication procedure failed.");
                }
              } catch (err) {
                setCustAuthError("Authorization server offline.");
              }
            }} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-1.5 font-mono">Username</label>
                <input
                  type="text"
                  required
                  placeholder="Select account login handle"
                  value={custUsername}
                  onChange={(e) => setCustUsername(e.target.value)}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-[#00FFAA]"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-1.5 font-mono">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={custPassword}
                  onChange={(e) => setCustPassword(e.target.value)}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-[#00FFAA]"
                />
              </div>

              {custAuthMode === "register" && (
                <>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-1.5 font-mono">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter legal identity name"
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      className="w-full bg-[#050505] border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-[#00FFAA]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-1.5 font-mono">Contact Phone Number</label>
                    <input
                      type="tel"
                      placeholder="Contact address number"
                      value={custPhone}
                      onChange={(e) => setCustPhone(e.target.value)}
                      className="w-full bg-[#050505] border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-[#00FFAA]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-1.5 font-mono">Email Address</label>
                    <input
                      type="email"
                      placeholder="Personal contact email"
                      value={custEmail}
                      onChange={(e) => setCustEmail(e.target.value)}
                      className="w-full bg-[#050505] border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-[#00FFAA]"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                className="w-full py-3.5 bg-[#00FFAA] text-black font-black text-xs uppercase tracking-widest rounded-xl hover:bg-white transition-all cursor-pointer shadow-[0_0_8px_#00FFAA]"
              >
                {custAuthMode === "login" ? "Accredit Identity" : "Launch Customer Account"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Customer Profile overlay screen */}
      {customerProfileOpen && customerUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="bg-[#0a0a0a] border border-white/10 p-6 md:p-8 w-full max-w-lg rounded-3xl space-y-6 relative shadow-2xl animate-fadeIn">
            <button
              onClick={() => setCustomerProfileOpen(false)}
              className="absolute top-4 right-4 p-2 text-white/50 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] uppercase tracking-widest text-[#00FFAA] font-extrabold font-mono">SUBSCRIBER CREDENTIALS SHEET</span>
              <h3 className="text-2xl font-black uppercase italic text-white">MY CUSTOMER ACCOUNT</h3>
              <p className="text-xs text-neutral-400">Manage orders, check loyalty, and manage session logs.</p>
            </div>

            {/* Profile specifications */}
            <div className="p-4 bg-neutral-950 border border-white/5 rounded-2xl grid grid-cols-2 gap-4 text-xs font-mono">
              <div>
                <span className="text-[9px] text-neutral-500 uppercase block">Account Owner</span>
                <span className="text-white font-bold text-sm tracking-wide">{customerUser.name}</span>
              </div>
              <div>
                <span className="text-[9px] text-neutral-500 uppercase block">Username</span>
                <span className="text-white font-bold text-sm tracking-wide">@{customerUser.username}</span>
              </div>
              <div>
                <span className="text-[9px] text-neutral-500 uppercase block">Address Contact Phone</span>
                <span className="text-neutral-300">{customerUser.phone || "Not specified"}</span>
              </div>
              <div>
                <span className="text-[9px] text-neutral-500 uppercase block">Contact Email Link</span>
                <span className="text-neutral-300 truncate">{customerUser.email || "Not specified"}</span>
              </div>
            </div>

            {/* Loyalty tier info */}
            <div className="p-4 bg-gradient-to-r from-neutral-900 to-black border border-white/10 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[9px] text-[#00FFAA] uppercase font-bold tracking-widest font-mono block">LOYALTY PERKS STATUS</span>
                <span className="text-white text-sm font-black uppercase italic">MAFIA INBOUND MEMBER</span>
              </div>
              <div className="px-3 py-1 bg-[#00FFAA] text-black font-mono font-extrabold text-[10px] uppercase rounded-full tracking-wider animate-pulse">
                Bronze Tier Active
              </div>
            </div>

            {/* Active / past orders made by this user */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block font-mono">Sync Order History</span>
              <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {(() => {
                  // Let's filter orders dynamically
                  const matchedOrders = orders.filter(
                    o => 
                      o.customerName?.toLowerCase() === customerUser.name?.toLowerCase() ||
                      (customerUser.phone && o.customerPhone?.replace(/\D/g, '') === customerUser.phone?.replace(/\D/g, '')) ||
                      (customerUser.email && o.customerEmail?.toLowerCase() === customerUser.email?.toLowerCase())
                  );

                  if (matchedOrders.length === 0) {
                    return (
                      <div className="text-[11px] text-neutral-500 text-center py-6 border border-white/5 border-dashed rounded-xl uppercase tracking-wider">
                        No transactions registered under this profile yet.
                      </div>
                    );
                  }

                  return matchedOrders.map(o => (
                    <div key={o.id} className="p-3 bg-neutral-950/80 border border-white/5 rounded-xl flex items-center justify-between text-xs font-mono">
                      <div>
                        <p className="text-[#00FFAA] font-bold">{o.id}</p>
                        <p className="text-[10px] text-neutral-500">
                          {new Date(o.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short"
                          })}
                          {' • '}
                          ₹{o.total.toLocaleString("en-IN")}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-semibold ${
                          o.status === "Delivered" ? "bg-emerald-500/10 text-emerald-400" :
                          o.status === "Shipped" ? "bg-blue-500/10 text-blue-400" :
                          o.status === "Pending" ? "bg-amber-500/10 text-amber-500" :
                          "bg-white/10 text-neutral-300"
                        }`}>
                          {o.status}
                        </span>
                        <button
                          onClick={() => {
                            setCustomerProfileOpen(false);
                            // We can go to track order tab and initiate tracker!
                            setCurrentTab("track");
                          }}
                          className="text-[9px] uppercase tracking-wider text-neutral-500 hover:text-white underline block mt-1 cursor-pointer transition-colors"
                        >
                          Locate Dispatch
                        </button>
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>

            <button
              onClick={() => {
                setCustomerUser(null);
                localStorage.removeItem("shoe-mafia-customer");
                setCustomerProfileOpen(false);
              }}
              className="w-full py-3 bg-neutral-900 hover:bg-red-950 hover:text-red-400 border border-white/10 hover:border-red-500/20 text-neutral-400 font-extrabold text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer"
            >
              Sign Out Customer Profile
            </button>
          </div>
        </div>
      )}

      {/* Global Inbound Search Dialog frame */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/90 backdrop-blur-sm pt-20">
          <div className="bg-[#0a0a0a] border border-white/10 p-5 w-full max-w-2xl rounded-3xl space-y-4 relative">
            <button
              onClick={() => { setSearchOpen(false); setSearchVal(""); }}
              className="absolute top-4 right-4 text-neutral-500 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                autoFocus
                placeholder="Search rare Yeezy, Jordan, Nike collections..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-2xl py-3.5 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-[#00FFAA]"
              />
            </div>

            {searchVal.trim() && (
              <div className="divide-y divide-white/5 max-h-64 overflow-y-auto pr-2 space-y-2">
                {products
                  .filter(p => p.name.toLowerCase().includes(searchVal.toLowerCase()) || p.brand.toLowerCase().includes(searchVal.toLowerCase()))
                  .map(p => (
                    <div
                      key={p.id}
                      onClick={() => { setSelectedProduct(p); setSearchOpen(false); setSearchVal(""); }}
                      className="flex justify-between items-center py-2.5 hover:bg-white/5 px-2 rounded-lg cursor-pointer transition-colors"
                    >
                      <span className="text-xs uppercase text-white font-bold">{p.name} [{p.brand}]</span>
                      <span className="text-xs font-mono font-bold text-[#00FFAA]">₹{p.price.toLocaleString("en-IN")}</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      <Footer onChangeTab={setCurrentTab} />

    </div>
  );
}
