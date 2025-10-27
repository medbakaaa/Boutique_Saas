
import React, { useState, useEffect, useCallback, FormEvent } from 'react';
import { getProducts, getCategories, addProduct, updateProduct, deleteProduct } from '../services/api';
import type { Product, Category, ProductImage } from '../types';
import { ICONS } from '../constants';
import toast from 'react-hot-toast';
import { useSettings } from '../context/SettingsContext';

const initialFormState: Omit<Product, 'id' | 'variants'> = {
    categoryId: '',
    reference: '',
    name: '',
    msrp: 0,
    salePrice: 0,
    costPrice: 0,
    taxRate: 8.25,
    sizes: '',
    colors: '',
    images: [],
};

const ProductsPage: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [formData, setFormData] = useState<Omit<Product, 'id' | 'variants'> | Product>(initialFormState);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { settings } = useSettings();

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const [productsData, categoriesData] = await Promise.all([getProducts(), getCategories()]);
            setProducts(productsData);
            setCategories(categoriesData);
        } catch (error) {
            toast.error("Failed to fetch data.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === 'colors') {
            const definedColors = value.split(',').map(c => c.trim()).filter(Boolean);
            setFormData(prev => ({ 
                ...prev,
                colors: value,
                images: prev.images.filter(img => definedColors.includes(img.color))
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: name.includes('Price') || name.includes('Rate') ? parseFloat(value) || 0 : value }));
        }
    };
    
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, color: string) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                setFormData(prev => {
                    const otherImages = prev.images.filter(img => img.color !== color);
                    return { ...prev, images: [...otherImages, { color, url: base64String }] };
                });
            };
            reader.readAsDataURL(file);
        }
    };

    const resetForm = () => {
        setFormData(initialFormState);
        setEditingProduct(null);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.categoryId || !formData.salePrice) {
            toast.error("Please fill in required fields: Name, Category, and Sale Price.");
            return;
        }
        setIsSubmitting(true);
        try {
            if (editingProduct) {
                await updateProduct(formData as Product);
                toast.success("Product updated successfully!");
            } else {
                await addProduct(formData as Omit<Product, 'id' | 'variants'>);
                toast.success("Product added successfully!");
            }
            resetForm();
            fetchData();
        } catch (error) {
            toast.error(`Failed to ${editingProduct ? 'update' : 'add'} product.`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (product: Product) => {
        setEditingProduct(product);
        setFormData(product);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await deleteProduct(id);
                toast.success("Product deleted successfully!");
                fetchData();
            } catch (error) {
                toast.error("Failed to delete product.");
            }
        }
    };
    
    const renderInputField = (id: string, label: string, type: string, props: object = {}) => (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-500 dark:text-gray-400">{label}</label>
            <input type={type} id={id} name={id} value={(formData as any)[id] || ''} onChange={handleInputChange} {...props} className="mt-1 block w-full bg-gray-200 dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary sm:text-sm p-2" />
        </div>
    );
    
    const getTotalStock = (product: Product) => {
        return product.variants.reduce((sum, variant) => sum + variant.stock, 0);
    }

    const definedColors = formData.colors.split(',').map(c => c.trim()).filter(Boolean);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Manage Products</h1>
            
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg mb-8">
                <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {/* Column 1 */}
                        <div>
                            {renderInputField('name', 'Product Name', 'text', { required: true })}
                            <div className="mt-4">
                               <label htmlFor="categoryId" className="block text-sm font-medium text-gray-500 dark:text-gray-400">Category</label>
                                <select id="categoryId" name="categoryId" value={formData.categoryId} onChange={handleInputChange} required className="mt-1 block w-full bg-gray-200 dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary sm:text-sm p-2">
                                    <option value="">Select a category</option>
                                    {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                </select>
                            </div>
                            {renderInputField('reference', 'Reference / SKU', 'text', { className: "mt-4" })}
                             {renderInputField('sizes', 'Sizes (comma-separated)', 'text', { className: "mt-4", placeholder: "S, M, L, XL" })}
                             {renderInputField('colors', 'Colors (comma-separated)', 'text', { className: "mt-4", placeholder: "Black, White, Blue" })}
                        </div>
                        {/* Column 2 */}
                        <div>
                            {renderInputField('salePrice', `Sale Price (${settings.currency})`, 'number', { required: true, step: "0.01" })}
                            {renderInputField('msrp', `Original Price (MSRP, ${settings.currency})`, 'number', { className: "mt-4", step: "0.01" })}
                            {renderInputField('costPrice', `Cost Price (${settings.currency})`, 'number', { className: "mt-4", step: "0.01" })}
                            {renderInputField('taxRate', 'Tax Rate (%)', 'number', { className: "mt-4", step: "0.01" })}
                        </div>
                        {/* Column 3 */}
                        <div>
                            <label className="block text-sm font-medium text-gray-500 dark:text-gray-400">Product Images</label>
                            <p className="text-xs text-gray-500 dark:text-gray-500 mb-2">Add colors above to upload an image for each.</p>
                             <div className="mt-1 space-y-4 max-h-64 overflow-y-auto pr-2">
                                {definedColors.map(color => {
                                    const image = (formData.images || []).find(img => img.color === color);
                                    return (
                                        <div key={color} className="flex items-center">
                                            <div className="w-1/4 font-medium text-sm truncate pr-2" title={color}>{color}</div>
                                            <div className="w-3/4">
                                                <div className="flex items-center">
                                                    {image ? (
                                                        <img src={image.url} alt={`${color} preview`} className="h-16 w-16 object-cover rounded-md mr-4" />
                                                    ) : (
                                                        <div className="h-16 w-16 bg-gray-200 dark:bg-gray-800 rounded-md mr-4 flex items-center justify-center text-gray-500 text-xs text-center">No Image</div>
                                                    )}
                                                    <input type="file" onChange={(e) => handleImageChange(e, color)} accept="image/*" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-primary file:text-white hover:file:bg-brand-secondary"/>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                {definedColors.length === 0 && <p className="text-sm text-gray-500">No colors defined.</p>}
                            </div>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button type="button" onClick={resetForm} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg">Cancel</button>
                        <button type="submit" disabled={isSubmitting} className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50">{isSubmitting ? 'Saving...' : 'Save Product'}</button>
                    </div>
                </form>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg">
                <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Product List</h2>
                <div className="overflow-x-auto">
                    {loading ? <p>Loading products...</p> : (
                        <table className="w-full text-left text-sm">
                             <thead className="border-b border-gray-300 dark:border-gray-700">
                                <tr>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400">Image</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400">Name</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400">Category</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400">Price</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400">Total Stock</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.map(p => (
                                    <tr key={p.id} className="border-b border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800/50">
                                        <td className="p-3"><img src={p.images[0]?.url || 'https://picsum.photos/40/40'} alt={p.name} className="h-10 w-10 object-cover rounded-md" /></td>
                                        <td className="p-3">{p.name}<br/><span className="text-xs text-gray-500 dark:text-gray-500">{p.reference}</span></td>
                                        <td className="p-3">{categories.find(c => c.id === p.categoryId)?.name || 'N/A'}</td>
                                        <td className="p-3">{settings.currency}{p.salePrice.toFixed(2)}</td>
                                        <td className="p-3">{getTotalStock(p)}</td>
                                        <td className="p-3 text-right">
                                            <button onClick={() => handleEdit(p)} className="text-blue-500 hover:text-blue-600 p-1 mr-2"><ICONS.edit className="w-5 h-5"/></button>
                                            <button onClick={() => handleDelete(p.id)} className="text-red-500 hover:text-red-600 p-1"><ICONS.trash className="w-5 h-5"/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    {!loading && products.length === 0 && <p className="text-center py-4 text-gray-500">No products found.</p>}
                </div>
            </div>
        </div>
    );
};

export default ProductsPage;