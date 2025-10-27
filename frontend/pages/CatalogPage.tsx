
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getProducts, getCategories, createSale } from '../services/api';
import type { Product, Category, CartItem, Variant, Sale } from '../types';
import toast from 'react-hot-toast';
import { generateReceiptHTML } from '../constants';
import { useSettings } from '../context/SettingsContext';

const ProductCard: React.FC<{ product: Product; onSelect: (product: Product) => void; currency: string }> = ({ product, onSelect, currency }) => {
    const totalStock = useMemo(() => product.variants.reduce((sum, v) => sum + v.stock, 0), [product.variants]);
    
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 flex flex-col">
            <img src={product.images[0]?.url || `https://picsum.photos/seed/${product.id}/400/300`} alt={product.name} className="w-full h-48 object-cover" />
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">{product.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">Sizes: {product.sizes}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">Colors: {product.colors}</p>
                <div className="flex-grow"></div>
                <div className="mt-4 flex justify-between items-center">
                    <span className="text-xl font-bold text-gray-900 dark:text-white">{currency}{product.salePrice.toFixed(2)}</span>
                    <button
                        onClick={() => onSelect(product)}
                        disabled={totalStock <= 0}
                        className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg text-sm disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                        {totalStock > 0 ? 'Add' : 'Out of Stock'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const VariantSelectionModal: React.FC<{
    product: Product | null;
    isOpen: boolean;
    onClose: () => void;
    onAddToCart: (product: Product, size: string, color: string, quantity: number) => void;
}> = ({ product, isOpen, onClose, onAddToCart }) => {
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');
    const [quantity, setQuantity] = useState(1);
    
    const availableSizes = useMemo(() => product?.sizes.split(',').map(s => s.trim()).filter(Boolean) || [], [product]);
    const availableColors = useMemo(() => product?.colors.split(',').map(s => s.trim()).filter(Boolean) || [], [product]);
    
    const currentVariant = useMemo(() => {
        if (!product || !selectedSize || !selectedColor) return null;
        return product.variants.find(v => v.size === selectedSize && v.color === selectedColor);
    }, [product, selectedSize, selectedColor]);

    const selectedImage = useMemo(() => {
        if (!product) return null;
        if (!selectedColor) return product?.images[0]?.url || `https://picsum.photos/seed/${product.id}/400/300`;
        return product.images.find(img => img.color === selectedColor)?.url || product.images[0]?.url || `https://picsum.photos/seed/${product.id}/400/300`;
    }, [product, selectedColor]);

    useEffect(() => {
        if (product) {
            setSelectedSize(availableSizes[0] || '');
            setSelectedColor(availableColors[0] || '');
            setQuantity(1);
        }
    }, [product, availableSizes, availableColors]);

    if (!isOpen || !product) return null;

    const handleAddToCart = () => {
        if (!selectedSize || !selectedColor) {
            toast.error("Please select a size and color.");
            return;
        }
        if (!currentVariant || currentVariant.stock < quantity) {
            toast.error("Not enough stock for the selected variant.");
            return;
        }
        onAddToCart(product, selectedSize, selectedColor, quantity);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
            <div className="bg-gray-900 rounded-xl p-8 max-w-md w-full border border-gray-700">
                <img src={selectedImage} alt={product.name} className="w-full h-48 object-cover rounded-lg mb-4 bg-gray-800" />
                <h2 className="text-2xl font-bold text-white mb-4">{product.name}</h2>
                
                <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-300 mb-2">Select Size</h3>
                    <div className="flex flex-wrap gap-2">
                        {availableSizes.map(size => (
                             <label key={size} className="cursor-pointer">
                                <input type="radio" name="size" value={size} checked={selectedSize === size} onChange={(e) => setSelectedSize(e.target.value)} className="sr-only" />
                                <span className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${selectedSize === size ? 'bg-brand-primary border-brand-primary text-white' : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'}`}>{size}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-300 mb-2">Select Color</h3>
                    <div className="flex flex-wrap gap-2">
                        {availableColors.map(color => (
                             <label key={color} className="cursor-pointer">
                                <input type="radio" name="color" value={color} checked={selectedColor === color} onChange={(e) => setSelectedColor(e.target.value)} className="sr-only" />
                                <span className={`px-4 py-2 rounded-full border text-sm font-medium transition-colors ${selectedColor === color ? 'bg-brand-primary border-brand-primary text-white' : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700'}`}>{color}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="mb-6">
                    <label htmlFor="quantity" className="text-lg font-semibold text-gray-300 mb-2 block">Quantity</label>
                     <div className="flex items-center">
                        <input id="quantity" type="number" min="1" max={currentVariant?.stock || 0} value={quantity} onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))} className="w-24 bg-gray-800 border border-gray-700 rounded-md text-center p-2"/>
                        <span className="ml-4 text-gray-400">Available: {currentVariant?.stock ?? 0}</span>
                    </div>
                </div>

                <div className="flex justify-end gap-4">
                    <button onClick={onClose} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg">Cancel</button>
                    <button onClick={handleAddToCart} disabled={!selectedSize || !selectedColor || !currentVariant || currentVariant.stock < quantity} className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50">Add to Cart</button>
                </div>
            </div>
        </div>
    );
};

const CatalogPage: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [loading, setLoading] = useState(true);
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [productForModal, setProductForModal] = useState<Product | null>(null);
    const [adjustedTotal, setAdjustedTotal] = useState(0);
    const [customerPhone, setCustomerPhone] = useState('');
    const { settings } = useSettings();

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [productsData, categoriesData] = await Promise.all([
                getProducts(),
                getCategories(),
            ]);
            setProducts(productsData);
            setCategories(categoriesData);
        } catch (error) {
            toast.error("Failed to fetch page data.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleProductSelect = (product: Product) => {
        setProductForModal(product);
        setIsModalOpen(true);
    };

    const addToCart = (product: Product, size: string, color: string, quantity: number) => {
        setCart(prevCart => {
            const variantInStock = product.variants.find(v => v.size === size && v.color === color)?.stock || 0;
            const existingItem = prevCart.find(item => item.product.id === product.id && item.size === size && item.color === color);
            const quantityInCart = existingItem?.quantity || 0;
            
            if (quantityInCart + quantity > variantInStock) {
                toast.error(`Not enough stock for ${product.name} (${size}, ${color}). Available: ${variantInStock}`);
                return prevCart;
            }
            
            let newCart;
            if (existingItem) {
                newCart = prevCart.map(item =>
                    (item.product.id === product.id && item.size === size && item.color === color)
                        ? { ...item, quantity: item.quantity + quantity }
                        : item
                );
            } else {
                newCart = [...prevCart, { product, quantity, size, color }];
            }
            toast.success(`${quantity} x ${product.name} (${size}, ${color}) added to cart.`);
            return newCart;
        });
        setIsModalOpen(false);
    };

    const updateCartQuantity = (productId: string, size: string, color: string, quantity: number) => {
        setCart(prevCart => {
            const itemToUpdate = prevCart.find(item => item.product.id === productId && item.size === size && item.color === color);
            if (!itemToUpdate) return prevCart;

            const variantInStock = itemToUpdate.product.variants.find(v => v.size === size && v.color === color)?.stock || 0;
            if(quantity > variantInStock) {
                toast.error(`Quantity cannot exceed stock (${variantInStock}).`);
                return prevCart.map(item => item === itemToUpdate ? { ...item, quantity: variantInStock } : item);
            }
    
            if (quantity > 0) {
                return prevCart.map(item =>
                    (item.product.id === productId && item.size === size && item.color === color)
                        ? { ...item, quantity }
                        : item
                );
            } else {
                return prevCart.filter(item => !(item.product.id === productId && item.size === size && item.color === color));
            }
        });
    };
    
    const removeFromCart = (productId: string, size: string, color: string) => {
        setCart(prevCart => prevCart.filter(item => !(item.product.id === productId && item.size === size && item.color === color)));
    };

    const handleCheckout = async () => {
        if (cart.length === 0) {
            toast.error("Cart is empty.");
            return;
        }
         if (customerPhone && !/^\+?[1-9]\d{1,14}$/.test(customerPhone.replace(/\s+/g, ''))) {
            toast.error("Please enter a valid phone number with country code (e.g., +1234567890).");
            return;
        }

        setIsCheckingOut(true);
        try {
            const newSale = await createSale(cart, adjustedTotal, customerPhone);
            
            toast.custom((t) => (
                <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-gray-800 shadow-lg rounded-lg pointer-events-auto flex ring-1 ring-black ring-opacity-5 border border-gray-700 p-4`}>
                    <div className="flex-1 w-0">
                        <div className="flex items-start">
                            <div className="ml-3 flex-1">
                                <p className="text-sm font-medium text-white">Sale Completed!</p>
                                <p className="mt-1 text-sm text-gray-400">Sale #{newSale.id.slice(-6)} was processed successfully.</p>
                                <button
                                    onClick={() => {
                                        const receiptHTML = generateReceiptHTML(newSale, settings.currency, settings.storeName);
                                        const receiptWindow = window.open('', '_blank');
                                        if (receiptWindow) {
                                            receiptWindow.document.write(receiptHTML);
                                            receiptWindow.document.close();
                                        } else {
                                            toast.error("Could not open new window. Please disable pop-up blockers.");
                                        }
                                        toast.dismiss(t.id);
                                    }}
                                    className="mt-3 w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg text-sm">
                                    View / Download Receipt
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="flex border-l border-gray-600">
                        <button
                            onClick={() => toast.dismiss(t.id)}
                            className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-medium text-indigo-400 hover:text-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                            Close
                        </button>
                    </div>
                </div>
            ), { duration: 15000 });

            setCart([]);
            setCustomerPhone('');
            fetchData(); // Refresh product stock
        } catch (error) {
            toast.error("Checkout failed.");
        } finally {
            setIsCheckingOut(false);
        }
    };
    
    const cartSubtotal = useMemo(() => cart.reduce((total, item) => total + item.product.salePrice * item.quantity, 0), [cart]);

    useEffect(() => {
        setAdjustedTotal(cartSubtotal);
    }, [cartSubtotal]);

    const discount = useMemo(() => cartSubtotal - adjustedTotal, [cartSubtotal, adjustedTotal]);

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const matchesCategory = selectedCategory === 'all' || product.categoryId === selectedCategory;
            const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || product.reference.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesCategory && matchesSearch;
        });
    }, [products, selectedCategory, searchTerm]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-4rem)]">
            {/* Products Grid */}
            <div className="lg:col-span-2 overflow-y-auto pr-4">
                <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Catalog & Sales</h1>
                <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="Search by name or reference..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-grow bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    >
                        <option value="all">All Categories</option>
                        {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                    </select>
                </div>
                {loading ? (
                    <p>Loading products...</p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredProducts.map(product => (
                            <ProductCard key={product.id} product={product} onSelect={handleProductSelect} currency={settings.currency} />
                        ))}
                    </div>
                )}
            </div>

            {/* Cart Section */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 flex flex-col h-full">
                <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Current Sale</h2>
                <div className="flex-grow overflow-y-auto -mr-6 pr-6">
                    {cart.length === 0 ? (
                        <p className="text-gray-500 text-center mt-8">Cart is empty</p>
                    ) : (
                        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                            {cart.map(item => {
                                const itemImage = item.product.images.find(img => img.color === item.color)?.url || item.product.images[0]?.url || 'https://picsum.photos/40/40';
                                return (
                                <li key={`${item.product.id}-${item.size}-${item.color}`} className="py-4">
                                    <div className="flex items-start">
                                        <img src={itemImage} alt={item.product.name} className="w-16 h-16 object-cover rounded-md mr-4 bg-gray-700" />
                                        <div className="flex-grow">
                                            <p className="font-semibold text-gray-900 dark:text-white">{item.product.name}</p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400">Size: {item.size}, Color: {item.color}</p>
                                            <p className="text-sm text-gray-900 dark:text-white">{settings.currency}{item.product.salePrice.toFixed(2)}</p>
                                        </div>
                                        <div className="text-right ml-2">
                                            <input
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) => updateCartQuantity(item.product.id, item.size, item.color, parseInt(e.target.value))}
                                                className="w-16 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md text-center"
                                            />
                                            <button onClick={() => removeFromCart(item.product.id, item.size, item.color)} className="text-red-500 hover:text-red-400 mt-2 text-xs">
                                                Remove
                                            </button>
                                        </div>
                                    </div>
                                </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 mt-4 pt-4">
                    <div className="mb-4">
                        <label htmlFor="customerPhone" className="block text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Customer Phone (optional)</label>
                        <input
                            type="tel"
                            id="customerPhone"
                            placeholder="e.g., +1234567890"
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            className="w-full bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        />
                    </div>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-500 dark:text-gray-400">Subtotal:</span>
                            <span className="text-gray-600 dark:text-gray-300">{settings.currency}{cartSubtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-500 dark:text-gray-400">Adjustment:</span>
                            <span className={`${discount > 0 ? 'text-green-600' : 'text-orange-500'}`}>
                                {discount > 0 ? '-' : '+'}{settings.currency}{Math.abs(discount).toFixed(2)}
                            </span>
                        </div>
                        <div className="flex justify-between items-center text-lg font-bold border-t border-gray-300 dark:border-gray-700 pt-2 mt-2">
                          <span className="text-gray-600 dark:text-gray-300">Final Total:</span>
                          <div className="flex items-center">
                              <span className="text-gray-900 dark:text-white mr-1">{settings.currency}</span>
                              <input
                                  type="number"
                                  value={adjustedTotal.toFixed(2)}
                                  onChange={(e) => setAdjustedTotal(parseFloat(e.target.value) || 0)}
                                  className="w-32 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md p-1 text-gray-900 dark:text-white text-right font-bold focus:ring-brand-primary focus:border-brand-primary"
                                  step="0.01"
                              />
                          </div>
                      </div>
                    </div>
                    <button
                        onClick={handleCheckout}
                        disabled={cart.length === 0 || isCheckingOut}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 mt-4 rounded-lg text-lg disabled:opacity-50"
                    >
                        {isCheckingOut ? 'Processing...' : 'Checkout'}
                    </button>
                </div>
            </div>
            <VariantSelectionModal 
                isOpen={isModalOpen}
                product={productForModal}
                onClose={() => setIsModalOpen(false)}
                onAddToCart={addToCart}
            />
        </div>
    );
};

export default CatalogPage;