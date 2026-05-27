import React, { useState } from "react";
import { CartItem, Coupon } from "../types";
import { Trash2, Plus, Minus, Ticket, ArrowRight, ShieldCheck, ShoppingBag } from "lucide-react";

interface CartViewProps {
  cart: CartItem[];
  onUpdateQty: (index: number, newQty: number) => void;
  onRemoveItem: (index: number) => void;
  onProceedToCheckout: () => void;
  appliedCoupon: string;
  onApplyCoupon: (code: string) => Promise<boolean>;
  discount: number;
}

export default function CartView({
  cart,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
  appliedCoupon,
  onApplyCoupon,
  discount
}: CartViewProps) {
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const gstAmount = Math.floor((subtotal - discount) * 0.18);
  const finalTotal = (subtotal - discount) + gstAmount;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    setCouponSuccess(false);
    
    if (!couponInput.trim()) return;

    const worked = await onApplyCoupon(couponInput.trim());
    if (worked) {
      setCouponSuccess(true);
    } else {
      setCouponError("Invalid or inactive coupon code.");
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center select-none bg-[#050505]">
        <div className="w-20 h-20 bg-neutral-900 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-8 h-8 text-neutral-500" />
        </div>
        <h2 className="text-3xl font-black uppercase italic text-white mb-2">Closet index empty</h2>
        <p className="text-sm font-sans text-neutral-400 mb-8 leading-relaxed">
          No premium hype releases have been locked in yet. Head over to collections to select your sizes before checkout.
        </p>
        <button
          onClick={onProceedToCheckout} // Fallback trigger
          className="px-6 py-3 bg-[#00FFAA] text-black font-black text-xs uppercase tracking-widest rounded-xl hover:bg-white transition-colors cursor-pointer"
        >
          Explore Drops
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-12">
      <h2 className="text-4xl font-black tracking-tighter uppercase italic text-white mb-8">
        Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/20">Closet</span>
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          {cart.map((item, idx) => {
            const rowTotal = item.product.price * item.quantity;

            return (
              <div
                key={`${item.product.id}-${item.selectedSize}`}
                className="flex flex-col sm:flex-row items-center gap-6 p-5 bg-[#0a0a0a] border border-white/5 hover:border-white/10 rounded-2xl transition-all"
              >
                {/* Image */}
                <div className="w-24 h-24 bg-neutral-950 rounded-xl p-2 flex items-center justify-center shrink-0">
                  {item.product.images && item.product.images[0] && item.product.images[0] !== "/placeholder-sneaker.png" ? (
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="max-h-full max-w-full object-contain filter drop-shadow"
                    />
                  ) : (
                    <span className="text-[10px] font-mono font-bold text-neutral-700">SNEAKER</span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 text-center sm:text-left">
                  <div className="flex items-center justify-between sm:justify-start gap-4 mb-1">
                    <span className="text-[10px] uppercase font-mono tracking-widest text-[#00FFAA] font-extrabold bg-[#00FFAA]/5 border border-[#00FFAA]/10 px-2 py-0.5 rounded">
                      {item.product.brand}
                    </span>
                    <span className="text-xs text-neutral-500 font-mono">SKU: {item.product.sku}</span>
                  </div>
                  <h4 className="text-base font-black uppercase text-white tracking-tight">{item.product.name}</h4>
                  
                  <div className="flex items-center justify-center sm:justify-start gap-3 mt-1 text-xs text-neutral-400">
                    <span>Size: <strong className="text-white font-black">{item.selectedSize}</strong></span>
                    <span>•</span>
                    <span>Rate: <strong className="font-mono text-neutral-300">₹{item.product.price.toLocaleString("en-IN")}</strong></span>
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3 bg-neutral-955 border border-white/10 rounded-xl px-2 py-1">
                  <button
                    onClick={() => onUpdateQty(idx, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="p-1 rounded text-white/50 hover:text-white disabled:opacity-20 cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-sm font-mono font-bold w-6 text-center text-white">{item.quantity}</span>
                  <button
                    onClick={() => onUpdateQty(idx, item.quantity + 1)}
                    disabled={item.quantity >= item.product.quantity}
                    className="p-1 rounded text-white/50 hover:text-[#00FFAA] disabled:opacity-25 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Total and Delete */}
                <div className="text-right sm:min-w-[120px] flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 w-full sm:w-auto border-t sm:border-t-0 border-white/5 pt-3 sm:pt-0">
                  <p className="text-xs uppercase text-neutral-500 tracking-wider font-bold block sm:hidden">Total:</p>
                  <div>
                    <p className="text-base font-mono font-bold text-white">₹{rowTotal.toLocaleString("en-IN")}</p>
                  </div>
                  <button
                    onClick={() => onRemoveItem(idx)}
                    className="p-2 bg-neutral-900 border border-white/10 hover:border-red-500 hover:text-red-500 text-neutral-400 rounded-xl transition-colors cursor-pointer"
                    title="Remove drop"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Checkout Order Summary info */}
        <div>
          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 sticky top-28 space-y-6">
            <h3 className="text-lg font-black uppercase italic tracking-tight text-white pb-3 border-b border-white/5">
              Order Statement
            </h3>

            {/* Calculations items */}
            <div className="space-y-3 text-sm font-sans">
              <div className="flex justify-between">
                <span className="text-neutral-400">Sneaker Retail Pricing</span>
                <span className="font-mono font-bold text-white">₹{subtotal.toLocaleString("en-IN")}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-[#00FFAA]">
                  <span className="font-bold flex items-center gap-1">🏷️ Promo Discount</span>
                  <span className="font-mono font-bold">-₹{discount.toLocaleString("en-IN")}</span>
                </div>
              )}

              <div className="flex justify-between text-xs text-neutral-500 pb-3 border-b border-white/5">
                <span>Central + State GST (18%)</span>
                <span className="font-mono">₹{gstAmount.toLocaleString("en-IN")}</span>
              </div>

              <div className="flex justify-between text-base pt-1">
                <span className="font-bold text-white uppercase tracking-wider text-xs">Total Amount (GST Incl)</span>
                <span className="font-mono font-black text-2xl text-[#00FFAA]">
                  ₹{finalTotal.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {/* Inbound Coupon applied */}
            <form onSubmit={handleApplyCoupon} className="pt-4 border-t border-white/5">
              <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-2">
                Hype Promo Code / Coupon
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                  <input
                    type="text"
                    placeholder="e.g. MAFIA20, WELCOME1000"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white focus:outline-none focus:border-[#00FFAA] uppercase"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2.5 bg-neutral-900 border border-white/10 hover:border-[#00FFAA] text-xs text-white hover:text-black hover:bg-[#00FFAA] font-extrabold rounded-xl transition-all cursor-pointer"
                >
                  Apply
                </button>
              </div>

              {couponError && <p className="text-xs text-red-500 mt-2 font-mono">{couponError}</p>}
              {couponSuccess && (
                <p className="text-xs text-[#00FFAA] mt-2 font-mono">
                  Success! Code "{appliedCoupon}" active. Disc. subtracted.
                </p>
              )}
            </form>

            <div className="line border-t border-white/5 mt-4 pt-4">
              <button
                onClick={onProceedToCheckout}
                className="w-full h-12 bg-white hover:bg-[#00FFAA] text-black font-black text-xs uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
              >
                Proceed To Billing <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="pt-4 flex items-center gap-2 text-[10px] text-neutral-500 justify-center">
              <ShieldCheck className="w-4 h-4 text-[#00FFAA]" />
              <span className="uppercase tracking-widest font-bold">Safe, Encrypted Indian Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
