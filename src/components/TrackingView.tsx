import React, { useState } from "react";
import { Order } from "../types";
import { Search, MapPin, Truck, Package } from "lucide-react";

export default function TrackingView() {
  const [searchVal, setSearchVal] = useState("");
  const [searched, setSearched] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  const handleTrackSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setOrder(null);
    setSearched(true);

    if (!searchVal.trim()) return;

    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(searchVal.trim())}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data);
      } else {
        setError("No active order statement spotted for this SKU/Phone. Verify digits.");
      }
    } catch (err) {
      setError("Trouble communicating with Bilaspur main lookup servers.");
    }
  };

  // Status mapping
  const steps = ["Pending", "Accepted", "Packed", "Shipped", "Delivered"];
  const currentStepIndex = order ? steps.indexOf(order.status) : 0;

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-12 bg-[#050505]">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-black tracking-tighter uppercase italic text-white">
          Drop <span className="text-[#00FFAA]">Tracking locator</span>
        </h2>
        <p className="text-xs uppercase tracking-[0.2em] font-medium text-neutral-400 mt-2">
          Verify shipping routes and delivery status schedules
        </p>
      </div>

      <form onSubmit={handleTrackSearch} className="mb-12">
        <div className="flex gap-2 max-w-xl mx-auto">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
            <input
              type="text"
              required
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Enter Order ID (e.g. SM-ORD-123456) or Phone number..."
              className="w-full bg-[#0a0a0a] border border-white/10 rounded-2xl py-4.5 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-[#00FFAA] transition-all font-mono placeholder:font-sans"
            />
          </div>
          <button
            type="submit"
            className="px-6 bg-[#00FFAA] hover:bg-white text-black font-black text-xs uppercase tracking-widest rounded-2xl transition-colors cursor-pointer"
          >
            Locate
          </button>
        </div>
      </form>

      {searched && error && (
        <div className="p-5 border border-red-500/10 bg-red-950/20 text-red-400 rounded-2xl text-center text-xs font-mono max-w-xl mx-auto">
          {error}
        </div>
      )}

      {searched && order && (
        <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-6 md:p-8 space-y-8 max-w-2xl mx-auto">
          {/* Header invoice ID specs */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-white/5">
            <div>
              <span className="text-[10px] text-neutral-500 font-mono">Invoice Reference</span>
              <h3 className="text-lg font-mono font-bold text-white">{order.id}</h3>
            </div>
            <div className="sm:text-right">
              <span className="text-[10px] text-neutral-500 font-mono">Booked on</span>
              <p className="text-sm text-neutral-300 font-bold">
                {new Date(order.createdAt).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                  year: "numeric"
                })}
              </p>
            </div>
          </div>

          {/* Visual Step Timeline */}
          <div className="py-2">
            <div className="flex justify-between items-center relative">
              {/* Timeline background connectors */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-neutral-800 z-0 rounded-full"></div>
              <div
                className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-[#00FFAA] z-0 rounded-full transition-all duration-500"
                style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
              ></div>

              {/* Status flags */}
              {steps.map((st, idx) => {
                const isCompleted = idx <= currentStepIndex;
                const isActive = idx === currentStepIndex;

                return (
                  <div key={st} className="flex flex-col items-center relative z-10">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all border ${
                        isCompleted
                          ? "bg-[#00FFAA] text-black border-[#00FFAA] shadow-[0_0_10px_#00FFAA]"
                          : "bg-[#0a0a0a] text-neutral-500 border-white/10"
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span
                      className={`text-[9px] uppercase tracking-wider font-bold mt-2 ${
                        isActive ? "text-[#00FFAA]" : isCompleted ? "text-white" : "text-neutral-500"
                      }`}
                    >
                      {st}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Items checklist */}
          <div className="space-y-4 pt-4 border-t border-white/5">
            <h4 className="text-xs uppercase tracking-widest text-[#00FFAA] font-black">Shipment Specification</h4>
            <div className="space-y-2">
              {order.items.map((it, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm font-mono text-neutral-300">
                  <span className="truncate max-w-sm uppercase">{it.productName} (US/UK {it.size}) x {it.quantity}</span>
                  <span className="text-white font-bold">₹{it.price.toLocaleString("en-IN")}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Target Destination address details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/5">
            <div className="space-y-1">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-black">Recipient Signature</span>
              <p className="text-sm text-white font-bold">{order.customerName}</p>
              <p className="text-xs font-mono text-neutral-400">+91 {order.customerPhone}</p>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-black">Shipping Destination</span>
              <p className="text-xs text-neutral-300 font-sans leading-relaxed">
                {order.shippingAddress}
              </p>
            </div>
          </div>

          {/* Status Alert Banner */}
          <div className="p-4 bg-[#00FFAA]/5 border border-[#00FFAA]/25 rounded-2xl flex items-center justify-between text-xs tracking-wider uppercase font-bold text-[#00FFAA]">
            <span>Delivery status code: {order.status}</span>
            <span className="font-mono">{order.paymentStatus === "Paid" ? "✅ Payment Settled" : "⏳ Balance Pending (COD)"}</span>
          </div>
        </div>
      )}
    </div>
  );
}
