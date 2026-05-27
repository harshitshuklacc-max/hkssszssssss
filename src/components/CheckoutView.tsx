import React, { useState } from "react";
import { CartItem } from "../types";
import { ShieldAlert, CheckCircle, CreditCard, ShoppingBag, ArrowLeft, QrCode } from "lucide-react";

interface CheckoutViewProps {
  cart: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  couponCode: string;
  onPlaceOrder: (details: {
    customerName: string;
    customerPhone: string;
    customerEmail: string;
    shippingAddress: string;
    paymentMethod: "COD" | "UPI_QR";
  }) => Promise<{ success: boolean; orderId?: string; error?: string }>;
  onBackToCart: () => void;
  customerUser?: { username: string; name: string; phone?: string; email?: string } | null;
}

export default function CheckoutView({
  cart,
  subtotal,
  discount,
  tax,
  total,
  couponCode,
  onPlaceOrder,
  onBackToCart,
  customerUser
}: CheckoutViewProps) {
  const [name, setName] = useState(customerUser?.name || "");
  const [phone, setPhone] = useState(customerUser?.phone || "");
  const [email, setEmail] = useState(customerUser?.email || "");
  const [address, setAddress] = useState("");
  const [payMethod, setPayMethod] = useState<"COD" | "UPI_QR">("COD");
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successOrder, setSuccessOrder] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    if (!name || !phone || !email || !address) {
      setErrorMsg("Please fill in all mandatory billing fields.");
      setLoading(false);
      return;
    }

    try {
      const res = await onPlaceOrder({
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        shippingAddress: address,
        paymentMethod: payMethod
      });

      if (res.success && res.orderId) {
        setSuccessOrder(res.orderId);
      } else {
        setErrorMsg(res.error || "Order failed. Out of stock or connection issue.");
      }
    } catch (err: any) {
      setErrorMsg("Severe system connection issue. Try later.");
    } finally {
      setLoading(false);
    }
  };

  if (successOrder) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center select-none bg-[#050505]">
        <div className="w-20 h-20 bg-[#00FFAA]/10 border border-[#00FFAA]/30 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-[#00FFAA]" />
        </div>
        <h2 className="text-3xl font-black uppercase italic text-white mb-2">Order Confirmed!</h2>
        <p className="text-sm font-mono text-[#00FFAA] uppercase tracking-wider mb-8">
          Order Reference: {successOrder}
        </p>

        <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl p-6 text-left mb-8 space-y-3 font-sans">
          <p className="text-xs text-neutral-500 uppercase tracking-wider">Estimated Dispatch</p>
          <p className="text-sm text-neutral-300 font-bold">Processed in 12 hours from Telipara, Bilaspur Boutique.</p>
          <div className="border-t border-white/5 pt-3">
            <p className="text-xs text-neutral-500 uppercase tracking-wider mb-1">Live Notifications</p>
            <p className="text-xs text-neutral-400">Updates pushed directly to +91 {phone} and {email}.</p>
          </div>
        </div>

        <button
          onClick={onBackToCart} // Calls state trigger reset
          className="px-6 py-3 bg-[#00FFAA] text-black font-black text-xs uppercase tracking-widest rounded-xl hover:bg-white transition-colors cursor-pointer"
        >
          Explore More Drops
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-12">
      <button
        onClick={onBackToCart}
        className="flex items-center gap-2 text-xs uppercase tracking-wider text-neutral-400 hover:text-white font-black mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Closet
      </button>

      <h2 className="text-4xl font-black tracking-tighter uppercase italic text-white mb-8">
        Billing & <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-white/20">Drop details</span>
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left: Billing Form */}
        <div className="lg:col-span-3">
          <form onSubmit={handleSubmit} className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 md:p-8 space-y-6">
            <h3 className="text-lg font-black uppercase italic text-white border-b border-white/5 pb-3">
              Delivery Signature
            </h3>

            {errorMsg && (
              <div className="p-4 bg-red-950/40 border border-red-500/30 rounded-xl text-xs text-red-400 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-[#00FFAA] transition-all"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-2">
                  WhatsApp Contact Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 7587555558"
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-3 px-4 text-sm text-white font-mono focus:outline-none focus:border-[#00FFAA] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-2">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. rahul@gmail.com"
                className="w-full bg-[#050505] border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-[#00FFAA] transition-all"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-2">
                Detailed Shipping Landmark Address *
              </label>
              <textarea
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                rows={4}
                placeholder="Flat / House No, Street name, Bilaspur Landmark, Chhattisgarh Code..."
                className="w-full bg-[#050505] border border-white/10 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-[#00FFAA] transition-all"
              ></textarea>
            </div>

            {/* Payment Method selectors */}
            <div className="space-y-3">
              <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block">
                Select Checkout Method
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  onClick={() => setPayMethod("COD")}
                  className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                    payMethod === "COD"
                      ? "bg-[#00FFAA]/5 border-[#00FFAA] text-white"
                      : "bg-[#050505] border-white/10 text-neutral-400"
                  }`}
                >
                  <div>
                    <span className="text-sm font-black uppercase tracking-wider block">COD</span>
                    <span className="text-[10px] text-neutral-500 font-bold">Cash On Delivery</span>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${payMethod === "COD" ? "border-[#00FFAA]" : "border-neutral-500"}`}>
                    {payMethod === "COD" && <div className="w-2 h-2 bg-[#00FFAA] rounded-full"></div>}
                  </div>
                </div>

                <div
                  onClick={() => setPayMethod("UPI_QR")}
                  className={`p-4 rounded-2xl border cursor-pointer flex items-center justify-between transition-all ${
                    payMethod === "UPI_QR"
                      ? "bg-[#00FFAA]/5 border-[#00FFAA] text-white"
                      : "bg-[#050505] border-white/10 text-neutral-400"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <QrCode className="w-5 h-5 text-[#00FFAA] shrink-0" />
                    <div>
                      <span className="text-sm font-black uppercase tracking-wider block">UPI QR Payment</span>
                      <span className="text-[10px] text-neutral-500 font-bold">Scan & Pay Instantly</span>
                    </div>
                  </div>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${payMethod === "UPI_QR" ? "border-[#00FFAA]" : "border-neutral-500"}`}>
                    {payMethod === "UPI_QR" && <div className="w-2 h-2 bg-[#00FFAA] rounded-full"></div>}
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated UPI QR info if active */}
            {payMethod === "UPI_QR" && (
              <div className="p-6 bg-neutral-950 border border-white/10 rounded-2xl space-y-4 text-center">
                <span className="text-[10px] uppercase text-[#00FFAA] font-bold tracking-widest block">Scan to Pay via any UPI App</span>
                
                <div className="bg-white p-3 rounded-2xl w-44 h-44 mx-auto flex items-center justify-center shadow-[0_0_15px_rgba(0,255,170,0.15)]">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&color=000000&data=${encodeURIComponent(`upi://pay?pa=7587555558-2@ybl&pn=Shoe%20Mafia&am=${total}&cu=INR`)}`}
                    alt="Shoe Mafia UPI QR Code"
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="space-y-1">
                  <p className="text-[11px] text-neutral-400">UPI ID Node Address:</p>
                  <p className="text-sm font-mono font-bold text-white tracking-wider select-all cursor-pointer" title="Click to copy UPI ID">
                    7587555558-2@ybl
                  </p>
                  <p className="text-[11px] text-[#00FFAA] mt-2 font-bold uppercase">
                    Amount Due: ₹{total.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="text-[10px] text-neutral-500 leading-normal border-t border-white/5 pt-3 uppercase font-mono">
                  💡 Pay exactly the amount above, then click 'Finalize Purchase'. Our live system will review your payment reference to confirm dispatch.
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-14 bg-[#00FFAA] text-black font-black text-xs uppercase tracking-widest rounded-2xl transition-all shadow-lg flex items-center justify-center cursor-pointer disabled:opacity-50"
            >
              {loading ? "Locking Stock System..." : `Finalize Purchase - ₹${total.toLocaleString("en-IN")}`}
            </button>
          </form>
        </div>

        {/* Right: Cart spec items summary */}
        <div className="lg:col-span-2">
          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 sticky top-28 space-y-6">
            <h3 className="text-base font-black uppercase text-white border-b border-white/5 pb-3">
              Allocated Items ({cart.length})
            </h3>

            <div className="divide-y divide-white/5 max-h-60 overflow-y-auto pr-2 space-y-3">
              {cart.map((item, idx) => (
                <div key={idx} className="flex gap-4 items-center pt-3 first:pt-0">
                  <div className="w-12 h-12 bg-black rounded-lg p-1 shrink-0 flex items-center justify-center">
                    {item.product.images && item.product.images[0] && item.product.images[0] !== "/placeholder-sneaker.png" ? (
                      <img src={item.product.images[0]} alt="" className="max-h-full max-w-full object-contain" />
                    ) : (
                      <span className="text-[8px] text-neutral-600 font-mono">IMG</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate uppercase">{item.product.name}</p>
                    <p className="text-[10px] font-mono text-neutral-500 mt-0.5">
                      Qty: {item.quantity} | Size: {item.selectedSize}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-xs font-mono font-bold text-white">
                      ₹{(item.product.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Spec pricing lists */}
            <div className="border-t border-white/5 pt-4 space-y-2 text-xs font-mono text-neutral-400">
              <div className="flex justify-between">
                <span>Closet Subtotal:</span>
                <span className="text-white">₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#00FFAA]">
                  <span>Hype Discount Saved:</span>
                  <span>-₹{discount.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="flex justify-between pb-2 border-b border-white/5">
                <span>Integrated GST (18%):</span>
                <span className="text-white">₹{tax.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-base pt-1">
                <span className="font-bold text-white uppercase text-[10px]">Grand Net Total:</span>
                <span className="text-[#00FFAA] font-black">₹{total.toLocaleString("en-IN")}</span>
              </div>

              {couponCode && (
                <div className="text-[10px] uppercase font-bold text-[#00FFAA] bg-[#00FFAA]/5 border border-[#00FFAA]/10 text-center py-1.5 rounded-lg">
                  Coupon "{couponCode}" Checked & Active
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
