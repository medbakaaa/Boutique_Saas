
import React, { useState, useEffect, useCallback } from 'react';
import { getSales, updateSale } from '../services/api';
import type { Sale } from '../types';
import toast from 'react-hot-toast';
import { generateReceiptHTML, ICONS } from '../constants';
import { useSettings } from '../context/SettingsContext';

const EditSaleModal: React.FC<{
    sale: Sale | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (saleId: string, updates: { customerPhone?: string; notes?: string }) => Promise<void>;
}> = ({ sale, isOpen, onClose, onSave }) => {
    const [phone, setPhone] = useState('');
    const [notes, setNotes] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (sale) {
            setPhone(sale.customerPhone || '');
            setNotes(sale.notes || '');
        }
    }, [sale]);

    if (!isOpen || !sale) return null;

    const handleSave = async () => {
        setIsSaving(true);
        await onSave(sale.id, { customerPhone: phone.trim(), notes: notes.trim() });
        setIsSaving(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 max-w-lg w-full border border-gray-200 dark:border-gray-700">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Edit Sale ...{sale.id.slice(-6)}</h2>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="customerPhone" className="block text-sm font-medium text-gray-500 dark:text-gray-400">Customer Phone</label>
                        <input
                            type="tel"
                            id="customerPhone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="mt-1 block w-full bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-md shadow-sm p-2"
                        />
                    </div>
                    <div>
                        <label htmlFor="notes" className="block text-sm font-medium text-gray-500 dark:text-gray-400">Notes</label>
                        <textarea
                            id="notes"
                            rows={4}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="mt-1 block w-full bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-md shadow-sm p-2"
                            placeholder="Add any relevant notes for this sale..."
                        />
                    </div>
                </div>
                <div className="mt-6 flex justify-end gap-4">
                    <button onClick={onClose} className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-lg">Cancel</button>
                    <button onClick={handleSave} disabled={isSaving} className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50">
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};


const SalesPage: React.FC = () => {
    const [sales, setSales] = useState<Sale[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingSale, setEditingSale] = useState<Sale | null>(null);
    const { settings } = useSettings();

    const fetchSales = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getSales();
            setSales(data);
        } catch (error) {
            toast.error("Failed to fetch sales history.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSales();
    }, [fetchSales]);
    
    const handleViewReceipt = (sale: Sale) => {
        const receiptHTML = generateReceiptHTML(sale, settings.currency, settings.storeName);
        const receiptWindow = window.open('', '_blank');
        if (receiptWindow) {
            receiptWindow.document.write(receiptHTML);
            receiptWindow.document.close();
        } else {
            toast.error("Could not open new window. Please disable pop-up blockers.");
        }
    };

    const handleSendWhatsApp = (sale: Sale) => {
        if (!sale.customerPhone) {
            toast.error("No phone number available for this sale.");
            return;
        }

        const itemsSummary = sale.items
            .map(item => `${item.quantity} x ${item.productName} (${item.size}, ${item.color})`)
            .join('\n');

        const message = [
            `Hello! Here is a summary of your recent purchase from ${settings.storeName}:`,
            '',
            `Sale ID: #${sale.id.slice(-6)}`,
            `Date: ${new Date(sale.date).toLocaleString()}`,
            '',
            'Items:',
            itemsSummary,
            '',
            `Subtotal: ${settings.currency}${sale.subtotal.toFixed(2)}`,
            `Discount: -${settings.currency}${sale.discount.toFixed(2)}`,
            `Total: ${settings.currency}${sale.total.toFixed(2)}`,
            '',
            'Thank you for your business!'
        ].join('\n');
        
        const phoneNumber = sale.customerPhone.replace(/\D/g, '');
        const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    };

    const handleOpenEditModal = (sale: Sale) => {
        setEditingSale(sale);
        setIsEditModalOpen(true);
    };

    const handleCloseEditModal = () => {
        setEditingSale(null);
        setIsEditModalOpen(false);
    };

    const handleSaveChanges = async (saleId: string, updates: { customerPhone?: string; notes?: string }) => {
        try {
            await updateSale(saleId, updates);
            toast.success("Sale information updated successfully!");
            fetchSales();
        } catch (error) {
            toast.error("Failed to update sale information.");
            console.error(error);
        }
    };


    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Sales History</h1>
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg">
                <div className="overflow-x-auto">
                    {loading ? <p>Loading sales history...</p> : (
                        <table className="w-full text-left text-sm">
                             <thead className="border-b border-gray-200 dark:border-gray-700">
                                <tr>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400">Sale ID</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400">Date & Customer</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400">Items</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400 text-right">Total</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {sales.map(sale => (
                                    <tr key={sale.id} className={`border-b border-gray-200 dark:border-gray-800 ${sale.type === 'refund' ? 'bg-red-500/10' : 'hover:bg-gray-100 dark:hover:bg-gray-800/50'}`}>
                                        <td className="p-3 font-mono text-xs">
                                            ...{sale.id.slice(-6)}
                                            {sale.type === 'refund' && (
                                                <div className="mt-1">
                                                    <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">REFUND</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-3">
                                            {new Date(sale.date).toLocaleString()}
                                            {sale.customerPhone && <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Phone: {sale.customerPhone}</div>}
                                            {sale.originalSaleId && <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Original Sale: ...{sale.originalSaleId.slice(-6)}</div>}
                                            {sale.notes && <div className="text-xs text-gray-400 italic mt-1 max-w-xs truncate" title={sale.notes}>Note: {sale.notes}</div>}
                                        </td>
                                        <td className="p-3">
                                            <ul>
                                                {sale.items.map((item, index) => (
                                                    <li key={index}>
                                                        {Math.abs(item.quantity)} x {item.productName} 
                                                        <span className="text-gray-500 dark:text-gray-400 text-xs"> ({item.size}, {item.color}) @ ${item.price.toFixed(2)}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </td>
                                        <td className="p-3 text-right">
                                            <div className={`font-bold text-base ${sale.type === 'refund' ? 'text-red-500' : ''}`}>{settings.currency}{Math.abs(sale.total).toFixed(2)}</div>
                                            {sale.discount !== 0 && (
                                                <>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                                        (Sub: {settings.currency}{Math.abs(sale.subtotal).toFixed(2)})
                                                    </div>
                                                    <div className={`text-xs ${sale.discount > 0 ? 'text-green-500' : 'text-orange-500'}`}>
                                                        Adj: {sale.discount > 0 ? '-' : '+'}${Math.abs(sale.discount).toFixed(2)}
                                                    </div>
                                                </>
                                            )}
                                        </td>
                                        <td className="p-3 text-center">
                                            <div className="flex items-center justify-center gap-2">
                                                <button 
                                                    onClick={() => handleViewReceipt(sale)} 
                                                    className="text-gray-500 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                                    title={sale.type === 'refund' ? "View Refund Receipt" : "View Receipt"}
                                                >
                                                   <ICONS.eye className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={() => handleOpenEditModal(sale)}
                                                    className="text-blue-500 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                                    title="Edit Sale Info"
                                                >
                                                    <ICONS.edit className="w-5 h-5" />
                                                </button>
                                                {sale.type !== 'refund' && sale.customerPhone && (
                                                    <button
                                                        onClick={() => handleSendWhatsApp(sale)}
                                                        className="text-green-500 hover:text-white p-2 rounded-full hover:bg-green-600 transition-colors"
                                                        title="Send receipt via WhatsApp"
                                                    >
                                                        <ICONS.whatsapp className="w-5 h-5" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    {!loading && sales.length === 0 && <p className="text-center py-4 text-gray-500">No sales have been recorded yet.</p>}
                </div>
            </div>
             <EditSaleModal
                sale={editingSale}
                isOpen={isEditModalOpen}
                onClose={handleCloseEditModal}
                onSave={handleSaveChanges}
            />
        </div>
    );
};

export default SalesPage;