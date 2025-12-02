import React from 'react';
import { Bell, Search } from 'lucide-react';

const Header = () => {
    return (
        <header className="header glass-panel">
            <h2 className="text-lg font-medium">User Management</h2>

            <div className="flex items-center gap-4">
                <div className="relative">
                    <Search size={20} className="text-secondary absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        placeholder="Search..."
                        className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg pl-10 pr-4 py-2 text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                </div>

                <button className="btn btn-ghost p-2 rounded-full relative">
                    <Bell size={20} />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

            </div>
        </header>
    );
};

export default Header;
