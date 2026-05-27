import React, { useState } from "react";
import { Product } from "../types";
import { Barcode } from "./Barcode";
import { X, ShieldCheck, Truck, RefreshCw, ShoppingCart, Heart, Calendar } from "lucide-react";

interface ProductDetailViewProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (p: Product, size: string) => void;
  onAddToWishlist: (p: Product) => void;
  wishlistIds: string[];
}

export default function ProductDetailView({
  product,
  onClose,
  onAddToCart,
  onAddToWishlist,
  wishlistIds
}: ProductDetailViewProps) {
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  if (!product) return null;

  const isWishlisted = wishlistIds.includes(product.id);
  const isOutOfStock = product.quantity <= 0;

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert("Please select your sneaker size first.");
      return;
    }
    onAddToCart(product, selectedSize);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-[#0a0a0a] border border-white/10 rounded-3xl overflow-hidden shadow-2xl my-8">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-20 p-2 bg-black/60 hover:bg-[#00FFAA] hover:text-black rounded-full text-white/80 transition-colors cursor-pointer border border-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2">
          {/* Left Gallery Panel */}
          <div className="p-6 md:p-10 bg-[#070707] flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10">
            <div>
              {/* Limited Edition badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#00FFAA]/10 border border-[#00FFAA]/25 rounded-full text-[10px] text-[#00FFAA] uppercase tracking-[0.2em] font-black mb-6">
                <Calendar className="w-3.5 h-3.5" /> High-Release Limited Collectible
              </div>

              {/* Main Shoe graphic container */}
              <div className="h-72 md:h-96 flex items-center justify-center relative p-6 bg-gradient-to-b from-[#0a0a0a] to-transparent rounded-2xl border border-white/5">
                {product.images && product.images[activeImageIndex] && product.images[activeImageIndex] !== "/placeholder-sneaker.png" ? (
                  <img
                    src={product.images[activeImageIndex]}
                    alt={product.name}
                    className="max-h-full max-w-full object-contain filter drop-shadow-[0_20px_20px_rgba(0,0,0,0.8)]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center opacity-25">
                    <span className="text-8xl italic font-black text-white">MAFIA</span>
                    <span className="text-xs uppercase font-mono mt-2 tracking-widest text-[#00FFAA]">No Image Uploaded</span>
                  </div>
                )}
                {/* Visual glows behind sneaker */}
                <div className="absolute w-44 h-44 bg-[#00FFAA]/5 blur-3xl rounded-full pointer-events-none"></div>
              </div>
            </div>

            {/* Selector list of thumbnails if more than 1 image is present */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-3 justify-center mt-6">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border bg-neutral-900 flex items-center justify-center p-1 cursor-pointer transition-all ${
                      idx === activeImageIndex ? "border-[#00FFAA]" : "border-white/10"
                    }`}
                  >
                    <img src={img} alt="" className="max-h-full max-w-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Product Specifications Panel */}
          <div className="p-6 md:p-10 flex flex-col justify-between">
            <div>
              {/* Product metadata */}
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-mono text-neutral-500 uppercase">SKU: {product.sku}</span>
                <span className="px-3 py-1 bg-white/5 border border-white/10 text-xs font-mono text-neutral-400 capitalize">
                  {product.category}
                </span>
              </div>

              <h2 className="text-3xl md:text-4xl font-black tracking-tight uppercase italic text-white mb-2 leading-tight">
                {product.name}
              </h2>
              
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-3xl font-black font-mono tracking-tight text-[#00FFAA]">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                <span className="text-xs text-neutral-500 font-mono">Incl. 18% GST (₹{Math.floor(product.price * 0.18).toLocaleString("en-IN")})</span>
              </div>

              {/* Description */}
              <div className="mb-8">
                <h4 className="text-xs uppercase tracking-widest text-neutral-500 font-bold mb-2">Product Story</h4>
                <p className="text-sm text-neutral-300 leading-relaxed font-sans">
                  {product.description}
                </p>
              </div>

              {/* Shoe sizes trigger selections */}
              <div className="mb-8">
                <div className="flex justify-between items-center mb-3">
                  <h4 className="text-xs uppercase tracking-widest text-neutral-500 font-bold">Select Footwear Size</h4>
                  <span className="text-xs font-mono text-[#00FFAA]">Standard UK/US sizes</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => !isOutOfStock && setSelectedSize(size)}
                      disabled={isOutOfStock}
                      className={`min-w-12 h-12 rounded-xl text-sm font-black transition-all flex items-center justify-center cursor-pointer border ${
                        selectedSize === size
                          ? "bg-[#00FFAA] text-black border-[#00FFAA] shadow-[0_0_12px_rgba(0,255,170,0.4)]"
                          : "bg-neutral-900 text-white border-white/10 hover:border-[#00FFAA]/50"
                      } ${isOutOfStock ? "opacity-30 cursor-not-allowed" : ""}`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Real-time sync tracker info */}
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl mb-8 flex items-center justify-between">
                <div>
                  <h5 className="text-[10px] uppercase tracking-wider text-neutral-400 font-black">Stock Synchronization STATUS</h5>
                  <p className="text-xs text-neutral-500 font-mono mt-1">Managed live with Bilaspur walk-in POS</p>
                </div>
                <div className="text-right">
                  {isOutOfStock ? (
                    <span className="text-xs font-mono text-red-500 font-bold">Sold Out</span>
                  ) : (
                    <span className="text-xs font-mono text-[#00FFAA] font-bold">{product.quantity} Pairs Allocated</span>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Actions Frame */}
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                {isOutOfStock ? (
                  <button
                    disabled
                    className="w-full h-14 bg-neutral-900 border border-white/5 font-black text-neutral-600 text-sm uppercase tracking-widest rounded-2xl cursor-not-allowed flex items-center justify-center"
                  >
                    Out of Stock
                  </button>
                ) : (
                  <button
                    onClick={handleAddToCart}
                    className="w-full h-14 bg-white hover:bg-[#00FFAA] text-black font-black text-sm uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" /> Add To Closet
                  </button>
                )}

                <button
                  onClick={() => onAddToWishlist(product)}
                  className={`w-full h-14 rounded-2xl border transition-all text-sm uppercase tracking-widest font-bold flex items-center justify-center gap-2 cursor-pointer ${
                    isWishlisted
                      ? "bg-red-500/10 text-red-500 border-red-500/20"
                      : "bg-black text-white border-white/20 hover:border-white"
                  }`}
                >
                  <Heart className="w-4 h-4" fill={isWishlisted ? "currentColor" : "none"} /> {isWishlisted ? "WIshlisted" : "Add to Wishlist"}
                </button>
              </div>

              {/* Barcode section directly in specifications */}
              <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center gap-6 justify-between">
                <div className="text-center sm:text-left">
                  <h5 className="text-xs uppercase tracking-widest text-neutral-400 font-bold mb-1">Authentic Product Barcode</h5>
                  <p className="text-xs text-neutral-500 leading-relaxed max-w-xs">
                    Original POS-compatible, and scannable barcode preservation. Syncs immediately.
                  </p>
                </div>
                <div className="shrink-0">
                  <Barcode value={product.barcode} />
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
