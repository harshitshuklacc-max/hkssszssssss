import React, { useState, useEffect } from "react";
import { Product, Order, Coupon, ImportLog, DBBackup } from "../types";
import { Barcode } from "./Barcode";
import {
  Upload, Check, Plus, Minus, AlertTriangle, FileText, Database, Settings,
  Users, ShoppingCart, DollarSign, Tag, Laptop, RefreshCw, BarChart3, Trash2, Printer, Search
} from "lucide-react";

interface AdminPanelProps {
  products: Product[];
  orders: Order[];
  onRefreshData: () => void;
}

export default function AdminPanel({ products, orders, onRefreshData }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<"sales" | "pos" | "inventory" | "orderss" | "busy" | "backup" | "marketing">("sales");

  // Statistical variables from server
  const [analytics, setAnalytics] = useState<any>({
    onlineCount: 0,
    offlineCount: 0,
    onlineRevenue: 0,
    offlineRevenue: 0,
    totalGSTCollected: 0,
    totalDiscounts: 0,
    totalProductsInStore: 0,
    lowStockCount: 0,
    lowStockProducts: [],
    chartData: [],
    brandData: []
  });

  // Local state for single product creation
  const [newProd, setNewProd] = useState({
    name: "",
    price: "",
    quantity: "",
    description: "",
    sizes: ["8", "9", "10", "11"],
    category: "Sneakers",
    brand: "",
    sku: "",
    barcode: "",
    autoHide: false,
    gstRate: 18,
    lowStockAlert: 2,
    images: [] as string[]
  });

  // Busy software PDF uploader
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadLogs, setUploadLogs] = useState<string[]>([]);
  const [importHistory, setImportHistory] = useState<ImportLog[]>([]);

  // POS walk-in billing systems
  const [posSearchQuery, setPosSearchQuery] = useState("");
  const [posCart, setPosCart] = useState<{ product: Product; quantity: number; size: string }[]>([]);
  const [posCustomerName, setPosCustomerName] = useState("");
  const [posCustomerPhone, setPosCustomerPhone] = useState("");
  const [posDiscount, setPosDiscount] = useState<number>(0);
  const [posPaymentMethod, setPosPaymentMethod] = useState<"Cash" | "Card" | "UPI">("Cash");
  const [posSuccessInvoice, setPosSuccessInvoice] = useState<any>(null);

  // Marketing states
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [newCoupon, setNewCoupon] = useState({ code: "", discountType: "Percentage" as const, value: 0 });

  // Backup restore
  const [backupsList, setBackupsList] = useState<DBBackup[]>([]);

  // Fetch full stats and logs initially
  useEffect(() => {
    fetchAnalytics();
    fetchImportLogs();
    fetchBackups();
    fetchCoupons();
  }, [products, orders]);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch("/api/admin/reports/analytics");
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchImportLogs = async () => {
    try {
      const res = await fetch("/api/admin/reports/logs");
      if (res.ok) {
        const data = await res.json();
        setImportHistory(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchBackups = async () => {
    try {
      const res = await fetch("/api/admin/backups");
      if (res.ok) {
        const data = await res.json();
        setBackupsList(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchCoupons = async () => {
    // In memory mock coupon display
    setCoupons([
      { code: "MAFIA20", discountType: "Percentage", value: 20, active: true },
      { code: "WELCOME1000", discountType: "Fixed", value: 1000, active: true }
    ]);
  };

  // Create Product controller Handlers
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProd.name || !newProd.price || !newProd.quantity || !newProd.brand) {
      alert("Missing essential product details.");
      return;
    }

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProd)
      });

      if (res.ok) {
        alert("Sneaker drop uploaded successfully to database!");
        setNewProd({
          name: "",
          price: "",
          quantity: "",
          description: "",
          sizes: ["8", "9", "10", "11"],
          category: "Sneakers",
          brand: "",
          sku: "",
          barcode: "",
          autoHide: false,
          gstRate: 18,
          lowStockAlert: 2,
          images: []
        });
        onRefreshData();
      } else {
        const err = await res.json();
        alert(err.error || "SKU/Barcode collision occurred.");
      }
    } catch (err) {
      alert("Database is locked. Try renaming the SKU code.");
    }
  };

  // Trigger Restocking instantly per product
  const handleUpdateStock = async (prodId: string, delta: number) => {
    const prod = products.find(p => p.id === prodId);
    if (!prod) return;
    const nextQty = Math.max(0, prod.quantity + delta);

    try {
      const res = await fetch(`/api/products/${prodId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: nextQty })
      });
      if (res.ok) {
        onRefreshData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Busy Software OCR Scanner PDF process handles
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handlePdfUpload = async () => {
    if (!selectedFile) {
      alert("Ensure document is attached.");
      return;
    }

    setUploadingPdf(true);
    setUploadLogs(["Awaiting local binary base64 parsing..."]);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        
        setUploadLogs(prev => [...prev, "Uploading document body payload, and activating Gemini LLM Parser pipeline..."]);

        const res = await fetch("/api/admin/import-pdf", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            pdfBase64: base64,
            fileName: selectedFile.name
          })
        });

        const data = await res.json();
        if (data.success && data.importLog) {
          setUploadLogs(data.importLog.logs);
          setSelectedFile(null);
          onRefreshData();
          alert("Inventory OCR Synchronizations fully executed!");
        } else {
          setUploadLogs(data.importLog?.logs || ["Extraction pipeline failed. Unsupported document structures."]);
        }
        setUploadingPdf(false);
      };
    } catch (e: any) {
      setUploadLogs(prev => [...prev, `OCR scanning failure: ${e.message}`]);
      setUploadingPdf(false);
    }
  };

  // POS walk-in systems logic
  const handlePosBarcodeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!posSearchQuery.trim()) return;

    // Fast search by barcode values or SKU directly
    const matched = products.find(
      p => p.barcode === posSearchQuery.trim() || p.sku.toUpperCase() === posSearchQuery.trim().toUpperCase()
    );

    if (matched) {
      if (matched.quantity <= 0) {
        alert("This sneaker drop is fully sold out across online & offline stores currently.");
        setPosSearchQuery("");
        return;
      }

      // Add to POS closet billing cart
      const existIdx = posCart.findIndex(item => item.product.id === matched.id);
      if (existIdx > -1) {
        if (posCart[existIdx].quantity >= matched.quantity) {
          alert("POS Cart quantity cannot exceed real stock limits.");
          setPosSearchQuery("");
          return;
        }
        const updated = [...posCart];
        updated[existIdx].quantity += 1;
        setPosCart(updated);
      } else {
        setPosCart(prev => [...prev, { product: matched, quantity: 1, size: matched.sizes[0] || "9" }]);
      }
      setPosSearchQuery("");
    } else {
      alert("Barcode/Item code did not match any products in active database catalog.");
    }
  };

  const handleCreatePosSale = async () => {
    if (!posCart.length) return;

    try {
      const itemsPayload = posCart.map(item => ({
        productId: item.product.id,
        barcode: item.product.barcode,
        productName: item.product.name,
        size: item.size,
        quantity: item.quantity
      }));

      const res = await fetch("/api/pos/sale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: posCustomerName || "Walk-In Buyer",
          customerPhone: posCustomerPhone || "",
          items: itemsPayload,
          discount: Number(posDiscount || 0),
          paymentMethod: posPaymentMethod
        })
      });

      if (res.ok) {
        const data = await res.json();
        setPosSuccessInvoice(data.posSale);
        
        // Reset states
        setPosCart([]);
        setPosCustomerName("");
        setPosCustomerPhone("");
        setPosDiscount(0);
        
        alert("POS Checkout cleared successfully! Database stock synced in real-time.");
        onRefreshData();
      } else {
        const err = await res.json();
        alert(err.error || "Payment checkout cancelled.");
      }
    } catch (e) {
      alert("Check POS sync connections.");
    }
  };

  // Print Invoice simulation
  const handlePrintReceipt = () => {
    window.print();
  };

  // Backups modifiers
  const handleCreateBackup = async () => {
    try {
      const res = await fetch("/api/admin/backups", { method: "POST" });
      if (res.ok) {
        alert("Central database backup safely archived!");
        fetchBackups();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRestoreBackup = async (id: string) => {
    if (!window.confirm("Confirm rollback? Your entire database will revert immediately.")) return;

    try {
      const res = await fetch(`/api/admin/backups/restore/${id}`, { method: "POST" });
      if (res.ok) {
        alert("E-Commerce state rolled back successfully!");
        onRefreshData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteBackup = async (id: string) => {
    try {
      await fetch(`/api/admin/backups/${id}`, { method: "DELETE" });
      fetchBackups();
    } catch (e) {
      console.error(e);
    }
  };

  // Modify online order status
  const handleUpdateOrderStatus = async (orderId: string, nextStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        onRefreshData();
        alert(`Order ${orderId} transitioned to: ${nextStatus}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 bg-[#050505]">
      
      {/* Tab Selector Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mb-8 bg-[#0a0a0a] p-2 border border-white/10 rounded-2xl">
        <button
          onClick={() => { setActiveTab("sales"); setPosSuccessInvoice(null); }}
          className={`py-2 px-3 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "sales" ? "bg-[#00FFAA] text-black shadow-[0_0_8px_#00FFAA]" : "text-white/60 hover:text-white"
          }`}
        >
          <BarChart3 className="w-4 h-4" /> Sales Stats
        </button>
        <button
          onClick={() => { setActiveTab("pos"); setPosSuccessInvoice(null); }}
          className={`py-2 px-3 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "pos" ? "bg-[#00FFAA] text-black shadow-[0_0_8px_#00FFAA]" : "text-white/60 hover:text-white"
          }`}
        >
          <Laptop className="w-4 h-4" /> POS Terminal
        </button>
        <button
          onClick={() => { setActiveTab("inventory"); setPosSuccessInvoice(null); }}
          className={`py-2 px-3 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "inventory" ? "bg-[#00FFAA] text-black shadow-[0_0_8px_#00FFAA]" : "text-white/60 hover:text-white"
          }`}
        >
          <RefreshCw className="w-4 h-4" /> Inventory
        </button>
        <button
          onClick={() => { setActiveTab("orderss"); setPosSuccessInvoice(null); }}
          className={`py-2 px-3 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "orderss" ? "bg-[#00FFAA] text-black shadow-[0_0_8px_#00FFAA]" : "text-white/60 hover:text-white"
          }`}
        >
          <ShoppingCart className="w-4 h-4" /> Orders ({orders.length})
        </button>
        <button
          onClick={() => { setActiveTab("busy"); setPosSuccessInvoice(null); }}
          className={`py-2 px-3 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 relative ${
            activeTab === "busy" ? "bg-[#00FFAA] text-black shadow-[0_0_8px_#00FFAA]" : "text-white/60 hover:text-white"
          }`}
        >
          <FileText className="w-4 h-4" /> Busy PDF
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span>
        </button>
        <button
          onClick={() => { setActiveTab("backup"); setPosSuccessInvoice(null); }}
          className={`py-2 px-3 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "backup" ? "bg-[#00FFAA] text-black shadow-[0_0_8px_#00FFAA]" : "text-white/60 hover:text-white"
          }`}
        >
          <Database className="w-4 h-4" /> System DB
        </button>
        <button
          onClick={() => { setActiveTab("marketing"); setPosSuccessInvoice(null); }}
          className={`py-2 px-3 text-xs uppercase tracking-wider font-extrabold rounded-xl transition-all flex items-center justify-center gap-1.5 ${
            activeTab === "marketing" ? "bg-[#00FFAA] text-black shadow-[0_0_8px_#00FFAA]" : "text-white/60 hover:text-white"
          }`}
        >
          <Tag className="w-4 h-4" /> Marketing
        </button>
      </div>

      {/* Low-stock Alerts warning banners */}
      {analytics.lowStockCount > 0 && (
        <div className="mb-6 p-4 bg-amber-950/30 border border-amber-500/20 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 animate-bounce" />
            <div>
              <p className="text-xs text-white font-bold uppercase tracking-wider">Low Stock Warnings!</p>
              <p className="text-[11px] font-mono text-neutral-400 mt-0.5">
                {analytics.lowStockCount} sneaker drops reached minimal restock thresholds. POS scannings blocked if 0.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab("inventory")}
            className="text-xs text-amber-400 hover:underline uppercase font-extrabold font-mono"
          >
            Review Stock
          </button>
        </div>
      )}

      {/* ------------------- TAB: SALES ANALYTICS BENTO ------------------- */}
      {activeTab === "sales" && (
        <div className="space-y-8 animate-fadeIn">
          {/* Top statistical grid cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-black block">Online Revenue (Gros)</span>
                <p className="text-2xl font-mono font-black text-white mt-1">₹{analytics.onlineRevenue.toLocaleString("en-IN")}</p>
                <span className="text-[10px] font-mono text-neutral-500 block mt-1">{analytics.onlineCount} drops delivered</span>
              </div>
              <div className="p-3.5 bg-sky-500/10 rounded-2xl text-sky-400">
                <Laptop className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-black block">Offline POS Revenue</span>
                <p className="text-2xl font-mono font-black text-[#00FFAA] mt-1">₹{analytics.offlineRevenue.toLocaleString("en-IN")}</p>
                <span className="text-[10px] font-mono text-neutral-500 block mt-1">{analytics.offlineCount} walk-in sales</span>
              </div>
              <div className="p-3.5 bg-[#00FFAA]/10 rounded-2xl text-[#00FFAA]">
                <Printer className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-black block">Integrated GST Tax Collected</span>
                <p className="text-2xl font-mono font-black text-amber-500 mt-1">₹{analytics.totalGSTCollected.toLocaleString("en-IN")}</p>
                <span className="text-[10px] text-neutral-400 block mt-1">18% standard rate applied</span>
              </div>
              <div className="p-3.5 bg-amber-500/10 rounded-2xl text-amber-500">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-black block">Hype Promo Saved</span>
                <p className="text-2xl font-mono font-black text-rose-500 mt-1">₹{analytics.totalDiscounts.toLocaleString("en-IN")}</p>
                <span className="text-[10px] text-neutral-400 block mt-1">Coupons applied at checkout</span>
              </div>
              <div className="p-3.5 bg-rose-500/10 rounded-2xl text-rose-500">
                <Tag className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* High Fidelity Custom Inline SVG Graphs representing growth metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-[#0a0a0a] border border-white/5 rounded-3xl p-6">
              <h3 className="text-xs uppercase tracking-widest text-neutral-400 font-extrabold mb-6">
                Offline Billing vs Online sales - Growth Analytics
              </h3>
              
              {/* Fallback designed SVG when charts array has content */}
              <div className="h-68 w-full flex items-end justify-between relative mt-8 border-b border-white/10 pb-2">
                {analytics.chartData && analytics.chartData.length > 0 ? (
                  analytics.chartData.map((d: any, idx: number) => {
                    // Normalize standard height
                    const maxVal = Math.max(...analytics.chartData.map((x: any) => x.total)) || 10000;
                    const onlineHeight = `${(d.online / maxVal) * 100}%`;
                    const offlineHeight = `${(d.offline / maxVal) * 100}%`;

                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1 group relative h-full justify-end">
                        <div className="w-full flex justify-center gap-1 h-full items-end pb-1">
                          <div 
                            className="w-3 rounded-t-sm bg-sky-500 hover:brightness-125 transition-all"
                            style={{ height: onlineHeight }}
                            title={`Online: ₹${d.online}`}
                          ></div>
                          <div 
                            className="w-3 rounded-t-sm bg-[#00FFAA] hover:brightness-125 transition-all"
                            style={{ height: offlineHeight }}
                            title={`Offline: ₹${d.offline}`}
                          ></div>
                        </div>
                        <span className="text-[9px] font-mono text-neutral-500 mt-2 rotate-12">{d.date.slice(5)}</span>
                      </div>
                    );
                  })
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-mono text-neutral-500">
                    Awaiting checkout activities to populate metrics.
                  </div>
                )}
              </div>

              {/* Chart Legend */}
              <div className="flex gap-4 mt-6 text-xs justify-center">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-sky-500 rounded-sm"></span> Online Purchases</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-[#00FFAA] rounded-sm"></span> Walk-In POS Invoices</span>
              </div>
            </div>

            {/* Brand Distribution circle chart simulated */}
            <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 flex flex-col justify-between">
              <h3 className="text-xs uppercase tracking-widest text-neutral-400 font-extrabold mb-4">Stock Brands distribution</h3>
              
              <div className="relative aspect-square max-h-48 mx-auto flex items-center justify-center">
                <svg className="w-36 h-36 -rotate-90">
                  <circle cx="72" cy="72" r="50" fill="transparent" stroke="#111" strokeWidth="12" />
                  <circle cx="72" cy="72" r="50" fill="transparent" stroke="#00FFAA" strokeWidth="12" strokeDasharray="314" strokeDashoffset="120" />
                  <circle cx="72" cy="72" r="50" fill="transparent" stroke="#3b82f6" strokeWidth="12" strokeDasharray="314" strokeDashoffset="240" />
                </svg>
                <div className="absolute text-center">
                  <span className="text-xl font-mono font-black text-white">{analytics.totalProductsInStore}</span>
                  <span className="text-[9px] uppercase tracking-widest text-neutral-500 block">Total SKU Categories</span>
                </div>
              </div>

              <div className="space-y-2 mt-4 text-xs font-mono max-h-24 overflow-y-auto">
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-[#00FFAA]"></span>Jordan / Yeezy drops</span>
                  <span className="text-white">Active Hype</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-blue-500"></span>Casual Air Force</span>
                  <span className="text-white">Authorized SKU</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ------------------- TAB: OFFLINE POS SYSTEM ------------------- */}
      {activeTab === "pos" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Left panel: Barcode scanning entry form, POS cart list */}
          <div className="lg:col-span-8 bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 space-y-6">
            <div className="flex justify-between items-center pb-3 border-b border-white/5">
              <h3 className="text-sm uppercase tracking-widest text-[#00FFAA] font-extrabold">Walk-In POS Terminal</h3>
              <span className="text-xs font-mono text-neutral-500">Device ID: SHOE-POS-01</span>
            </div>

            {/* Simulated scan trigger input */}
            <form onSubmit={handlePosBarcodeSearch} className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
              <input
                type="text"
                placeholder="Scan / Type Barcode or SKU code (then hit Enter)..."
                value={posSearchQuery}
                onChange={(e) => setPosSearchQuery(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-xs text-white focus:outline-none focus:border-[#00FFAA] transition-all font-mono"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[9px] font-mono text-[#00FFAA] uppercase tracking-widest animate-pulse">
                Scanner compatible
              </span>
            </form>

            {/* Quick click mock scanners for preview/active operations support */}
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-neutral-500 tracking-wider">Scannable Quick shortcuts (Select to Scan):</span>
              <div className="flex flex-wrap gap-2">
                {products.length === 0 ? (
                  <p className="text-xs text-neutral-500 font-mono">No products in catalog. Upload a Busy PDF first!</p>
                ) : (
                  products.map(p => (
                    <button
                      key={p.id}
                      onClick={() => { setPosSearchQuery(p.barcode); }}
                      className="px-2 py-1 bg-white/5 border border-white/10 hover:border-[#00FFAA] rounded text-[10px] font-mono text-white transition-all cursor-pointer"
                    >
                      Scan {p.name.slice(0,12)} ({p.barcode})
                    </button>
                  ))
                )}
              </div>
            </div>

            {/* POS Cart Table items */}
            {posCart.length === 0 ? (
              <div className="py-20 text-center border border-dashed border-white/10 rounded-xl select-none">
                <Laptop className="w-10 h-10 text-neutral-700 mx-auto mb-3" />
                <p className="text-xs font-mono text-neutral-500">Scan or search sneaker items from catalog to compile invoice billings.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <h4 className="text-xs uppercase tracking-widest text-neutral-400 font-bold">Scanning Queue</h4>
                <div className="divide-y divide-white/5 bg-[#050505] border border-white/5 rounded-2xl overflow-hidden p-3 space-y-3">
                  {posCart.map((item, idx) => {
                    const rowTotal = item.product.price * item.quantity;
                    return (
                      <div key={idx} className="flex gap-4 items-center justify-between text-xs font-mono pt-3 first:pt-0">
                        <div className="flex-1">
                          <p className="font-bold text-white uppercase">{item.product.name}</p>
                          <p className="text-[10px] text-neutral-500 mt-0.5">BCN Preserved: {item.product.barcode}</p>
                        </div>

                        {/* Size selection */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[9px] text-neutral-500">Size:</span>
                          <select
                            value={item.size}
                            onChange={(e) => {
                              const updated = [...posCart];
                              updated[idx].size = e.target.value;
                              setPosCart(updated);
                            }}
                            className="bg-neutral-900 text-white border border-white/10 rounded px-1.5 py-0.5"
                          >
                            {item.product.sizes.map(s => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </div>

                        {/* Quantity controller */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              const updated = [...posCart];
                              if (item.quantity > 1) {
                                updated[idx].quantity -= 1;
                                setPosCart(updated);
                              }
                            }}
                            className="p-1 text-white/50 hover:text-white"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-bold text-white">{item.quantity}</span>
                          <button
                            onClick={() => {
                              const updated = [...posCart];
                              if (item.quantity < item.product.quantity) {
                                updated[idx].quantity += 1;
                                setPosCart(updated);
                              } else {
                                alert("Stock limit reached!");
                              }
                            }}
                            className="p-1 text-white/50 hover:text-white"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-bold text-[#00FFAA] min-w-[70px] text-right">
                          ₹{rowTotal.toLocaleString("en-IN")}
                        </span>

                        <button
                          onClick={() => {
                            setPosCart(prev => prev.filter((_, i) => i !== idx));
                          }}
                          className="p-1 bg-red-950/20 text-red-500 rounded border border-red-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right panel: Checkout and invoice prints */}
          <div className="lg:col-span-4 bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 flex flex-col justify-between">
            <div className="space-y-6">
              <h3 className="text-xs uppercase tracking-widest text-[#00FFAA] font-extrabold pb-3 border-b border-white/5">
                POS Bill statements
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-2">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    placeholder="Walk-In Buyer Name"
                    value={posCustomerName}
                    onChange={(e) => setPosCustomerName(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-[#00FFAA]"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-1">
                    Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="Customer physical phone number"
                    value={posCustomerPhone}
                    onChange={(e) => setPosCustomerPhone(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none focus:border-[#00FFAA] [letter-spacing:1px] font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 pb-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-1">
                      POS Cashier Discount (₹)
                    </label>
                    <input
                      type="number"
                      placeholder="0"
                      value={posDiscount || ""}
                      onChange={(e) => setPosDiscount(Number(e.target.value || 0))}
                      className="w-full bg-[#050505] border border-white/10 rounded-xl py-2 px-2 text-xs text-[#00FFAA] font-bold focus:outline-none focus:border-[#00FFAA]"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-neutral-400 tracking-widest block mb-1">
                      Pay Method
                    </label>
                    <select
                      value={posPaymentMethod}
                      onChange={(e: any) => setPosPaymentMethod(e.target.value)}
                      className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-2 text-xs text-white focus:outline-none focus:border-[#00FFAA]"
                    >
                      <option value="Cash">Cash</option>
                      <option value="UPI">UPI Sync</option>
                      <option value="Card">Card Swipe</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Instant math indicators */}
              <div className="p-4 bg-[#050505] border border-white/5 rounded-2xl space-y-2 text-xs font-mono">
                <div className="flex justify-between text-neutral-500">
                  <span>Invoices Subtotal:</span>
                  <span>₹{posCart.reduce((sum, item) => sum + item.product.price * item.quantity, 0).toLocaleString("en-IN")}</span>
                </div>
                {posDiscount > 0 && (
                  <div className="flex justify-between text-[#00FFAA]">
                    <span>Discount Deduct:</span>
                    <span>-₹{posDiscount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-500">
                  <span>18% GST (Included):</span>
                  <span>₹{Math.floor(posCart.reduce((sum, item) => sum + item.product.price * item.quantity, 0) * 0.18).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-sm font-black pt-2 border-t border-white/5 text-white">
                  <span>TOTAL BILL DUE:</span>
                  <span className="text-[#00FFAA]">₹{Math.max(0, posCart.reduce((sum, item) => sum + item.product.price * item.quantity, 0) - posDiscount).toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            <button
              onClick={handleCreatePosSale}
              disabled={posCart.length === 0}
              className="mt-6 w-full h-12 bg-white hover:bg-[#00FFAA] text-black font-black text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer disabled:opacity-35"
            >
              Print & Checkout POS Receipt
            </button>
          </div>

          {/* Fully Visual Scannable Thermal Receipt overlay panel upon checkout success */}
          {posSuccessInvoice && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
              <div className="bg-white text-black p-6 w-full max-w-sm rounded shadow-2xl space-y-4 relative font-mono text-xs select-text">
                <button
                  onClick={() => setPosSuccessInvoice(null)}
                  className="absolute top-2 right-2 p-1.5 bg-neutral-100 rounded text-black font-extrabold cursor-pointer hover:bg-neutral-200"
                >
                  Close Receipt (X)
                </button>

                <div className="text-center space-y-1">
                  <h3 className="text-base font-black tracking-tighter uppercase italic">*** SHOE MAFIA ***</h3>
                  <p className="text-[9px] uppercase tracking-wider">Bus Stand, Old Telephone Exchange Road, Telipara</p>
                  <p className="text-[9px] uppercase">Bilaspur, Chhattisgarh - 495001</p>
                  <p className="text-[9px]">PH: +91 75875 55558</p>
                </div>

                <div className="border-t border-b border-black border-dashed py-2 space-y-1">
                  <p>INVOICE NO: {posSuccessInvoice.id}</p>
                  <p>CASHIER: {posSuccessInvoice.cashier}</p>
                  <p>BUYER: {posSuccessInvoice.customerName}</p>
                  {posSuccessInvoice.customerPhone && <p>PHONE: +91 {posSuccessInvoice.customerPhone}</p>}
                  <p>DATE: {new Date(posSuccessInvoice.createdAt).toLocaleString("en-IN")}</p>
                </div>

                {/* Thermal Invoice Columns */}
                <div>
                  <div className="grid grid-cols-5 font-bold border-b border-black pb-1 mb-1">
                    <span className="col-span-3">ITEM</span>
                    <span className="text-right">QTY</span>
                    <span className="text-right">AMT</span>
                  </div>
                  {posSuccessInvoice.items.map((it: any, idx: number) => (
                    <div key={idx} className="grid grid-cols-5 py-0.5">
                      <span className="col-span-3 truncate uppercase">{it.productName} (Sz {it.size})</span>
                      <span className="text-right">{it.quantity}</span>
                      <span className="text-right">₹{it.price}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-black pt-2 space-y-1 text-right font-bold">
                  <p>SUBTOTAL: ₹{posSuccessInvoice.subtotal.toLocaleString("en-IN")}</p>
                  {posSuccessInvoice.discount > 0 && <p>DISCOUNT: -₹{posSuccessInvoice.discount.toLocaleString("en-IN")}</p>}
                  <p>18% GST INCL: ₹{posSuccessInvoice.tax.toLocaleString("en-IN")}</p>
                  <p className="text-sm">GRAND TOTAL: ₹{posSuccessInvoice.total.toLocaleString("en-IN")}</p>
                </div>

                <div className="text-center pt-2 border-t border-black border-dashed space-y-2">
                  <p className="text-[9px] uppercase font-bold text-neutral-600">Goods once sold will not be refunded.</p>
                  <p className="text-[9px] font-bold text-[#00FFAA] glow-text-neon animate-pulse bg-neutral-900 leading-wider p-1 rounded inline-block uppercase bg-black text-white">
                    * Authenticity Guaranteed *
                  </p>
                  
                  <div className="flex justify-center gap-4">
                    <button
                      onClick={handlePrintReceipt}
                      className="px-3 py-1.5 bg-black text-white text-[10px] font-bold rounded flex items-center gap-1 hover:opacity-85"
                    >
                      <Printer className="w-3.5 h-3.5" /> Trigger System Print
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ------------------- TAB: INVENTORY & STOCK MONITOR ------------------- */}
      {activeTab === "inventory" && (
        <div className="space-y-8 animate-fadeIn">
          {/* Main product creation dropdown form */}
          <form onSubmit={handleCreateProduct} className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 space-y-6">
            <h3 className="text-xs uppercase tracking-widest text-[#00FFAA] font-black border-b border-white/5 pb-2">
              Create New Limited sneaker drop (manual inventory ledger)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 block mb-2">Product Model Name *</label>
                <input
                  type="text"
                  required
                  placeholder="Model Name"
                  value={newProd.name}
                  onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-[#00FFAA]"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 block mb-2 font-mono">SKU Brand Model *</label>
                <input
                  type="text"
                  required
                  placeholder="Brand / Manufacturer"
                  value={newProd.brand}
                  onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-[#00FFAA]"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 block mb-2">Selling Retail Cost (₹) *</label>
                <input
                  type="number"
                  required
                  placeholder="Selling Retail price value"
                  value={newProd.price}
                  onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-[#00FFAA] font-mono font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 block mb-2">Initial Quantity *</label>
                <input
                  type="number"
                  required
                  placeholder="Inventory stock count"
                  value={newProd.quantity}
                  onChange={(e) => setNewProd({ ...newProd, quantity: e.target.value })}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-[#00FFAA] font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 block mb-2">Category</label>
                <input
                  type="text"
                  value={newProd.category}
                  onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-3 text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 block mb-2">Barcode value (Original BCN)</label>
                <input
                  type="text"
                  placeholder="Scan scanner or type unique code"
                  value={newProd.barcode}
                  onChange={(e) => setNewProd({ ...newProd, barcode: e.target.value })}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-[#00FFAA] font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 block mb-2">SKU Code Lookup ID</label>
                <input
                  type="text"
                  placeholder="Model SKU designation code"
                  value={newProd.sku}
                  onChange={(e) => setNewProd({ ...newProd, sku: e.target.value })}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-[#00FFAA] font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 block mb-2">Low stock Warning threshold</label>
                <input
                  type="number"
                  value={newProd.lowStockAlert}
                  onChange={(e) => setNewProd({ ...newProd, lowStockAlert: Number(e.target.value) })}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-3 text-white focus:outline-none focus:border-[#00FFAA] font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-400 block mb-2">Detailed description specification</label>
                <textarea
                  placeholder="Enter shoe features such as premium premium leather, comfort fits..."
                  value={newProd.description}
                  onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                  rows={3}
                  className="w-full bg-[#050505] border border-white/10 rounded-xl py-2.5 px-3 text-xs text-white focus:outline-none"
                ></textarea>
              </div>

              <div className="flex flex-col justify-center">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="autoHide"
                    checked={newProd.autoHide}
                    onChange={(e) => setNewProd({ ...newProd, autoHide: e.target.checked })}
                    className="w-4 h-4 rounded text-[#00FFAA] focus:ring-0 accent-[#00FFAA] bg-zinc-950"
                  />
                  <label htmlFor="autoHide" className="text-xs text-neutral-300 font-sans">
                    Enable Auto-Hide from active online storefront if stock hits 0
                  </label>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#00FFAA] text-black font-black text-xs uppercase tracking-widest rounded-xl hover:bg-white transition-colors cursor-pointer"
            >
              Add New Sneaker Drop
            </button>
          </form>

          {/* Central synchronized stocks inventory table list */}
          <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6">
            <div className="flex justify-between items-center pb-4 border-b border-white/5 mb-6">
              <h3 className="text-xs uppercase tracking-widest text-neutral-400 font-extrabold">Active Store Ledger catalog ({products.length} Drops)</h3>
              <span className="text-[10px] font-mono text-[#00FFAA]">Real-time POS Synced</span>
            </div>

            {products.length === 0 ? (
              <div className="text-center py-20 font-mono text-neutral-500 text-xs">
                Ledger completely empty. Manual upload drop or Busy PDF Import is needed.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-white/5 text-neutral-500">
                      <th className="py-3">DROP DETAILS</th>
                      <th className="py-3 font-bold text-center">BRAND/CAT</th>
                      <th className="py-3 font-bold text-center">SKU / BCN BARCODE</th>
                      <th className="py-3 text-center">BILLING COST</th>
                      <th className="py-3 text-center">CENTRAL STOCK</th>
                      <th className="py-3 text-center">RESTOCK CONTROLS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {products.map(p => (
                      <tr key={p.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-4">
                          <p className="font-extrabold uppercase text-white font-sans text-sm">{p.name}</p>
                          <p className="text-[10px] text-neutral-500 mt-0.5 line-clamp-1">{p.description}</p>
                        </td>
                        <td className="py-4 text-center">
                          <span className="px-2 py-0.5 bg-[#00FFAA]/5 border border-[#00FFAA]/25 rounded text-neutral-300 font-bold tracking-wider">{p.brand}</span>
                        </td>
                        <td className="py-4 text-center">
                          <p className="text-white">{p.sku}</p>
                          <p className="text-neutral-500 font-sans text-[10px]">BCN: {p.barcode}</p>
                        </td>
                        <td className="py-4 text-center text-[#00FFAA] font-bold">₹{p.price.toLocaleString("en-IN")}</td>
                        <td className="py-4 text-center">
                          {p.quantity === 0 ? (
                            <span className="px-2 py-0.5 bg-red-600/10 border border-red-500/25 rounded text-red-500 uppercase font-black text-[9px]">SOLD OUT</span>
                          ) : p.quantity <= p.lowStockAlert ? (
                            <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/25 rounded text-amber-500 uppercase font-black text-[9px]">LOW ({p.quantity})</span>
                          ) : (
                            <span className="px-2 py-0.5 bg-white/5 border border-white/10 rounded text-neutral-300 font-bold">{p.quantity} Pairs</span>
                          )}
                        </td>
                        <td className="py-4 text-center">
                          <div className="flex gap-2 justify-center items-center">
                            <button
                              onClick={() => handleUpdateStock(p.id, -1)}
                              className="w-7 h-7 bg-neutral-900 border border-white/10 rounded-lg flex items-center justify-center hover:border-red-500 hover:text-red-500 transition-colors"
                              title="Subtract 1 Stock unit"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleUpdateStock(p.id, 5)}
                              className="w-7 h-7 bg-neutral-900 border border-white/10 rounded-lg flex items-center justify-center hover:border-[#00FFAA] hover:text-[#00FFAA] transition-colors"
                              title="Restock 5 Stock units"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ------------------- TAB: BUSY SOFTWARE PDF EXTREME PARSER ------------------- */}
      {activeTab === "busy" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Main Uploader card */}
          <div className="lg:col-span-7 bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 space-y-6">
            <div className="pb-3 border-b border-white/5">
              <h3 className="text-sm uppercase tracking-widest text-[#00FFAA] font-extrabold">Busy Accounting Software Importer</h3>
              <p className="text-xs text-neutral-400 mt-1">
                Upload Busy software exported PDF invoices or inventory excel sheets. Preserves original barcodes (BCN) beautifully.
              </p>
            </div>

            {/* Drag & Drop uploader area conforming to requirements list */}
            <div className="p-8 border-2 border-dashed border-white/10 hover:border-[#00FFAA]/50 rounded-2xl text-center bg-[#050505] transition-all relative">
              <input
                type="file"
                id="busy-pdf-uploader"
                accept=".pdf"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <Upload className="w-12 h-12 text-[#00FFAA] mx-auto mb-4 animate-bounce" />
              <h4 className="text-sm font-bold text-white uppercase mb-1">Drag and drop Inventory PDF drops here</h4>
              <p className="text-[10px] text-neutral-500 uppercase tracking-widest font-mono">Supports standard accounting ledger formats</p>
              
              {selectedFile && (
                <div className="mt-4 p-3 bg-[#0a0a0a] border border-white/10 rounded-xl max-w-sm mx-auto text-xs text-white font-mono uppercase tracking-wider flex items-center justify-between">
                  <span>📎 {selectedFile.name}</span>
                  <span className="text-[10px] text-neutral-400">({Math.floor(selectedFile.size/1024)} KB)</span>
                </div>
              )}
            </div>

            <div className="flex gap-4">
              <button
                onClick={handlePdfUpload}
                disabled={!selectedFile || uploadingPdf}
                className="flex-1 h-12 bg-white hover:bg-[#00FFAA] text-black font-black text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer disabled:opacity-35"
              >
                {uploadingPdf ? "Activating Neural Extractor..." : "Trigger AI Busy Sync"}
              </button>
            </div>

            {/* Live streaming status updates logs outputs */}
            {uploadLogs.length > 0 && (
              <div className="p-5 bg-[#050505] border border-[#00FFAA]/15 rounded-2xl space-y-2 font-mono text-[10px] uppercase text-neutral-400">
                <span className="text-[#00FFAA] font-black block mb-3">Live Integration OCR Pipeline Logs:</span>
                {uploadLogs.map((log, idx) => (
                  <p key={idx} className="leading-relaxed font-mono flex items-start gap-1.5 border-b border-white/5 pb-1 last:border-b-0">
                    <span className="text-[#00FFAA] shrink-0 font-extrabold">{">>>"}</span> {log}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Right sidebar listing History Logs logs history */}
          <div className="lg:col-span-5 bg-[#0a0a0a] border border-white/5 rounded-3xl p-6">
            <h3 className="text-xs uppercase tracking-widest text-neutral-400 font-black pb-3 border-b border-white/5 mb-4">
              Import logs history
            </h3>

            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {importHistory.length === 0 ? (
                <p className="text-xs font-mono text-neutral-500 text-center py-20">No import history registered</p>
              ) : (
                importHistory.map((log) => (
                  <div key={log.id} className="p-4 bg-[#050505] border border-white/5 rounded-xl font-mono text-xs space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] uppercase font-bold text-neutral-500">
                      <span>Ref: {log.id}</span>
                      <span className={log.status === "Success" ? "text-[#00FFAA]" : "text-red-500"}>{log.status}</span>
                    </div>
                    <p className="text-white uppercase font-bold text-xs truncate">{log.fileName}</p>
                    <div className="flex justify-between text-[10px] text-neutral-400">
                      <span>ImportedAt: {new Date(log.importedAt).toLocaleDateString()}</span>
                      <span className="text-[#00FFAA]">{log.productsCount} Drops Sync</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* ------------------- TAB: CLIENT ONLINE ORDERS MODIFICATION ------------------- */}
      {activeTab === "orderss" && (
        <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 animate-fadeIn">
          <div className="flex justify-between items-center pb-4 border-b border-white/5 mb-6">
            <h3 className="text-xs uppercase tracking-widest text-neutral-400 font-extrabold">Received Client Store Orders ({orders.length} orders)</h3>
            <span className="text-[10px] font-mono text-neutral-500">Actions update order status instantly</span>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-24 select-none font-mono text-xs text-neutral-500">
              No online checkout orders submitted yet. Checkout from main store.
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((o) => (
                <div key={o.id} className="p-5 bg-[#050505] border border-white/5 hover:border-white/10 rounded-2xl transition-all space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-white/5 pb-3">
                    <div>
                      <span className="text-[10px] text-neutral-500 font-mono">Order Ref</span>
                      <h4 className="text-sm font-mono text-white font-extrabold">{o.id}</h4>
                    </div>
                    <div>
                      <span className="text-[10px] text-neutral-500 font-mono block sm:text-right">Ordered On</span>
                      <p className="text-xs text-white">{new Date(o.createdAt).toLocaleString()}</p>
                    </div>
                    <div className="sm:text-right">
                      <span className="text-[10px] text-neutral-500 font-mono block">Status State</span>
                      <span className={`px-2.5 py-0.5 rounded text-[10px] uppercase font-black ${
                        o.status === "Delivered" ? "bg-emerald-500/10 text-emerald-400" :
                        o.status === "Pending" ? "bg-[#00FFAA]/10 text-[#00FFAA]" : "bg-neutral-800 text-neutral-400"
                      }`}>
                        {o.status}
                      </span>
                    </div>
                  </div>

                  {/* Order Specifications */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
                    <div>
                      <span className="text-[10px] text-neutral-500 uppercase tracking-widest block mb-1">Billing Contact</span>
                      <p className="text-white uppercase font-bold">{o.customerName}</p>
                      <p className="text-neutral-400">{o.customerEmail}</p>
                      <p className="text-neutral-500">WhatsApp: +91 {o.customerPhone}</p>
                    </div>

                    <div>
                      <span className="text-[10px] text-neutral-500 uppercase tracking-widest block mb-1">Shipping Route Target</span>
                      <p className="text-neutral-300 leading-relaxed font-sans text-xs capitalize">{o.shippingAddress}</p>
                    </div>

                    <div>
                      <span className="text-[10px] text-neutral-500 uppercase tracking-widest block mb-1">Cart Billing Breakdown</span>
                      <p className="text-neutral-400">Total Price: ₹{o.total.toLocaleString("en-IN")}</p>
                      <p className="text-neutral-500">{o.paymentMethod} • Status: {o.paymentStatus}</p>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      onClick={() => handleUpdateOrderStatus(o.id, "Accepted")}
                      className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white border border-white/5 rounded-lg text-[10px] uppercase font-bold cursor-pointer"
                    >
                      Accept
                    </button>
                    <button
                      onClick={() => handleUpdateOrderStatus(o.id, "Packed")}
                      className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white border border-white/5 rounded-lg text-[10px] uppercase font-bold cursor-pointer"
                    >
                      Pack
                    </button>
                    <button
                      onClick={() => handleUpdateOrderStatus(o.id, "Shipped")}
                      className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white border border-white/5 rounded-lg text-[10px] uppercase font-bold cursor-pointer"
                    >
                      Ship Drop
                    </button>
                    <button
                      onClick={() => handleUpdateOrderStatus(o.id, "Delivered")}
                      className="px-3 py-1.5 bg-emerald-500/15 hover:bg-[#00FFAA] text-[#00FFAA] hover:text-black hover:bg-[#00FFAA] rounded-lg text-[10px] uppercase font-bold cursor-pointer"
                    >
                      Deliver
                    </button>
                    <button
                      onClick={() => handleUpdateOrderStatus(o.id, "Rejected")}
                      className="px-3 py-1.5 bg-red-500/15 text-red-500 hover:bg-red-500 hover:text-white rounded-lg text-[10px] uppercase font-bold ml-auto cursor-pointer"
                    >
                      Reject Order
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ------------------- TAB: DATABASE STATE & SYSTEM DB BACKUPS ------------------- */}
      {activeTab === "backup" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Controls to trigger backup info */}
          <div className="lg:col-span-8 bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 space-y-6">
            <div className="pb-3 border-b border-white/5">
              <h3 className="text-sm uppercase tracking-widest text-[#00FFAA] font-extrabold">System Backups & State Restore</h3>
              <p className="text-xs text-neutral-400 mt-1">
                Save complete system database index file state securely. Allows immediate rollbacks to historical versions in 1-click.
              </p>
            </div>

            <button
              onClick={handleCreateBackup}
              className="px-6 py-3 bg-[#00FFAA] text-black font-black text-xs uppercase tracking-widest rounded-xl hover:bg-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_12px_rgba(0,255,170,0.3)]"
            >
              <Database className="w-4 h-4" /> Trigger New State Backup
            </button>

            {/* Backups table lists */}
            <div className="space-y-4">
              <h4 className="text-xs uppercase tracking-widest text-neutral-400 font-bold">Safe Backed up checkpoints</h4>
              
              {backupsList.length === 0 ? (
                <p className="text-xs font-mono text-neutral-500 text-center py-20 bg-black/30 rounded-xl">No safe archives generated.</p>
              ) : (
                <div className="divide-y divide-white/5 bg-[#050505] p-3 border border-white/5 rounded-2xl overflow-hidden font-mono text-xs">
                  {backupsList.map((back) => (
                    <div key={back.id} className="flex justify-between items-center py-3.5 first:pt-0">
                      <div>
                        <p className="font-bold text-white uppercase">{back.id}</p>
                        <p className="text-[10px] text-neutral-500 mt-0.5">Timestamp: {new Date(back.timestamp).toLocaleString("en-IN")}</p>
                      </div>
                      <div className="flex gap-2 items-center">
                        <span className="text-neutral-400 font-mono text-[10px] mr-2">Size: {Math.round(back.size / 102) / 10} KB</span>
                        <button
                          onClick={() => handleRestoreBackup(back.id)}
                          className="px-3 py-1 bg-sky-500/10 border border-sky-500/20 text-sky-400 rounded-lg hover:bg-sky-500 hover:text-white transition-all text-[9px] uppercase font-bold"
                        >
                          Rollback
                        </button>
                        <button
                          onClick={() => handleDeleteBackup(back.id)}
                          className="p-1 bg-red-950/20 text-red-500 rounded border border-red-500/15"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Core System Information Sidebar */}
          <div className="lg:col-span-4 bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 space-y-4">
            <h3 className="text-xs uppercase tracking-widest text-neutral-400 font-black pb-3 border-b border-white/5">
              Secure Ledger configuration
            </h3>

            <div className="p-4 bg-[#050505] rounded-2xl space-y-3 font-mono text-[10px] uppercase text-neutral-500 leading-relaxed">
              <p className="flex justify-between"><span>Centralized Locking:</span><span className="text-[#00FFAA] font-bold">Enabled</span></p>
              <p className="flex justify-between"><span>Retain history logs:</span><span className="text-white">Minimum 1 year</span></p>
              <p className="flex justify-between"><span>Cloud Encryption:</span><span className="text-[#00FFAA] font-bold">Sha256 Active</span></p>
              <p className="flex justify-between"><span>System Status:</span><span className="text-white">Active Connections</span></p>
            </div>
          </div>
        </div>
      )}

      {/* ------------------- TAB: MARKETING & PROMOTIONS ------------------- */}
      {activeTab === "marketing" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Discount coupon panels list */}
          <div className="lg:col-span-8 bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 space-y-6">
            <div className="pb-3 border-b border-white/5">
              <h3 className="text-sm uppercase tracking-widest text-neutral-400 font-extrabold">Coupons & Promo Modifiers</h3>
              <p className="text-xs text-neutral-500 mt-1">Create codes and value subtractions active at online storefront.</p>
            </div>

            <div className="divide-y divide-white/5 bg-[#050505] p-3 border border-white/5 rounded-2xl overflow-hidden font-mono text-xs">
              {coupons.map((cop) => (
                <div key={cop.code} className="flex justify-between items-center py-3.5 first:pt-0">
                  <div>
                    <span className="font-bold text-white tracking-widest uppercase text-base bg-white/5 border border-white/10 px-2 py-0.5 rounded">{cop.code}</span>
                    <p className="text-[10px] text-neutral-500 mt-1.5">Discount: {cop.discountType} {cop.value} {cop.discountType === "Percentage" ? "%" : "₹"}</p>
                  </div>
                  <span className="px-2 py-0.5 bg-[#00FFAA]/10 border border-[#00FFAA]/25 rounded text-[#00FFAA] text-[9px] uppercase font-black">Active</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#0a0a0a] border border-white/5 rounded-3xl p-6 space-y-6">
            <h3 className="text-xs uppercase tracking-widest text-neutral-400 font-black pb-3 border-b border-white/5">
              Banners Configuration
            </h3>

            <div className="p-4 bg-indigo-950/20 border border-indigo-500/20 text-neutral-400 text-xs rounded-2xl">
              <span className="font-bold text-indigo-400 block mb-2 uppercase text-[10px]">Promotional Notification Slider</span>
              Auto-push limited releases notifications to WhatsApp registers has been activated permanently for standard catalog items.
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
