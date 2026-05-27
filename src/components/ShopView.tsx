import React, { useState } from "react";
import { Product } from "../types";
import { Sliders, Search, Heart, Sparkles, Filter, X, ArrowUpDown } from "lucide-react";

interface ShopViewProps {
  products: Product[];
  onSelectProduct: (p: Product) => void;
  onAddToCart: (p: Product, size: string) => void;
  onAddToWishlist: (p: Product) => void;
  wishlistIds: string[];
}

export default function ShopView({
  products,
  onSelectProduct,
  onAddToCart,
  onAddToWishlist,
  wishlistIds
}: ShopViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSize, setSelectedSize] = useState("All");
  const [sortBy, setSortBy] = useState<"none" | "lowHigh" | "highLow">("none");

  // Get dynamic listing options populated from the database
  const brands = ["All", ...Array.from(new Set(products.map(p => p.brand)))];
  const categories = ["All", ...Array.from(new Set(products.map(p => p.category)))];
  const sizes = ["All", "7", "8", "9", "10", "11", "12"];

  // Filter products based on active indicators, and support hiding if out of stock + autoHide is active
  const filteredProducts = products.filter(p => {
    // Hide out of stock if autoHide is enabled
    if (p.quantity <= 0 && p.autoHide) return false;

    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesBrand = selectedBrand === "All" || p.brand === selectedBrand;
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    const matchesSize = selectedSize === "All" || p.sizes.includes(selectedSize);

    return matchesSearch && matchesBrand && matchesCategory && matchesSize;
  });

  // Sort mechanism
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "lowHigh") return a.price - b.price;
    if (sortBy === "highLow") return b.price - a.price;
    return 0; // Default alphabetical or insert order
  });

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedBrand("All");
    setSelectedCategory("All");
    setSelectedSize("All");
    setSortBy("none");
  };

  if (!products || products.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-24 px-6 text-center select-none bg-[#050505]">
        <div className="relative mb-6">
          <div className="absolute inset-0 w-32 h-32 bg-[#00FFAA]/5 blur-2xl rounded-full mx-auto"></div>
          <Sparkles className="w-16 h-16 text-neutral-600 animate-pulse mx-auto relative z-10" />
        </div>
        <h2 className="text-4xl font-black tracking-tight uppercase italic text-white mb-2">
          New drops coming soon.
        </h2>
        <p className="text-sm font-mono text-neutral-500 tracking-wider uppercase max-w-sm">
          SHOE MAFIA extreme collections are currently locking stock. Syncing with offline Bilaspur ledger.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 bg-[#050505]">
      {/* Category header display */}
      <div className="mb-10 text-center md:text-left">
        <h2 className="text-5xl font-black tracking-tighter uppercase italic text-white line-clamp-1">
          Rare <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/20">Collections</span>
        </h2>
        <p className="text-xs uppercase tracking-[0.3em] font-bold text-[#00FFAA] mt-2">
          {sortedProducts.length} Premium drops syncing in Real-time
        </p>
      </div>

      {/* Control bar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-10">
        {/* Search input with icons */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 z-10 h-4 text-neutral-500" />
          <input
            type="text"
            placeholder="Search brand, model, SKU, BCN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-[#00FFAA] transition-all"
          />
        </div>

        {/* Brand Filter */}
        <div className="relative flex items-center gap-2">
          <span className="text-xs text-neutral-400 uppercase tracking-widest shrink-0 font-bold">Brand:</span>
          <select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl py-3 px-3 text-sm text-white focus:outline-none focus:border-[#00FFAA]"
          >
            {brands.map(b => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div className="relative flex items-center gap-2">
          <span className="text-xs text-neutral-400 uppercase tracking-widest shrink-0 font-bold">Type:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl py-3 px-3 text-sm text-white focus:outline-none focus:border-[#00FFAA]"
          >
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Sort mechanism */}
        <div className="relative flex items-center gap-2">
          <span className="text-xs text-neutral-400 uppercase tracking-widest shrink-0 font-bold">Price:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full bg-[#0a0a0a] border border-white/10 rounded-xl py-3 px-3 text-sm text-[#00FFAA] font-bold focus:outline-none focus:border-[#00FFAA]"
          >
            <option value="none">Default Sort</option>
            <option value="lowHigh">Price: Low to High</option>
            <option value="highLow">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Quick filter summary flags */}
      {(selectedBrand !== "All" || selectedCategory !== "All" || selectedSize !== "All" || searchTerm) && (
        <div className="flex flex-wrap items-center gap-2 mb-8 bg-[#0a0a0a] p-3 border border-white/10 rounded-xl">
          <span className="text-xs uppercase tracking-wider text-neutral-400 font-bold">Filters:</span>
          {selectedBrand !== "All" && (
            <span className="px-3 py-1 bg-white/5 border border-white/10 text-xs text-white rounded-full flex items-center gap-1">
              Brand: {selectedBrand}
              <X className="w-3 h-3 cursor-pointer text-[#00FFAA]" onClick={() => setSelectedBrand("All")} />
            </span>
          )}
          {selectedCategory !== "All" && (
            <span className="px-3 py-1 bg-white/5 border border-white/10 text-xs text-white rounded-full flex items-center gap-1">
              Cat: {selectedCategory}
              <X className="w-3 h-3 cursor-pointer text-[#00FFAA]" onClick={() => setSelectedCategory("All")} />
            </span>
          )}
          {searchTerm && (
            <span className="px-3 py-1 bg-white/5 border border-white/10 text-xs text-white rounded-full flex items-center gap-1">
              Query: "{searchTerm}"
              <X className="w-3 h-3 cursor-pointer text-[#00FFAA]" onClick={() => setSearchTerm("")} />
            </span>
          )}
          <button
            onClick={clearFilters}
            className="text-xs text-[#00FFAA] hover:underline uppercase tracking-wide font-extrabold ml-auto shrink-0"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Products Grid Feed */}
      {sortedProducts.length === 0 ? (
        <div className="py-24 text-center border border-dashed border-white/10 rounded-2xl bg-[#0a0a0a]/50">
          <Sliders className="w-12 h-12 text-neutral-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold uppercase text-white mb-1">No matching sneaker drops</h3>
          <p className="text-xs font-mono text-neutral-500">Try adjusting your filters or search terms.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {sortedProducts.map((p) => {
            const isWishlisted = wishlistIds.includes(p.id);
            const isOutOfStock = p.quantity <= 0;

            return (
              <div
                key={p.id}
                className="group relative bg-[#0a0a0a] border border-white/10 hover:border-[#00FFAA]/50 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 transform hover:-translate-y-1"
              >
                {/* Visual Image container */}
                <div className="relative aspect-square py-6 px-4 bg-gradient-to-b from-[#0a0a0a] to-[#040404] flex items-center justify-center overflow-hidden">
                  
                  {/* Stock Tag Indicator */}
                  {isOutOfStock ? (
                    <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-red-600 text-white font-black text-[10px] uppercase tracking-widest rounded">
                      Out of Stock
                    </div>
                  ) : p.quantity <= p.lowStockAlert ? (
                    <div className="absolute top-4 left-4 z-10 px-3 py-1 bg-[#00FFAA] text-black font-black text-[10px] uppercase tracking-widest rounded shadow-[0_0_10px_#00FFAA]">
                      Rare Drop remaining ({p.quantity})
                    </div>
                  ) : null}

                  {/* Brand logo label */}
                  <div className="absolute top-4 right-4 z-10 flex gap-1.5 items-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddToWishlist(p);
                      }}
                      className={`p-2 rounded-full cursor-pointer backdrop-blur-xl transition-all ${
                        isWishlisted 
                          ? "bg-red-500/20 text-red-500 border border-red-500/30" 
                          : "bg-white/5 text-white/50 hover:text-white border border-white/10"
                      }`}
                    >
                      <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} />
                    </button>
                  </div>

                  {/* Product Primary Graphic */}
                  <div 
                    onClick={() => onSelectProduct(p)}
                    className="w-full h-full max-h-56 flex items-center justify-center cursor-pointer transition-transform duration-500 group-hover:scale-110"
                  >
                    {p.images && p.images[0] && p.images[0] !== "/placeholder-sneaker.png" ? (
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="max-h-full max-w-full object-contain filter drop-shadow-[0_15px_15px_rgba(0,0,0,0.7)]"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      /* Creative Vector Replacement Sneaker Placeholder to look highly stylized */
                      <div className="w-44 h-24 bg-neutral-900 border border-white/10 rounded-xl relative flex flex-col items-center justify-center font-black italic tracking-tighter text-white/20 select-none">
                        <span className="text-3xl tracking-widest uppercase">MAFIA</span>
                        <span className="text-[10px] uppercase font-mono tracking-widest text-[#00FFAA] mt-1">₹{p.price.toLocaleString("en-IN")}</span>
                        {/* Abstract sneaker swoosh lines */}
                        <div className="absolute -bottom-2 w-full h-0.5 bg-gradient-to-r from-transparent via-[#00FFAA]/30 to-transparent"></div>
                      </div>
                    )}
                  </div>

                  {/* Subtle ambient blur light behind sneaker */}
                  <div className="absolute w-36 h-36 bg-[#00FFAA]/5 blur-3xl rounded-full pointer-events-none"></div>
                </div>

                {/* Info and Purchase container */}
                <div className="p-5 flex-1 flex flex-col justify-between border-t border-white/5">
                  <div className="cursor-pointer" onClick={() => onSelectProduct(p)}>
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="text-[9px] uppercase tracking-widest text-[#00FFAA] font-extrabold bg-[#00FFAA]/5 border border-[#00FFAA]/10 px-2 py-0.5 rounded">
                        {p.brand}
                      </span>
                      <span className="text-[10px] font-mono text-neutral-500">{p.sku}</span>
                    </div>

                    <h4 className="text-base font-black tracking-tight uppercase text-white line-clamp-1 group-hover:text-[#00FFAA] transition-colors leading-tight">
                      {p.name}
                    </h4>
                    <p className="text-xs text-neutral-400 mt-1.5 line-clamp-2 leading-relaxed">
                      {p.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/5 flex items-center justify-between">
                    <div>
                      <p className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold">Standard Price</p>
                      <p className="text-lg font-black font-mono tracking-tight text-[#00FFAA]">
                        ₹{p.price.toLocaleString("en-IN")}
                      </p>
                    </div>

                    {isOutOfStock ? (
                      <button
                        disabled
                        className="px-4 py-2 bg-neutral-900 border border-white/5 text-neutral-500 text-xs uppercase tracking-widest font-black rounded-lg cursor-not-allowed"
                      >
                        SOLD OUT
                      </button>
                    ) : (
                      <button
                        onClick={() => onSelectProduct(p)}
                        className="px-4 py-2 bg-white text-black hover:bg-[#00FFAA] hover:text-black transition-all text-xs uppercase tracking-widest font-bold.5 rounded-lg font-bold shadow-lg"
                      >
                        Grab Drop
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
