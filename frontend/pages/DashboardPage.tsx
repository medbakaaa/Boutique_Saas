import React, { useState, useEffect } from 'react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
    LineChart, Line, Legend, PieChart, Pie
} from 'recharts';
import { getKpis } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import { ICONS } from '../constants';

interface KpiData {
    totalSalesToday: number;
    totalSalesThisMonth: number;
    totalProfitToday: number;
    totalProfitThisMonth: number;
    itemsSoldCount: number;
    avgSaleValueThisMonth: number;
    top5Products: { name: string, sales: number }[];
    salesTrendData: { date: string, Sales: number, Profit: number }[];
    categorySalesData: { name: string, sales: number }[];
}

const KPICard: React.FC<{ title: string; value: string | number; }> = ({ title, value }) => (
    <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg">
        <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h3>
        <p className="text-3xl font-bold mt-2 text-gray-900 dark:text-white">{value}</p>
    </div>
);

const COLORS = ['#4f46e5', '#7c3aed', '#a855f7', '#d946ef', '#ec4899'];

const CustomPieTooltip = ({ active, payload, currency }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="p-2 bg-gray-800 text-white rounded-md border border-gray-700">
                <p className="label">{`${payload[0].name} : ${currency}${(payload[0].value).toFixed(2)} (${payload[0].payload.percent}%)`}</p>
            </div>
        );
    }
    return null;
};

const DashboardPage: React.FC = () => {
    const [kpis, setKpis] = useState<KpiData | null>(null);
    const [loading, setLoading] = useState(true);
    const [isLocked, setIsLocked] = useState(true);
    const [password, setPassword] = useState('');
    const [unlockError, setUnlockError] = useState('');
    const { settings } = useSettings();
    const { verifyPassword } = useAuth();

    useEffect(() => {
        const fetchKpis = async () => {
            try {
                const data = await getKpis();
                setKpis(data);
            } catch (error) {
                console.error("Failed to fetch KPIs", error);
            } finally {
                setLoading(false);
            }
        };
        fetchKpis();
    }, []);
    
    const handleUnlock = (e: React.FormEvent) => {
        e.preventDefault();
        setUnlockError('');
        if (verifyPassword(password)) {
            setIsLocked(false);
            setPassword('');
        } else {
            setUnlockError('Incorrect password. Please try again.');
            setPassword('');
        }
    };

    if (loading) {
        return <div className="text-center p-10 text-gray-500 dark:text-gray-400">Loading dashboard...</div>;
    }

    if (!kpis) {
        return <div className="text-center p-10 text-red-500">Failed to load dashboard data.</div>;
    }
    
    const totalCategorySales = kpis.categorySalesData.reduce((sum, item) => sum + item.sales, 0);
    const categoryDataWithPercent = kpis.categorySalesData.map(item => ({
        ...item,
        percent: totalCategorySales > 0 ? ((item.sales / totalCategorySales) * 100).toFixed(0) : 0,
    }));

    return (
        <div className="relative">
            {isLocked && (
                <div className="absolute inset-0 bg-gray-100 dark:bg-gray-950 bg-opacity-80 backdrop-blur-sm flex items-center justify-center z-10 rounded-xl">
                    <div className="w-full max-w-sm text-center">
                        <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800">
                            <div className="flex justify-center mb-4">
                                <ICONS.lock className="w-10 h-10 text-brand-primary"/>
                            </div>
                            <h2 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">Dashboard Locked</h2>
                            <p className="text-gray-500 dark:text-gray-400 mb-6">Enter your password to view statistics.</p>
                            <form onSubmit={handleUnlock}>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg py-3 px-4 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                                    placeholder="Password"
                                    autoFocus
                                />
                                {unlockError && <p className="text-red-500 text-xs mt-2">{unlockError}</p>}
                                <button
                                    type="submit"
                                    className="w-full mt-4 bg-brand-primary hover:bg-brand-secondary text-white font-bold py-3 px-4 rounded-lg focus:outline-none focus:shadow-outline transition-colors duration-300"
                                >
                                    Unlock
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
            <div className={`transition-all duration-500 ${isLocked ? 'blur-lg pointer-events-none' : ''}`}>
                <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Dashboard</h1>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    <KPICard title="Sales Today" value={`${settings.currency}${kpis.totalSalesToday.toFixed(2)}`} />
                    <KPICard title="Profit Today" value={`${settings.currency}${kpis.totalProfitToday.toFixed(2)}`} />
                    <KPICard title="Avg. Sale (Month)" value={`${settings.currency}${kpis.avgSaleValueThisMonth.toFixed(2)}`} />
                    <KPICard title="Sales This Month" value={`${settings.currency}${kpis.totalSalesThisMonth.toFixed(2)}`} />
                    <KPICard title="Profit This Month" value={`${settings.currency}${kpis.totalProfitThisMonth.toFixed(2)}`} />
                    <KPICard title="Total Items Sold" value={kpis.itemsSoldCount} />
                </div>
                
                <div className="grid grid-cols-1 gap-8">
                    {/* Sales Trend Chart */}
                    <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg">
                        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Sales & Profit Trend (Last 30 Days)</h2>
                        <div style={{ width: '100%', height: 350 }}>
                            <ResponsiveContainer>
                                <LineChart data={kpis.salesTrendData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" />
                                    <XAxis dataKey="date" stroke="#6b7280" className="dark:stroke-gray-400" />
                                    <YAxis stroke="#6b7280" className="dark:stroke-gray-400" />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: '#1f2937',
                                            border: '1px solid #374151',
                                            color: '#f9fafb'
                                        }}
                                        cursor={{stroke: '#a855f7', strokeWidth: 1}}
                                    />
                                    <Legend />
                                    <Line type="monotone" dataKey="Sales" stroke="#4f46e5" strokeWidth={2} activeDot={{ r: 8 }} />
                                    <Line type="monotone" dataKey="Profit" stroke="#22c55e" strokeWidth={2} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                        {/* Category Sales Chart */}
                        <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg">
                            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Sales by Category</h2>
                            <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer>
                                    <PieChart>
                                        <Pie
                                            data={categoryDataWithPercent}
                                            cx="50%"
                                            cy="50%"
                                            labelLine={false}
                                            outerRadius={100}
                                            fill="#8884d8"
                                            dataKey="sales"
                                            nameKey="name"
                                        >
                                            {categoryDataWithPercent.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip content={<CustomPieTooltip currency={settings.currency} />} />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                        {/* Top Products Chart */}
                        <div className="lg:col-span-3 bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg">
                            <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Top 5 Best-Selling Products</h2>
                            <div style={{ width: '100%', height: 300 }}>
                                <ResponsiveContainer>
                                    <BarChart data={kpis.top5Products} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" />
                                        <XAxis dataKey="name" stroke="#6b7280" className="dark:stroke-gray-400" />
                                        <YAxis stroke="#6b7280" className="dark:stroke-gray-400" />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: '#1f2937',
                                                border: '1px solid #374151',
                                                color: '#f9fafb'
                                            }}
                                            cursor={{fill: '#f3f4f6', className: 'dark:fill-gray-800'}}
                                        />
                                        <Bar dataKey="sales" name="Units Sold" fill="#4f46e5" radius={[4, 4, 0, 0]}>
                                            {kpis.top5Products.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;