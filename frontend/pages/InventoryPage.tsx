import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getProducts, getCategories, updateVariantStock } from '../services/api';
import type { Product, Category, Variant } from '../types';
import toast from 'react-hot-toast';

const InventoryDetailModal: React.FC<{
    product: Product | null;
    isOpen: boolean;
    onClose: () => void;
    onStockChange: (productId: string, variant: Variant, change: number) => void;
}> = ({ product, isOpen, onClose, onStockChange }) => {
    if (!isOpen || !product) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-gray-900 rounded-xl p-6 max-w-2xl w-full border border-gray-700 max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-white">{product.name}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white text-3xl leading-none">&times;</button>
                </div>
                <div className="overflow-y-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-gray-700 sticky top-0 bg-gray-900">
                            <tr>
                                <th className="p-3 font-semibold text-gray-400">Color</th>
                                <th className="p-3 font-semibold text-gray-400">Size</th>
                                <th className="p-3 font-semibold text-gray-400 text-center">Current Stock</th>
                                <th className="p-3 font-semibold text-gray-400 text-center">Adjust Stock</th>
                            </tr>
                        </thead>
                        <tbody>
                            {product.variants.map(variant => (
                                <tr key={`${variant.size}-${variant.color}`} className="border-b border-gray-800 hover:bg-gray-800/50">
                                    <td className="p-3">{variant.color}</td>
                                    <td className="p-3">{variant.size}</td>
                                    <td className="p-3 text-center text-lg font-bold">{variant.stock}</td>
                                    <td className="p-3 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <button onClick={() => onStockChange(product.id, variant, -1)} className="bg-red-500 hover:bg-red-600 text-white font-bold h-8 w-8 rounded-full">-</button>
                                            <button onClick={() => onStockChange(product.id, variant, 1)} className="bg-green-500 hover:bg-green-600 text-white font-bold h-8 w-8 rounded-full">+</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                 <div className="mt-6 text-right">
                    <button onClick={onClose} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg">Close</button>
                </div>
            </div>
        </div>
    );
};

const InventoryPage: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [productsData, categoriesData] = await Promise.all([getProducts(), getCategories()]);
            setProducts(productsData);
            setCategories(categoriesData);
        } catch (error) {
            toast.error("Failed to fetch inventory data.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleStockChange = async (productId: string, variant: Variant, change: number) => {
        const newStock = variant.stock + change;
        if (newStock < 0) {
            toast.error("Stock cannot be negative.");
            return;
        }
        try {
            const updatedProduct = await updateVariantStock(productId, variant.size, variant.color, newStock);
            const updateProductInState = (p: Product) => {
                if (p.id === updatedProduct.id) {
                    setSelectedProduct(updatedProduct);
                    return updatedProduct;
                }
                return p;
            };
            setProducts(prevProducts => prevProducts.map(updateProductInState));
            toast.success(`${updatedProduct.name} (${variant.size}, ${variant.color}) stock updated to ${newStock}.`);
        } catch (error) {
            toast.error("Failed to update stock.");
        }
    };
    
    const handleOpenModal = (product: Product) => {
        setSelectedProduct(product);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedProduct(null);
    };

    const filteredProducts = useMemo(() => {
        if (selectedCategory === 'all') {
            return products;
        }
        return products.filter(product => product.categoryId === selectedCategory);
    }, [products, selectedCategory]);

    const getCategoryName = (categoryId: string) => {
        return categories.find(c => c.id === categoryId)?.name || 'N/A';
    };

    const getTotalStock = (product: Product) => {
        return product.variants.reduce((sum, variant) => sum + variant.stock, 0);
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-white">Inventory Management</h1>
            <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-lg">
                <div className="flex justify-end mb-4">
                     <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    >
                        <option value="all">Filter by Category</option>
                        {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                    </select>
                </div>
                 <div className="overflow-x-auto">
                    {loading ? <p>Loading inventory...</p> : (
                        <table className="w-full text-left text-sm">
                             <thead className="border-b border-gray-700">
                                <tr>
                                    <th className="p-3 font-semibold text-gray-400">Product</th>
                                    <th className="p-3 font-semibold text-gray-400">Category</th>
                                    <th className="p-3 font-semibold text-gray-400 text-center">Total Stock</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map(product => (
                                    <tr key={product.id} onClick={() => handleOpenModal(product)} className="border-b border-gray-800 hover:bg-gray-800/50 cursor-pointer">
                                        <td className="p-3 font-medium text-white">{product.name}<br/><span className="text-xs text-gray-500">{product.reference}</span></td>
                                        <td className="p-3">{getCategoryName(product.categoryId)}</td>
                                        <td className="p-3 text-center text-lg font-bold">{getTotalStock(product)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    {!loading && filteredProducts.length === 0 && <p className="text-center py-4 text-gray-500">No products found for this category.</p>}
                </div>
            </div>
            <InventoryDetailModal
                isOpen={isModalOpen}
                product={selectedProduct}
                onClose={handleCloseModal}
                onStockChange={handleStockChange}
            />
        </div>
    );
};

export default InventoryPage;