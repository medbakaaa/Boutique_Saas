
import React, { useState, FormEvent } from 'react';
import { useSettings } from '../context/SettingsContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const SettingsCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-lg">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">{title}</h2>
        {children}
    </div>
);

const SettingsPage: React.FC = () => {
    const { settings, setStoreName, setCurrency, toggleTheme } = useSettings();
    const { updateCredentials } = useAuth();
    
    const [localStoreName, setLocalStoreName] = useState(settings.storeName);
    const [localCurrency, setLocalCurrency] = useState(settings.currency);

    const [currentPassword, setCurrentPassword] = useState('');
    const [newUsername, setNewUsername] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleStoreSettingsSave = (e: FormEvent) => {
        e.preventDefault();
        setStoreName(localStoreName);
        setCurrency(localCurrency);
        toast.success("Store settings saved!");
    };
    
    const handleSecuritySave = async (e: FormEvent) => {
        e.preventDefault();
        if (!currentPassword || !newUsername || !newPassword) {
            toast.error("All security fields are required.");
            return;
        }
        setIsSubmitting(true);
        const success = await updateCredentials(currentPassword, newUsername, newPassword);
        if (success) {
            setCurrentPassword('');
            setNewUsername('');
            setNewPassword('');
        }
        setIsSubmitting(false);
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">Settings</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Column 1: Store and Appearance */}
                <div className="space-y-8">
                    <SettingsCard title="Store Settings">
                        <form onSubmit={handleStoreSettingsSave}>
                            <div className="mb-4">
                                <label htmlFor="storeName" className="block text-sm font-medium text-gray-500 dark:text-gray-400">Store Name</label>
                                <input
                                    id="storeName"
                                    type="text"
                                    value={localStoreName}
                                    onChange={(e) => setLocalStoreName(e.target.value)}
                                    className="mt-1 block w-full bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-md shadow-sm p-2"
                                />
                            </div>
                            <div className="mb-4">
                                <label htmlFor="currency" className="block text-sm font-medium text-gray-500 dark:text-gray-400">Currency Symbol</label>
                                <input
                                    id="currency"
                                    type="text"
                                    value={localCurrency}
                                    onChange={(e) => setLocalCurrency(e.target.value)}
                                    className="mt-1 block w-full bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-md shadow-sm p-2"
                                />
                            </div>
                            <button type="submit" className="w-full bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg">
                                Save Store Settings
                            </button>
                        </form>
                    </SettingsCard>

                    <SettingsCard title="Appearance">
                        <div className="flex items-center justify-between">
                            <span className="text-gray-700 dark:text-gray-300">Theme</span>
                            <button onClick={toggleTheme} className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-semibold py-2 px-4 rounded-lg">
                                Switch to {settings.theme === 'dark' ? 'Light' : 'Dark'} Mode
                            </button>
                        </div>
                    </SettingsCard>
                </div>

                {/* Column 2: Security */}
                <div>
                    <SettingsCard title="Security">
                         <form onSubmit={handleSecuritySave}>
                            <div className="mb-4">
                                <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-500 dark:text-gray-400">Current Password</label>
                                <input
                                    id="currentPassword"
                                    type="password"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    className="mt-1 block w-full bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-md shadow-sm p-2"
                                />
                            </div>
                             <div className="mb-4">
                                <label htmlFor="newUsername" className="block text-sm font-medium text-gray-500 dark:text-gray-400">New Username</label>
                                <input
                                    id="newUsername"
                                    type="text"
                                    value={newUsername}
                                    onChange={(e) => setNewUsername(e.target.value)}
                                    className="mt-1 block w-full bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-md shadow-sm p-2"
                                />
                            </div>
                            <div className="mb-4">
                                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-500 dark:text-gray-400">New Password</label>
                                <input
                                    id="newPassword"
                                    type="password"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="mt-1 block w-full bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 rounded-md shadow-sm p-2"
                                />
                            </div>
                            <button type="submit" disabled={isSubmitting} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg disabled:opacity-50">
                                {isSubmitting ? 'Updating...' : 'Update Credentials'}
                            </button>
                        </form>
                    </SettingsCard>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
