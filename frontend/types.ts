
export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface Variant {
  size: string;
  color: string;
  stock: number;
}

export interface ProductImage {
    color: string;
    url: string;
}

export interface Product {
  id:string;
  categoryId: string;
  reference: string;
  name: string;
  msrp: number;
  salePrice: number;
  costPrice: number;
  taxRate: number;
  sizes: string;
  colors: string;
  variants: Variant[];
  images: ProductImage[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  size: string;
  color: string;
}

export interface Sale {
  id: string;
  date: string;
  customerPhone?: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    size: string;
    color: string;
  }[];
  subtotal: number;
  discount: number;
  total: number;
  type?: 'sale' | 'refund';
  originalSaleId?: string;
  notes?: string;
}

export interface RefundItem {
  productId: string;
  productName: string;
  quantity: number; // The positive quantity being refunded
  price: number;
  size: string;
  color: string;
}