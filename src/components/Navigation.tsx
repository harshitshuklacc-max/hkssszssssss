import React from "react";
import { ShoppingBag, Heart, ShieldAlert, Wifi, Phone, MapPin, Search, User } from "lucide-react";

interface NavigationProps {
  currentTab: string;
  onChangeTab: (tab: string) => void;
  cartCount: number;
  wishlistCount: number;
  onSearchToggle: () => void;
  onAdminLoginToggle: () => void;
  onCustomerLoginToggle: () => void;
  adminLoggedIn: boolean;
  customerUser: { username: string; name: string; role: string } | null;
}

export function Header({
  currentTab,
  onChangeTab,
  cartCount,
  wishlistCount,
  onSearchToggle,
  onAdminLoginToggle,
  onCustomerLoginToggle,
  adminLoggedIn,
  customerUser
}: NavigationProps) {
  return (
    <header className="h-20 border-b border-white/10 px-4 md:px-10 flex items-center justify-between glass-morphic sticky top-0 z-50 transition-all duration-300">
      <div className="flex items-center gap-6 md:gap-8">
        <span 
          onClick={() => onChangeTab("home")}
          className="text-2xl font-black tracking-tighter uppercase italic cursor-pointer select-none text-white hover:text-[#00FFAA] transition-all"
        >
          SHOE MAFIA
        </span>
        
        <nav className="hidden lg:flex gap-6 text-[11px] uppercase tracking-[0.2em] font-semibold text-white/50">
          <button 
            onClick={() => onChangeTab("home")}
            className={`hover:text-white transition-colors cursor-pointer ${currentTab === "home" ? "text-[#00FFAA]" : ""}`}
          >
            Home
          </button>
          <button 
            onClick={() => onChangeTab("shop")}
            className={`hover:text-white transition-colors cursor-pointer ${currentTab === "shop" ? "text-[#00FFAA]" : ""}`}
          >
            Collections
          </button>
          <button 
            onClick={() => onChangeTab("track")}
            className={`hover:text-white transition-colors cursor-pointer ${currentTab === "track" ? "text-[#00FFAA]" : ""}`}
          >
            Track Order
          </button>
          <button 
            onClick={() => onChangeTab("about")}
            className={`hover:text-white transition-colors cursor-pointer ${currentTab === "about" ? "text-[#00FFAA]" : ""}`}
          >
            Story
          </button>
          <button 
            onClick={() => {
              if (adminLoggedIn) {
                onChangeTab("admin");
              } else {
                onAdminLoginToggle();
              }
            }}
            className={`hover:text-white transition-colors cursor-pointer ${currentTab === "admin" || currentTab === "pos" ? "text-[#00FFAA]" : ""}`}
          >
            Admin Panel
          </button>
        </nav>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        {/* Phone details hidden on tiny screens */}
        <div className="hidden sm:block text-right">
          <p className="text-[9px] uppercase tracking-widest text-white/40">Telipara, Bilaspur</p>
          <p className="text-[11px] font-mono text-neutral-300">+91 75875 55558</p>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-3 md:gap-4">
          <button 
            onClick={onSearchToggle}
            className="p-2 text-white/60 hover:text-[#00FFAA] transition-colors cursor-pointer"
            title="Search Products"
          >
            <Search className="w-5 h-5" />
          </button>

          <button 
            onClick={() => onChangeTab("wishlist")}
            className="p-2 text-white/60 hover:text-[#00FFAA] transition-colors relative cursor-pointer"
            title="Wishlist"
          >
            <Heart className="w-5 h-5" />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[9px] flex items-center justify-center font-bold">
                {wishlistCount}
              </span>
            )}
          </button>

          <button 
            onClick={() => onChangeTab("cart")}
            className="p-2 text-white/60 hover:text-[#00FFAA] transition-colors relative cursor-pointer"
            title="Shopping Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 w-4.5 h-4.5 bg-[#00FFAA] text-black rounded-full text-[9px] flex items-center justify-center font-black">
                {cartCount}
              </span>
            )}
          </button>

          {/* Separate Customer profile section */}
          <button 
            onClick={onCustomerLoginToggle}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/20 bg-white/5 hover:border-[#00FFAA]/50 hover:bg-[#00FFAA]/5 transition-all text-xs font-semibold cursor-pointer shrink-0"
            title={customerUser ? `Logged in as ${customerUser.name}` : "Customer Account"}
          >
            <User className={`w-4 h-4 ${customerUser ? "text-[#00FFAA]" : "text-white/60"}`} />
            <span className="hidden sm:inline max-w-[80px] truncate text-white">
              {customerUser ? customerUser.name : "Account"}
            </span>
          </button>

          {/* Tiny Admin Console Gateway indicator on the very right */}
          <button 
            onClick={() => {
              if (adminLoggedIn) {
                onChangeTab("admin");
              } else {
                onAdminLoginToggle();
              }
            }}
            className="w-9 h-9 rounded-full border border-white/20 flex items-center justify-center bg-white/5 cursor-pointer hover:border-[#00FFAA]/45 hover:bg-white/10 transition-all ml-1 shrink-0"
            title="Admin & POS Console"
          >
            <div className={`w-3.5 h-3.5 rounded-full ${adminLoggedIn ? "bg-[#00FFAA] shadow-[0_0_10px_#00FFAA]" : "bg-white/30"}`}></div>
          </button>
        </div>
      </div>
    </header>
  );
}

export function Footer({ onChangeTab }: { onChangeTab: (tab: string) => void }) {
  return (
    <footer className="mt-auto bg-black border-t border-white/10">
      {/* Upper footer links and location info */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="text-xl font-bold italic tracking-tighter uppercase text-white mb-4">SHOE MAFIA</h3>
          <p className="text-sm text-neutral-400 mb-4 max-w-sm">
            India's premier high-end sneaker and streetwear footwear store. Elevating active street culture through curated drops and scanner-integrated physical POS networks.
          </p>
          <div className="flex gap-4 text-xs tracking-wider uppercase text-neutral-500 font-bold">
            <span className="text-[#00FFAA]">#AuthenticFootwearOnly</span>
          </div>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest text-[#00FFAA] font-bold mb-4">Bilaspur Boutique</h4>
          <p className="text-sm text-neutral-300 flex items-start gap-2 mb-2">
            <MapPin className="w-4 h-4 text-neutral-400 shrink-0 mt-0.5" />
            <span>Bus Stand, Old Telephone Exchange Road, Telipara, Bilaspur, Chhattisgarh 495001, India</span>
          </p>
          <p className="text-sm text-neutral-300 flex items-center gap-2">
            <Phone className="w-4 h-4 text-neutral-400 shrink-0" />
            <span>+91 75875 55558</span>
          </p>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-widest text-white font-bold mb-4">Browse Sections</h4>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <button onClick={() => onChangeTab("shop")} className="text-left text-neutral-400 hover:text-white transition-colors cursor-pointer">All Sneakers</button>
            <button onClick={() => onChangeTab("about")} className="text-left text-neutral-400 hover:text-white transition-colors cursor-pointer">About Us</button>
            <button onClick={() => onChangeTab("track")} className="text-left text-neutral-400 hover:text-white transition-colors cursor-pointer">Track Order</button>
            <button onClick={() => onChangeTab("admin")} className="text-left text-neutral-400 hover:text-white transition-colors cursor-pointer">Admin Panel</button>
          </div>
        </div>
      </div>

      {/* Extreme bottom visual status band */}
      <div className="h-12 border-t border-white/10 px-4 md:px-10 flex flex-col md:flex-row items-center justify-between text-[10px] uppercase tracking-[0.2em] font-semibold text-white/40 gap-2 md:gap-0 bg-neutral-950 py-2 md:py-0">
        <div className="flex gap-4 md:gap-6">
          <span>Authenticity Guaranteed 100%</span>
          <span className="text-white/10 hidden sm:inline">|</span>
          <span>Zero Fake Policy</span>
          <span className="text-white/10 hidden sm:inline">|</span>
          <span>Pan-India Delivery</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[#00FFAA] flex items-center gap-2 font-mono">
            <span className="w-2 h-2 rounded-full bg-[#00FFAA] animate-pulse"></span>
            Live Bilaspur Store Connection
          </span>
        </div>
      </div>
    </footer>
  );
}
