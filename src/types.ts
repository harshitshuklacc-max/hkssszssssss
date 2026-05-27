export interface Product {
  id: string; // SKU or system ID
  name: string;
  images: string[]; // List of base64 or mockup URLs
  price: number;
  quantity: number; // Stock level
  description: string;
  sizes: string[]; // e.g. ["8", "9", "10", "11"]
  category: string;
  brand: string;
  sku: string;
  barcode: string; // Original BCN or generated barcode values
  autoHide: boolean; // Hide from lists if stock reaches 0
  gstRate: number; // e.g. 18% for premium sneakers
  lowStockAlert: number; // threshold e.g. 2
}

export interface CartItem {
  product: Product;
  selectedSize: string;
  quantity: number;
}

export interface Order {
  id: string;
  customerId?: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  items: {
    productId: string;
    productName: string;
    price: number;
    size: string;
    img: string;
    quantity: number;
  }[];
  subtotal: number;
  tax: number; // GST amount
  discount: number;
  couponCode?: string;
  total: number;
  paymentMethod: 'COD' | 'UPI_QR';
  paymentStatus: 'Pending' | 'Paid';
  status: 'Pending' | 'Accepted' | 'Rejected' | 'Packed' | 'Shipped' | 'Delivered';
  createdAt: string;
}

export interface PosSale {
  id: string;
  cashier: string;
  customerName: string;
  customerPhone: string;
  items: {
    productId: string;
    productName: string;
    price: number;
    size: string;
    quantity: number;
  }[];
  subtotal: number;
  tax: number; // GST details
  discount: number;
  total: number;
  paymentMethod: 'Cash' | 'Card' | 'UPI';
  createdAt: string;
}

export interface Coupon {
  code: string;
  discountType: 'Percentage' | 'Fixed';
  value: number;
  minSpend?: number;
  active: boolean;
}

export interface ImportLog {
  id: string;
  fileName: string;
  importedAt: string;
  productsCount: number;
  status: 'Success' | 'Failed';
  logs: string[];
}

export interface DBBackup {
  id: string;
  timestamp: string;
  size: number;
  fileName: string;
}

export interface User {
  username: string;
  role: 'admin' | 'customer';
  token?: string;
}
