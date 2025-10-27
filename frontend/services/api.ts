import type { Category, Product, Sale, CartItem, Variant, RefundItem, Customer } from '../types';

const CATEGORIES_KEY = 'boutique_categories';
const PRODUCTS_KEY = 'boutique_products';
const SALES_KEY = 'boutique_sales';
const CUSTOMERS_KEY = 'boutique_customers';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const getFromStorage = <T,>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const saveToStorage = <T,>(key: string, data: T[]): void => {
  localStorage.setItem(key, JSON.stringify(data));
};

const generateVariants = (sizesStr: string, colorsStr: string, isSample = false): Variant[] => {
    const sizes = sizesStr.split(',').map(s => s.trim()).filter(Boolean);
    const colors = colorsStr.split(',').map(s => s.trim()).filter(Boolean);
    const variants: Variant[] = [];
    sizes.forEach(size => {
        colors.forEach(color => {
            variants.push({ size, color, stock: isSample ? Math.floor(Math.random() * 20) + 5 : 0 });
        });
    });
    return variants;
}


const initSampleData = () => {
  if (!localStorage.getItem(CATEGORIES_KEY)) {
    const sampleCategories: Category[] = [
      { id: 'cat1', name: 'Dresses' },
      { id: 'cat2', name: 'Tops' },
      { id: 'cat3', name: 'Jeans' },
    ];
    saveToStorage(CATEGORIES_KEY, sampleCategories);
  }

  if (!localStorage.getItem(PRODUCTS_KEY)) {
    const sampleProducts: Omit<Product, 'id' | 'variants' | 'images'>[] = [
      { categoryId: 'cat1', reference: 'DRS001', name: 'Summer Floral Dress', msrp: 79.99, salePrice: 64.99, costPrice: 30.00, taxRate: 8.25, sizes: 'S, M, L', colors: 'Yellow, Blue' },
      { categoryId: 'cat1', reference: 'DRS002', name: 'Evening Gown', msrp: 149.99, salePrice: 129.99, costPrice: 65.00, taxRate: 8.25, sizes: 'S, M, L, XL', colors: 'Black' },
      { categoryId: 'cat2', reference: 'TOP001', name: 'Silk Blouse', msrp: 59.99, salePrice: 59.99, costPrice: 25.00, taxRate: 8.25, sizes: 'S, M, L', colors: 'White, Pink' },
      { categoryId: 'cat2', reference: 'TOP002', name: 'Casual T-Shirt', msrp: 29.99, salePrice: 19.99, costPrice: 10.00, taxRate: 8.25, sizes: 'S, M, L, XL', colors: 'Gray, Black, White' },
      { categoryId: 'cat3', reference: 'JNS001', name: 'Skinny Jeans', msrp: 89.99, salePrice: 89.99, costPrice: 40.00, taxRate: 8.25, sizes: '26, 28, 30, 32', colors: 'Blue' },
      { categoryId: 'cat3', reference: 'JNS002', name: 'Boyfriend Jeans', msrp: 99.99, salePrice: 79.99, costPrice: 45.00, taxRate: 8.25, sizes: '26, 28, 30, 32', colors: 'Light Wash, Dark Wash' },
    ];
    const fullProducts = sampleProducts.map((p, i) => ({
        ...p,
        id: `prod${i+1}`,
        variants: generateVariants(p.sizes, p.colors, true),
        images: [],
    }));
    saveToStorage(PRODUCTS_KEY, fullProducts);
  }
  
  // Add sample customers
  if (!localStorage.getItem(CUSTOMERS_KEY)) {
    const sampleCustomers: Customer[] = [
        { id: 'cust1', name: 'John Doe', email: 'john.doe@example.com', phone: '123-456-7890', address: '123 Main St, Anytown, USA' },
        { id: 'cust2', name: 'Jane Smith', email: 'jane.smith@example.com', phone: '098-765-4321', address: '456 Oak Ave, Sometown, USA' },
    ];
    saveToStorage(CUSTOMERS_KEY, sampleCustomers);
  }
};

initSampleData();

// --- Categories API ---
export const getCategories = async (): Promise<Category[]> => {
  await delay(300);
  return getFromStorage<Category>(CATEGORIES_KEY);
};

export const addCategory = async (name: string): Promise<Category> => {
  await delay(300);
  const categories = getFromStorage<Category>(CATEGORIES_KEY);
  const newCategory: Category = { id: `cat${Date.now()}`, name };
  saveToStorage(CATEGORIES_KEY, [...categories, newCategory]);
  return newCategory;
};

export const deleteCategory = async (id: string): Promise<void> => {
    await delay(300);
    let categories = getFromStorage<Category>(CATEGORIES_KEY);
    categories = categories.filter(c => c.id !== id);
    saveToStorage(CATEGORIES_KEY, categories);
}

// --- Products API ---
export const getProducts = async (): Promise<Product[]> => {
  await delay(500);
  return getFromStorage<Product>(PRODUCTS_KEY);
};

export const addProduct = async (productData: Omit<Product, 'id' | 'variants'>): Promise<Product> => {
    await delay(500);
    const products = getFromStorage<Product>(PRODUCTS_KEY);
    const newProduct: Product = { 
        ...productData, 
        id: `prod${Date.now()}`,
        variants: generateVariants(productData.sizes, productData.colors)
    };
    saveToStorage(PRODUCTS_KEY, [...products, newProduct]);
    return newProduct;
}

export const updateProduct = async (productData: Product): Promise<Product> => {
    await delay(500);
    let products = getFromStorage<Product>(PRODUCTS_KEY);
    const existingProduct = products.find(p => p.id === productData.id);
    
    // Generate new variants, but preserve stock of existing ones
    const newVariants = generateVariants(productData.sizes, productData.colors);
    const updatedVariants = newVariants.map(newVar => {
        const existingVar = existingProduct?.variants.find(oldVar => oldVar.size === newVar.size && oldVar.color === newVar.color);
        return existingVar ? existingVar : newVar;
    });

    const finalProduct = { ...productData, variants: updatedVariants };

    products = products.map(p => p.id === productData.id ? finalProduct : p);
    saveToStorage(PRODUCTS_KEY, products);
    return finalProduct;
}

export const deleteProduct = async (id: string): Promise<void> => {
    await delay(500);
    let products = getFromStorage<Product>(PRODUCTS_KEY);
    products = products.filter(p => p.id !== id);
    saveToStorage(PRODUCTS_KEY, products);
}

// --- Customers API ---
export const getCustomers = async (): Promise<Customer[]> => {
    await delay(300);
    return getFromStorage<Customer>(CUSTOMERS_KEY);
};

export const addCustomer = async (customerData: Omit<Customer, 'id'>): Promise<Customer> => {
    await delay(300);
    const customers = getFromStorage<Customer>(CUSTOMERS_KEY);
    const newCustomer: Customer = { ...customerData, id: `cust${Date.now()}` };
    saveToStorage(CUSTOMERS_KEY, [...customers, newCustomer]);
    return newCustomer;
};

export const updateCustomer = async (customerData: Customer): Promise<Customer> => {
    await delay(300);
    let customers = getFromStorage<Customer>(CUSTOMERS_KEY);
    customers = customers.map(c => c.id === customerData.id ? customerData : c);
    saveToStorage(CUSTOMERS_KEY, customers);
    return customerData;
};

export const deleteCustomer = async (id: string): Promise<void> => {
    await delay(300);
    let customers = getFromStorage<Customer>(CUSTOMERS_KEY);
    customers = customers.filter(c => c.id !== id);
    saveToStorage(CUSTOMERS_KEY, customers);
};


// --- Inventory API ---
export const updateVariantStock = async (productId: string, size: string, color: string, newStock: number): Promise<Product> => {
  await delay(200);
  let products = getFromStorage<Product>(PRODUCTS_KEY);
  let updatedProduct: Product | undefined;
  products = products.map(p => {
    if (p.id === productId) {
      const updatedVariants = p.variants.map(v => 
        (v.size === size && v.color === color) ? { ...v, stock: newStock } : v
      );
      updatedProduct = { ...p, variants: updatedVariants };
      return updatedProduct;
    }
    return p;
  });
  saveToStorage(PRODUCTS_KEY, products);
  if (!updatedProduct) throw new Error("Product not found");
  return updatedProduct;
}

// --- Sales API ---
export const getSales = async (): Promise<Sale[]> => {
  await delay(500);
  return getFromStorage<Sale>(SALES_KEY).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

export const createSale = async (cart: CartItem[], finalTotal: number, customerPhone?: string): Promise<Sale> => {
  await delay(1000);
  const sales = getFromStorage<Sale>(SALES_KEY);
  const products = getFromStorage<Product>(PRODUCTS_KEY);
  
  const subtotal = cart.reduce((sum, item) => sum + item.product.salePrice * item.quantity, 0);

  const newSale: Sale = {
    id: `sale${Date.now()}`,
    date: new Date().toISOString(),
    customerPhone,
    items: cart.map(item => ({
      productId: item.product.id,
      productName: item.product.name,
      quantity: item.quantity,
      price: item.product.salePrice,
      size: item.size,
      color: item.color,
    })),
    subtotal: subtotal,
    discount: subtotal - finalTotal,
    total: finalTotal,
    type: 'sale',
  };
  
  // Use a safe deep copy and mutate pattern for updating stock
  const updatedProducts = JSON.parse(JSON.stringify(products));
  
  cart.forEach(cartItem => {
    const product = updatedProducts.find((p: Product) => p.id === cartItem.product.id);
    if (product) {
      const variant = product.variants.find((v: Variant) => v.size === cartItem.size && v.color === cartItem.color);
      if (variant) {
        variant.stock -= cartItem.quantity;
      }
    }
  });

  saveToStorage(SALES_KEY, [newSale, ...sales]);
  saveToStorage(PRODUCTS_KEY, updatedProducts);
  return newSale;
}

export const getSaleById = async (id: string): Promise<Sale | null> => {
  await delay(300);
  if (!id) return null;
  const sales = getFromStorage<Sale>(SALES_KEY);
  // User might enter full ID or just last 6 chars
  const sale = sales.find(s => s.id === id || s.id.slice(-6) === id);
  return sale || null;
};

export const processRefund = async (originalSale: Sale, itemsToRefund: RefundItem[]): Promise<Sale> => {
    await delay(1000);
    const allSales = getFromStorage<Sale>(SALES_KEY);
    const allProducts = getFromStorage<Product>(PRODUCTS_KEY);

    const refundTotal = itemsToRefund.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    const newRefundSale: Sale = {
        id: `refund_${Date.now()}`,
        date: new Date().toISOString(),
        customerPhone: originalSale.customerPhone,
        items: itemsToRefund.map(item => ({...item, quantity: -item.quantity})),
        subtotal: -refundTotal,
        discount: 0, 
        total: -refundTotal,
        type: 'refund',
        originalSaleId: originalSale.id,
    };

    // Use a safe deep copy and mutate pattern for updating stock
    const updatedProducts = JSON.parse(JSON.stringify(allProducts));
    
    itemsToRefund.forEach(refundedItem => {
        const product = updatedProducts.find((p: Product) => p.id === refundedItem.productId);
        if (product) {
            const variant = product.variants.find((v: Variant) => v.size === refundedItem.size && v.color === refundedItem.color);
            if (variant) {
                variant.stock += refundedItem.quantity;
            }
        }
    });

    saveToStorage(SALES_KEY, [newRefundSale, ...allSales]);
    saveToStorage(PRODUCTS_KEY, updatedProducts);
    return newRefundSale;
}

export const updateSale = async (saleId: string, updates: { customerPhone?: string; notes?: string }): Promise<Sale> => {
    await delay(500);
    let sales = getFromStorage<Sale>(SALES_KEY);
    let updatedSale: Sale | undefined;

    sales = sales.map(s => {
        if (s.id === saleId) {
            updatedSale = { ...s, ...updates };
            return updatedSale;
        }
        return s;
    });

    if (!updatedSale) {
        throw new Error("Sale not found for update");
    }

    saveToStorage(SALES_KEY, sales);
    return updatedSale;
};


// --- Stats API ---
export const getKpis = async () => {
  await delay(700);
  const sales = getFromStorage<Sale>(SALES_KEY);
  const products = getFromStorage<Product>(PRODUCTS_KEY);
  const categories = getFromStorage<Category>(CATEGORIES_KEY);

  const productMap = new Map<string, Product>(products.map(p => [p.id, p]));
  const categoryMap = new Map<string, string>(categories.map(c => [c.id, c.name]));

  // --- Time-based filtering ---
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);

  const salesToday = sales.filter(s => new Date(s.date) >= today && s.type !== 'refund');
  const salesThisMonth = sales.filter(s => new Date(s.date) >= startOfMonth && s.type !== 'refund');
  const salesLast30Days = sales.filter(s => new Date(s.date) >= thirtyDaysAgo && s.type !== 'refund');

  // --- KPI Calculations ---
  const totalSalesToday = salesToday.reduce((sum, s) => sum + s.total, 0);
  const totalSalesThisMonth = salesThisMonth.reduce((sum, s) => sum + s.total, 0);
  
  const calculateProfit = (sale: Sale): number => {
    return sale.items.reduce((profit, item) => {
      const product = productMap.get(item.productId);
      if (product && product.costPrice > 0) {
        return profit + (item.price - product.costPrice) * item.quantity;
      }
      return profit;
    }, 0);
  };

  const totalProfitToday = salesToday.reduce((sum, s) => sum + calculateProfit(s), 0);
  const totalProfitThisMonth = salesThisMonth.reduce((sum, s) => sum + calculateProfit(s), 0);

  const itemsSoldCount = sales
      .filter(s => s.type !== 'refund')
      .reduce((sum, s) => sum + s.items.reduce((itemSum, i) => itemSum + i.quantity, 0), 0);

  const avgSaleValueThisMonth = salesThisMonth.length > 0 ? totalSalesThisMonth / salesThisMonth.length : 0;
  
  // --- Chart Data ---
  
  // Top 5 Products
  const productSales: { [key: string]: number } = {};
  sales.filter(s => s.type !== 'refund').forEach(sale => {
      sale.items.forEach(item => {
          productSales[item.productName] = (productSales[item.productName] || 0) + item.quantity;
      });
  });
  const top5Products = Object.entries(productSales)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([name, sales]) => ({ name, sales }));

  // Sales Trend (Last 30 Days)
  const dailyData: { [key: string]: { sales: number, profit: number } } = {};
  for (let i = 0; i < 30; i++) {
    const date = new Date();
    date.setDate(today.getDate() - i);
    const dateString = date.toISOString().split('T')[0];
    dailyData[dateString] = { sales: 0, profit: 0 };
  }

  salesLast30Days.forEach(sale => {
    const dateString = new Date(sale.date).toISOString().split('T')[0];
    if (dailyData[dateString]) {
      dailyData[dateString].sales += sale.total;
      dailyData[dateString].profit += calculateProfit(sale);
    }
  });

  const salesTrendData = Object.entries(dailyData)
    .map(([date, data]) => ({
      date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      Sales: data.sales,
      Profit: data.profit
    }))
    .reverse();

  // Category Sales Data
  const categorySales: { [key: string]: number } = {};
  sales.filter(s => s.type !== 'refund').forEach(sale => {
    sale.items.forEach(item => {
      const product = productMap.get(item.productId);
      if (product) {
        const categoryName = categoryMap.get(product.categoryId) || 'Uncategorized';
        categorySales[categoryName] = (categorySales[categoryName] || 0) + (item.price * item.quantity);
      }
    });
  });
  const categorySalesData = Object.entries(categorySales).map(([name, sales]) => ({ name, sales }));


  return {
      totalSalesToday,
      totalSalesThisMonth,
      totalProfitToday,
      totalProfitThisMonth,
      itemsSoldCount,
      avgSaleValueThisMonth,
      top5Products,
      salesTrendData,
      categorySalesData,
  };
};