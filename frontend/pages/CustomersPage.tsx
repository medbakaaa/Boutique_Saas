import React, { useState, useEffect, useCallback, FormEvent } from 'react';
import { getCustomers, addCustomer, updateCustomer, deleteCustomer } from '../services/api';
import type { Customer } from '../types';
import { ICONS } from '../constants';
import toast from 'react-hot-toast';

const initialFormState: Omit<Customer, 'id'> = {
    name: '',
    email: '',
    phone: '',
    address: '',
};

const CustomersPage: React.FC = () => {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [formData, setFormData] = useState<Omit<Customer, 'id'> | Customer>(initialFormState);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const fetchData = useCallback(async () => {
        setLoading(true);
        try {
            const customersData = await getCustomers();
            setCustomers(customersData);
        } catch (error) {
            toast.error("Failed to fetch customers.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const resetForm = () => {
        setFormData(initialFormState);
        setEditingCustomer(null);
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (!formData.name) {
            toast.error("Customer name is required.");
            return;
        }
        setIsSubmitting(true);
        try {
            if (editingCustomer) {
                await updateCustomer(formData as Customer);
                toast.success("Customer updated successfully!");
            } else {
                await addCustomer(formData as Omit<Customer, 'id'>);
                toast.success("Customer added successfully!");
            }
            resetForm();
            fetchData();
        } catch (error) {
            toast.error(`Failed to ${editingCustomer ? 'update' : 'add'} customer.`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleEdit = (customer: Customer) => {
        setEditingCustomer(customer);
        setFormData(customer);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this customer?')) {
            try {
                await deleteCustomer(id);
                toast.success("Customer deleted successfully!");
                fetchData();
            } catch (error) {
                toast.error("Failed to delete customer.");
            }
        }
    };
    
    // Fix: Explicitly define the union type for `id` to prevent TypeScript from inferring `string | number | symbol`
    const renderInputField = (id: 'name' | 'email' | 'phone' | 'address', label: string, type: string, required = false) => (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-gray-400">{label}</label>
            <input 
                type={type} 
                id={id} 
                name={id} 
                value={formData[id]} 
                onChange={handleInputChange} 
                required={required}
                className="mt-1 block w-full bg-gray-800 border-gray-700 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary sm:text-sm p-2" 
            />
        </div>
    );

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-white">Manage Customers</h1>
            
            <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-lg mb-8">
                <h2 className="text-xl font-semibold mb-4 text-white">{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {renderInputField('name', 'Full Name', 'text', true)}
                        {renderInputField('email', 'Email Address', 'email')}
                        {renderInputField('phone', 'Phone Number', 'tel')}
                        {renderInputField('address', 'Address', 'text')}
                    </div>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button type="button" onClick={resetForm} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg">Cancel</button>
                        <button type="submit" disabled={isSubmitting} className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50">{isSubmitting ? 'Saving...' : 'Save Customer'}</button>
                    </div>
                </form>
            </div>

            <div className="bg-gray-900 p-6 rounded-xl border border-gray-800 shadow-lg">
                <h2 className="text-xl font-semibold mb-4 text-white">Customer List</h2>
                <div className="overflow-x-auto">
                    {loading ? <p>Loading customers...</p> : (
                        <table className="w-full text-left text-sm">
                             <thead className="border-b border-gray-700">
                                <tr>
                                    <th className="p-3 font-semibold text-gray-400">Name</th>
                                    <th className="p-3 font-semibold text-gray-400">Contact</th>
                                    <th className="p-3 font-semibold text-gray-400">Address</th>
                                    <th className="p-3 font-semibold text-gray-400 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {customers.map(c => (
                                    <tr key={c.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                                        <td className="p-3 font-medium text-white">{c.name}</td>
                                        <td className="p-3">{c.email}<br/><span className="text-xs text-gray-500">{c.phone}</span></td>
                                        <td className="p-3">{c.address}</td>
                                        <td className="p-3 text-right">
                                            <button onClick={() => handleEdit(c)} className="text-blue-400 hover:text-blue-300 p-1 mr-2"><ICONS.edit className="w-5 h-5"/></button>
                                            <button onClick={() => handleDelete(c.id)} className="text-red-500 hover:text-red-400 p-1"><ICONS.trash className="w-5 h-5"/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    {!loading && customers.length === 0 && <p className="text-center py-4 text-gray-500">No customers found.</p>}
                </div>
            </div>
        </div>
    );
};

export default CustomersPage;