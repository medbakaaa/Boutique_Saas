
import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { ICONS } from '../constants';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { path: '/categories', label: 'Categories', icon: 'categories' },
  { path: '/products', label: 'Products', icon: 'products' },
  { path: '/catalog', label: 'Catalog & Sales', icon: 'catalog' },
  { path: '/inventory', label: 'Inventory', icon: 'inventory' },
  { path: '/sales', label: 'Sales History', icon: 'sales' },
  { path: '/refunds', label: 'Refunds', icon: 'refund' },
];

const Sidebar: React.FC = () => {
  const { logout } = useAuth();
  const { settings } = useSettings();

  const baseLinkClasses = 'flex items-center px-4 py-3 text-gray-500 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white rounded-lg transition-colors duration-200';
  const activeLinkClasses = 'bg-brand-primary text-white';

  return (
    <aside className="w-64 bg-white dark:bg-gray-900 flex flex-col p-4 border-r border-gray-200 dark:border-gray-800">
      <div className="flex items-center mb-8">
        <div className="bg-brand-primary p-2 rounded-lg">
          <ICONS.catalog className="w-8 h-8 text-white"/>
        </div>
        <h1 className="text-xl font-bold ml-3 text-gray-900 dark:text-white">{settings.storeName}</h1>
      </div>
      <nav className="flex-1">
        <ul>
          {navItems.map(item => {
            const Icon = ICONS[item.icon];
            return (
              <li key={item.path} className="mb-2">
                <NavLink
                  to={item.path}
                  className={({ isActive }) => `${baseLinkClasses} ${isActive ? activeLinkClasses : ''}`}
                >
                  {Icon && <Icon className="w-5 h-5 mr-3" />}
                  {item.label}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
      <div>
        <NavLink
            to="/settings"
            className={({ isActive }) => `${baseLinkClasses} w-full mb-2 ${isActive ? activeLinkClasses : ''}`}
        >
          <ICONS.settings className="w-5 h-5 mr-3" />
          Settings
        </NavLink>
        <button
          onClick={logout}
          className={`${baseLinkClasses} w-full`}
        >
          <ICONS.logout className="w-5 h-5 mr-3" />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
