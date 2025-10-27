
import React, { useState, FormEvent, useMemo } from 'react';
import { getSaleById, processRefund } from '../services/api';
import type { Sale, RefundItem } from '../types';
import toast from 'react-hot-toast';
import { useSettings } from '../context/SettingsContext';

const RefundsPage: React.FC = () => {
    const [saleId, setSaleId] = useState('');
    const [foundSale, setFoundSale] = useState<Sale | null>(null);
    const [loading, setLoading] = useState(false);
    const [isRefunding, setIsRefunding] = useState(false);
    const [itemsToRefund, setItemsToRefund] = useState<{ [key: string]: number }>({});
    const { settings } = useSettings();

    const handleFindSale = async (e: FormEvent) => {
        e.preventDefault();
        if (!saleId.trim()) {
            toast.error("Please enter a Sale ID.");
            return;
        }
        setLoading(true);
        setFoundSale(null);
        setItemsToRefund({});
        try {
            const sale = await getSaleById(saleId.trim());
            if (sale) {
                if (sale.type === 'refund') {
                    toast.error("Cannot refund a transaction that is already a refund.");
                    setFoundSale(null);
                } else {
                    setFoundSale(sale);
                    toast.success("Sale found.");
                }
            } else {
                toast.error("Sale not found.");
            }
        } catch (error) {
            toast.error("An error occurred while searching for the sale.");
        } finally {
            setLoading(false);
        }
    };

    const handleItemSelectionChange = (itemKey: string, quantity: string) => {
        const originalItem = foundSale?.items.find(item => `${item.productId}|${item.size}|${item.color}` === itemKey);
        if (!originalItem) return;

        const numQuantity = parseInt(quantity, 10);
        const newQuantity = isNaN(numQuantity) ? 0 : Math.max(0, Math.min(originalItem.quantity, numQuantity));

        setItemsToRefund(prev => ({ ...prev, [itemKey]: newQuantity }));
    };

    const refundTotal = useMemo(() => {
        return Object.entries(itemsToRefund).reduce((total, [key, quantity]) => {
            const originalItem = foundSale?.items.find(item => `${item.productId}|${item.size}|${item.color}` === key);
            if (originalItem) {
                return total + (originalItem.price * quantity);
            }
            return total;
        }, 0);
    }, [itemsToRefund, foundSale]);

    const handleProcessRefund = async () => {
        if (!foundSale) return;

        const refundItemsList: RefundItem[] = Object.entries(itemsToRefund)
            .map(([key, quantity]) => {
                if (quantity <= 0) return null;
                const [productId, size, color] = key.split('|');
                const originalItem = foundSale.items.find(i => i.productId === productId && i.size === size && i.color === color);
                if (!originalItem) return null;
                return { productId, productName: originalItem.productName, quantity, price: originalItem.price, size, color };
            })
            .filter((item): item is RefundItem => item !== null);
        
        if (refundItemsList.length === 0) {
            toast.error("Please select items and quantities to refund.");
            return;
        }

        if (!window.confirm(`Process a refund of ${settings.currency}${refundTotal.toFixed(2)}? This will add returned items back to inventory.`)) {
            return;
        }

        setIsRefunding(true);
        try {
            const refundRecord = await processRefund(foundSale, refundItemsList);
            toast.success(`Refund #${refundRecord.id.slice(-6)} processed successfully.`);
            setSaleId('');
            setFoundSale(null);
            setItemsToRefund({});
        } catch (error) {
            toast.error("Failed to process refund.");
        } finally {
            setIsRefunding(false);
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Process a Refund</h1>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg mb-8">
                <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Find Sale</h2>
                <form onSubmit={handleFindSale} className="flex items-center gap-4">
                    <input
                        type="text"
                        value={saleId}
                        onChange={(e) => setSaleId(e.target.value)}
                        placeholder="Enter Sale ID (e.g., last 6 digits)"
                        className="flex-grow bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg py-2 px-3 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50"
                    >
                        {loading ? 'Searching...' : 'Find Sale'}
                    </button>
                </form>
            </div>

            {foundSale && (
                <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg">
                    <h2 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Sale Details</h2>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                        <p><strong>ID:</strong> ...{foundSale.id.slice(-6)}</p>
                        <p><strong>Date:</strong> {new Date(foundSale.date).toLocaleString()}</p>
                        {foundSale.customerPhone && <p><strong>Customer:</strong> {foundSale.customerPhone}</p>}
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                             <thead className="border-b border-gray-200 dark:border-gray-700">
                                <tr>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400">Product</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400 text-center">Original Qty</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400 text-right">Price Each</th>
                                    <th className="p-3 font-semibold text-gray-500 dark:text-gray-400 text-center w-32">Refund Qty</th>
                                </tr>
                            </thead>
                            <tbody>
                                {foundSale.items.map(item => {
                                    const itemKey = `${item.productId}|${item.size}|${item.color}`;
                                    const refundQty = itemsToRefund[itemKey] || 0;
                                    return (
                                        <tr key={itemKey} className="border-b border-gray-200 dark:border-gray-800">
                                            <td className="p-3">{item.productName} <span className="text-gray-500 dark:text-gray-400">({item.size}, {item.color})</span></td>
                                            <td className="p-3 text-center">{item.quantity}</td>
                                            <td className="p-3 text-right">{settings.currency}{item.price.toFixed(2)}</td>
                                            <td className="p-3 text-center">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max={item.quantity}
                                                    value={refundQty}
                                                    onChange={(e) => handleItemSelectionChange(itemKey, e.target.value)}
                                                    className="w-24 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-md text-center p-1"
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-6 text-right">
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                            Total Refund Amount: <span className="text-green-500">${refundTotal.toFixed(2)}</span>
                        </p>
                        <button
                            onClick={handleProcessRefund}
                            disabled={refundTotal <= 0 || isRefunding}
                            className="mt-4 bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg text-lg disabled:opacity-50"
                        >
                            {isRefunding ? 'Processing...' : 'Process Refund'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RefundsPage;
