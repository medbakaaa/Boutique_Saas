
import React, { useState, useEffect, useCallback, FormEvent } from 'react';
import { getCategories, addCategory, deleteCategory } from '../services/api';
import type { Category } from '../types';
import { ICONS } from '../constants';
import toast from 'react-hot-toast';

const CategoriesPage: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchCategories = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getCategories();
            setCategories(data);
        } catch (error) {
            toast.error("Failed to fetch categories.");
            console.error(error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!newCategoryName.trim()) {
            toast.error("Category name cannot be empty.");
            return;
        }
        setIsSubmitting(true);
        try {
            await addCategory(newCategoryName);
            setNewCategoryName('');
            toast.success("Category added successfully!");
            fetchCategories();
        } catch (error) {
            toast.error("Failed to add category.");
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this category? This cannot be undone.')) {
            try {
                await deleteCategory(id);
                toast.success("Category deleted successfully!");
                fetchCategories();
            } catch (error) {
                 toast.error("Failed to delete category.");
                console.error(error);
            }
        }
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-white">Manage Categories</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-lg">
                        <h2 className="text-xl font-semibold mb-4 text-white">Add New Category</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label htmlFor="categoryName" className="block text-gray-400 text-sm font-bold mb-2">
                                    Category Name
                                </label>
                                <input
                                    id="categoryName"
                                    type="text"
                                    value={newCategoryName}
                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                    className="w-full bg-gray-800 border border-gray-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    placeholder="e.g., Dresses"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-colors duration-300 disabled:opacity-50"
                            >
                                {isSubmitting ? 'Adding...' : 'Add Category'}
                            </button>
                        </form>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-lg">
                        <h2 className="text-xl font-semibold mb-4 text-white">Existing Categories</h2>
                        <div className="overflow-x-auto">
                            {loading ? (
                                <p>Loading categories...</p>
                            ) : (
                                <table className="w-full text-left">
                                    <thead className="border-b border-gray-700">
                                        <tr>
                                            <th className="p-3 text-sm font-semibold text-gray-400">Name</th>
                                            <th className="p-3 text-sm font-semibold text-gray-400 text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {categories.map((cat) => (
                                            <tr key={cat.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                                                <td className="p-3">{cat.name}</td>
                                                <td className="p-3 text-right">
                                                    <button onClick={() => handleDelete(cat.id)} className="text-red-500 hover:text-red-400 p-1">
                                                        <ICONS.trash className="w-5 h-5"/>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                            {!loading && categories.length === 0 && <p className="text-center py-4 text-gray-500">No categories found.</p>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CategoriesPage;
